import { memo } from "react";
import { motion, useTransform } from "framer-motion";
import Mark from "./Mark.jsx";
import SpineFace from "./SpineFace.jsx";
import { fontStyle } from "./fonts.js";
import TitleText from "./TitleText.jsx";
import { clamp, loopOffset, scaleAt, smoothstep, xAt } from "./math.js";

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
  shift,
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
  // slide outward by `shift`.
  const effOf = (d, o) => d - o * clamp(1 - d, 0, 1);
  const xOf = (e, o) => xAt(e, step) + clamp(e * 3, -1, 1) * shift * o;
  const eff = useTransform([pos, openness], ([p, o]) => effOf(offsetOf(p), o));

  // `gap` (0..1) opens an empty slot at the center: everything else moves
  // out by `gapPx`. Used while a CD is being put into / taken out of the shelf.
  const x = useTransform([pos, openness, gap], ([p, o, g]) => {
    const e = effOf(offsetOf(p), o);
    return xOf(e, o) + clamp(e * 2, -1, 1) * g * gapPx;
  });
  // The opened case sits slightly raised so you can tell which one is open.
  const y = useTransform([pos, openness], ([p, o]) => -H * 0.03 * o * centered(offsetOf(p)));
  const scale = useTransform(eff, (e) => scaleAt(Math.abs(e)));
  // While open, turn the parted cases to face the viewer straight on
  // (cancelling the perspective angle) so their covers don't swing into
  // the detail panel.
  const rotateY = useTransform([pos, openness], ([p, o]) => {
    const e = effOf(offsetOf(p), o);
    const base = clamp(e * 5, -34, 34);
    if (o < 0.001) return base;
    const facing = (-Math.atan2(xOf(e, o), perspective) * 180) / Math.PI;
    return base * (1 - o) + facing * o;
  });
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
  const visibility = useTransform(eff, (e) => (Math.abs(e) > fadeEnd + 0.2 ? "hidden" : "visible"));

  const { theme } = item;
  const font = fontStyle(theme.font);
  const radius = Math.max(4, W * 0.12);

  return (
    <motion.div
      data-slot={slot}
      className="pointer-events-auto absolute left-1/2 top-1/2 cursor-pointer"
      style={{
        width: W,
        height: H,
        marginLeft: -W / 2,
        marginTop: -H / 2,
        x,
        y,
        scale,
        rotateY,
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
        <div
          className="case-plastic absolute top-0 overflow-hidden"
          style={{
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
            <div className="relative flex h-full flex-col justify-between p-[7%]">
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
                    opacity: 0.8,
                  }}
                >
                  {[item.subtitle, item.year].filter(Boolean).join(" / ")}
                </span>
              </div>
            </div>
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(0,0,0,.25), rgba(0,0,0,.6)), linear-gradient(125deg, rgba(255,255,255,.2) 0%, rgba(255,255,255,0) 35%)",
            }}
          />
          <FadeOverlay opacity={fade} />
        </div>

        {/* ── Back cover (left side of the box) ─────────────── */}
        <div
          className="case-plastic absolute top-0 overflow-hidden"
          style={{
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
            <div
              className="relative flex h-full flex-col justify-between p-[8%]"
              style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: D * 0.04 }}
            >
              <ol className="space-y-[0.6em]">
                {item.tags.map((tag, i) => (
                  <li key={tag} className="flex gap-[1em]">
                    <span style={{ opacity: 0.55 }}>{String(i + 1).padStart(2, "0")}</span>
                    <span>{tag}</span>
                  </li>
                ))}
              </ol>
              <div className="flex items-end justify-between">
                <span style={{ opacity: 0.7 }}>
                  {item.kind} / {item.year}
                </span>
                <div className="barcode" style={{ width: D * 0.22, height: D * 0.08 }} />
              </div>
            </div>
          </div>
          <div
            className="pointer-events-none absolute inset-0"
            style={{ background: "linear-gradient(90deg, rgba(0,0,0,.6), rgba(0,0,0,.25))" }}
          />
          <FadeOverlay opacity={fade} />
        </div>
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
 */
function FadeOverlay({ opacity, radius = 0 }) {
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{ opacity, borderRadius: radius, background: "#050505", willChange: "opacity" }}
    />
  );
}
