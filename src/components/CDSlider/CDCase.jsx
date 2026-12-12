import { memo } from "react";
import { motion, useTransform } from "framer-motion";
import Mark from "./Mark.jsx";
import SpineFace from "./SpineFace.jsx";
import { fontStyle } from "./fonts.js";
import TitleText from "./TitleText.jsx";
import { clamp, loopOffset, scaleAt, smoothstep, xAt } from "./math.js";

// Covers this many slots or more from the center are printed without text
// (see `detail` below).
const DETAIL = 2.5;

// 1 for the centered case, 0 once it's half a slot away.
const centered = (d) => 1 - clamp(Math.abs(d) * 2, 0, 1);

/**
 * One jewel case standing on the shelf.
 * The spine faces the viewer; the front cover is the right side of the box,
 * the back cover the left side. All transforms are derived from the shared
 * slider position so nothing re-renders while scrolling.
 */
function CDCase({
  item,
  slot,
  count,
  loop = true,
  pos,
  openness,
  gap,
  gapPx,
  ghost = false,
  shiftL,
  shiftR,
  perspective,
  W,
  H,
  D,
  step,
  fadeStart,
  fadeEnd,
}) {
  // Every transform below that takes more than one input reads only the
  // source values (pos, openness, gap), never another derived value. With a
  // derived input (e.g. `dim` from `eff` and `fade`), framer-motion can
  // compute it in the same frame before that input has updated, then drop the
  // second update: after a jump (pos.jump when a page opens) nothing moves
  // again, so the stale value sticks (spines next to the center stayed fully
  // darkened). Single-input chains (pos → eff → fade) are safe.
  const offsetOf = (p) => (loop ? loopOffset(slot - p, count) : slot - p);

  // When a case is opened (openness → 1) the shelf parts around the detail
  // panel. The opened case joins the LEFT stack as its innermost case, so it
  // and everything left of it move one slot further left; then both sides
  // slide outward: the left side by `shiftL`, the right side by `shiftR`
  // (the same on wide screens; on phones the left side moves less, so the
  // opened case stays in view beside the panel).
  const effOf = (d, o) => d - o * clamp(1 - d, 0, 1);
  const xOf = (e, o) => {
    const k = clamp(e * 3, -1, 1);
    return xAt(e, step) + k * (k < 0 ? shiftL : shiftR) * o;
  };
  const eff = useTransform([pos, openness], ([p, o]) => effOf(offsetOf(p), o));

  // `gap` (0..1) opens an empty slot at the center: everything else moves
  // out by `gapPx`. Used while a CD is being put into / taken out of the shelf.
  const xFull = (p, o, g) => {
    const e = effOf(offsetOf(p), o);
    return xOf(e, o) + clamp(e * 2, -1, 1) * g * gapPx;
  };
  // While open, turn the parted cases to face the viewer straight on
  // (cancelling the perspective angle) so their covers don't swing into
  // the detail panel.
  const rotOf = (p, o) => {
    const e = effOf(offsetOf(p), o);
    const base = clamp(e * 5, -34, 34);
    if (o < 0.001) return base;
    const facing = (-Math.atan2(xOf(e, o), perspective) * 180) / Math.PI;
    return base * (1 - o) + facing * o;
  };
  // Smaller cases are pushed back in depth, not scaled: Safari redraws a
  // layer at full detail whenever its x/y scale changes, so scaling every
  // case on every frame made it repaint the whole shelf while it moved
  // (smooth in Chrome, very laggy on iPhone / iPad).
  //   translate(x, y, 0) scale(s) rotateY(r)
  // looks exactly like (same perspective projection, point for point)
  //   translate(x/s, y/s, P·(1 − 1/s)) scale3d(1, 1, 1/s) rotateY(r)
  // and the second never changes the x/y scale. (scaleZ keeps the covers as
  // deep as before: scale(s) never scaled depth.) framer-motion has no
  // scaleZ, so the transform is written out here.
  const transform = useTransform([pos, openness, gap], ([p, o, g]) => {
    const s = scaleAt(Math.abs(effOf(offsetOf(p), o)));
    // The opened case sits slightly raised so you can tell which one is open.
    const y = -H * 0.03 * o * centered(offsetOf(p));
    return (
      `translate3d(${xFull(p, o, g) / s}px, ${y / s}px, ${perspective * (1 - 1 / s)}px) ` +
      `scale3d(1, 1, ${1 / s}) rotateY(${rotOf(p, o)}deg)`
    );
  });

  // Which side cover faces the viewer. A cover facing away is hidden by
  // backface-visibility, but the browser still keeps a full-size GPU layer
  // for it; on iOS (3x pixels) those layers ran the shelf out of graphics
  // memory and every animation stuttered. So the cover turned away is
  // hidden outright (visibility: hidden, no layer drawn). `side` > 0: the
  // back cover (left side) faces the viewer, < 0: the front cover does.
  // A small band where both show covers the faces sitting off the case's
  // center (they're edge-on there anyway). "inherit", not "visible", so a
  // case that is hidden itself (too far out, or the transition's ghost)
  // keeps its covers hidden too.
  const SIDE_BAND = 0.06; // radians
  const sideOf = (p, o, g) =>
    (rotOf(p, o) * Math.PI) / 180 + Math.atan2(xFull(p, o, g), perspective);
  // Safari redraws every face of the shelf on every frame while it moves, and
  // the covers' printed text is most of that work (an iPad went from 34 to
  // 59 fps without it). Far from the center a cover is seen almost edge-on,
  // dimmed, and its text can't be read, so from DETAIL slots out only the
  // paper is printed.
  const detail = useTransform(eff, (e) =>
    Math.abs(e) <= DETAIL ? "inherit" : "hidden",
  );
  const frontVis = useTransform([pos, openness, gap], ([p, o, g]) =>
    sideOf(p, o, g) < SIDE_BAND ? "inherit" : "hidden",
  );
  const backVis = useTransform([pos, openness, gap], ([p, o, g]) =>
    sideOf(p, o, g) > -SIDE_BAND ? "inherit" : "hidden",
  );
  // Far cases fade out by darkening toward the background rather than with
  // opacity: opacity < 1 on a preserve-3d element flattens it (the side
  // covers vanish) and makes mobile Safari render it offscreen every frame.
  const fadeOf = (e) => smoothstep(fadeStart, fadeEnd, Math.abs(e));
  const fade = useTransform(eff, fadeOf);
  // The cases share one 3D scene (see CDSlider), so the browser depth-sorts
  // them and z-index is ignored there. Kept as a fallback order for
  // browsers that flatten the scene.
  const zIndex = useTransform(eff, (e) => 1000 - Math.round(Math.abs(e) * 10));
  const dim = useTransform([pos, openness], ([p, o]) => {
    const d = offsetOf(p);
    const e = effOf(d, o);
    const own = Math.min(0.5, Math.abs(e) * 0.07) + 0.25 * o * (1 - centered(d));
    return 1 - (1 - own) * (1 - fadeOf(e));
  });
  const visibility = useTransform(eff, (e) => (Math.abs(e) > fadeEnd + 0.2 ? "hidden" : "inherit"));

  const { theme } = item;
  const font = fontStyle(theme.font);
  const radius = Math.max(4, W * 0.12);

  return (
    <motion.div
      data-slot={slot}
      className="cd-case pointer-events-auto absolute left-1/2 top-1/2 cursor-pointer"
      style={{
        width: W,
        height: H,
        marginLeft: -W / 2,
        marginTop: -H / 2,
        transform,
        zIndex,
        visibility: ghost ? "hidden" : visibility,
        transformStyle: "preserve-3d",
      }}
    >
      <motion.div
        className="absolute inset-0"
        style={{ transformStyle: "preserve-3d" }}
        whileHover={{ y: -H * 0.018 }}
        transition={{ type: "spring", stiffness: 300, damping: 24 }}
      >
        {/* ── Spine ─────────────────────────────────────────── */}
        <div
          className="case-plastic absolute inset-0"
          style={{ borderRadius: radius, backfaceVisibility: "hidden" }}
        >
          <SpineFace item={item} W={W} H={H} />
          <FadeOverlay opacity={dim} radius={radius} />
        </div>

        {/* ── Front cover (right side of the box) ───────────── */}
        <motion.div
          className="case-plastic absolute top-0 overflow-hidden"
          style={{
            visibility: frontVis,
            left: W,
            width: D,
            height: H,
            transformOrigin: "left center",
            transform: "rotateY(90deg)",
            backfaceVisibility: "hidden",
            borderRadius: radius,
          }}
        >
          <div
            className="absolute overflow-hidden"
            style={{
              inset: H * 0.03,
              background: theme.paper,
              color: theme.ink,
              borderRadius: 2,
            }}
          >
            <div className="paper-grain absolute inset-0" />
            <motion.div
              className="relative flex h-full flex-col justify-between p-[7%]"
              style={{ visibility: detail }}
            >
              <div
                style={{
                  fontSize: D * (item.title.length > 20 ? 0.085 : 0.13) * (theme.titleScale ?? 1),
                  lineHeight: 0.95,
                  ...font.css,
                }}
              >
                <TitleText text={item.title} accent={theme.accent} parts={item.titleParts} />
              </div>
              <div className="flex items-end justify-between">
                <Mark type={item.mark} logo={item.logo} icon={item.icon} size={D * 0.14} />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: D * 0.035,
                    color: "color-mix(in srgb, currentColor 80%, transparent)",
                  }}
                >
                  {[item.subtitle, item.year].filter(Boolean).join(" / ")}
                </span>
              </div>
            </motion.div>
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,.25), rgba(0,0,0,.6)), linear-gradient(125deg, rgba(255,255,255,.2) 0%, rgba(255,255,255,0) 35%)",
            }}
          />
          <FadeOverlay opacity={fade} />
        </motion.div>

        {/* ── Back cover (left side of the box) ─────────────── */}
        <motion.div
          className="case-plastic absolute top-0 overflow-hidden"
          style={{
            visibility: backVis,
            left: -D,
            width: D,
            height: H,
            transformOrigin: "right center",
            transform: "rotateY(-90deg)",
            backfaceVisibility: "hidden",
            borderRadius: radius,
          }}
        >
          <div
            className="absolute overflow-hidden"
            style={{
              inset: H * 0.03,
              background: theme.paper,
              color: theme.ink,
              borderRadius: 2,
            }}
          >
            <div className="paper-grain absolute inset-0" />
            <motion.div
              className="relative flex h-full flex-col justify-between p-[8%]"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: D * 0.04,
                visibility: detail,
              }}
            >
              <ol className="space-y-[0.6em]">
                {item.tags.map((tag, i) => (
                  <li key={tag} className="flex gap-[1em]">
                    <span style={{ color: "color-mix(in srgb, currentColor 55%, transparent)" }}>{String(i + 1).padStart(2, "0")}</span>
                    <span>{tag}</span>
                  </li>
                ))}
              </ol>
              <div className="flex items-end justify-between">
                <span style={{ color: "color-mix(in srgb, currentColor 70%, transparent)" }}>
                  {item.kind} / {item.year}
                </span>
                <div className="barcode" style={{ width: D * 0.22, height: D * 0.08 }} />
              </div>
            </motion.div>
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,.25))" }}
          />
          <FadeOverlay opacity={fade} />
        </motion.div>
      </motion.div>
    </motion.div>
  );
}

// Memoized: the slider re-renders whenever a new case reaches the center, but
// every prop here stays the same while scrolling (all movement comes through
// motion values). Re-rendering all ~20 cases there rebuilt every transform
// and froze the page for a couple of frames on each step.
export default memo(CDCase);

/**
 * Darkens a face toward the page background. `willChange` gives it its own
 * GPU layer, so changing its opacity doesn't repaint the face every frame.
 * While fully clear it's hidden, so it draws no layer: a full-size layer per
 * face, kept for nothing on most cases, was a big part of the shelf's GPU
 * memory on iOS.
 */
function FadeOverlay({ opacity, radius = 0 }) {
  const visibility = useTransform(opacity, (v) => (v < 0.003 ? "hidden" : "inherit"));
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{
        opacity,
        visibility,
        borderRadius: radius,
        background: "#050505",
        willChange: "opacity",
      }}
    />
  );
}
