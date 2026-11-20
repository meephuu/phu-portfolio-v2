import { motion, useTransform } from "framer-motion";
import Mark from "./Mark.jsx";
import { fontStyle } from "./fonts.js";
import { clamp, loopOffset, scaleAt, smoothstep, xAt } from "./math.js";

// 1 for the centered case, 0 once it's half a slot away.
const centered = (d) => 1 - clamp(Math.abs(d) * 2, 0, 1);

// Clear plastic gloss that sits on top of every printed insert.
const GLOSS =
  "linear-gradient(90deg, rgba(255,255,255,.28) 0%, rgba(255,255,255,0) 16%, rgba(255,255,255,0) 70%, rgba(255,255,255,.14) 84%, rgba(255,255,255,0) 100%)";

/**
 * One jewel case standing on the shelf.
 * The spine faces the viewer; the front cover is the right side of the box,
 * the back cover the left side. All transforms are derived from the shared
 * slider position so nothing re-renders while scrolling.
 */
export default function CDCase({
  item,
  slot,
  count,
  pos,
  tilt,
  openness,
  shift,
  perspective,
  W,
  H,
  D,
  step,
  fadeStart,
  fadeEnd,
}) {
  const offset = useTransform(pos, (p) => loopOffset(slot - p, count));

  // When a case is opened (openness → 1) the shelf parts around the detail
  // panel. The opened case joins the LEFT stack as its innermost case, so it
  // and everything left of it move one slot further left; then both sides
  // slide outward by `shift`.
  const eff = useTransform([offset, openness], ([d, o]) => d - o * clamp(1 - d, 0, 1));
  const xOf = (e, o) => xAt(e, step) + clamp(e * 3, -1, 1) * shift * o;

  const x = useTransform([eff, openness], ([e, o]) => xOf(e, o));
  // The opened case sits slightly raised so you can tell which one is open.
  const y = useTransform([offset, openness], ([d, o]) => -H * 0.03 * o * centered(d));
  const scale = useTransform(eff, (e) => scaleAt(Math.abs(e)));
  // While open, turn the parted cases to face the viewer straight on
  // (cancelling the perspective angle) so their covers don't swing into
  // the detail panel.
  const rotateY = useTransform([eff, tilt, openness], ([e, t, o]) => {
    const base = clamp(e * 5, -34, 34);
    if (o < 0.001) return base + t;
    const facing = (-Math.atan2(xOf(e, o), perspective) * 180) / Math.PI;
    return base * (1 - o) + facing * o + t;
  });
  const opacity = useTransform(eff, (e) => 1 - smoothstep(fadeStart, fadeEnd, Math.abs(e)));
  const zIndex = useTransform(eff, (e) => 1000 - Math.round(Math.abs(e) * 10));
  const dim = useTransform(
    [eff, offset, openness],
    ([e, d, o]) => Math.min(0.5, Math.abs(e) * 0.07) + 0.25 * o * (1 - centered(d)),
  );
  const visibility = useTransform(eff, (e) => (Math.abs(e) > fadeEnd + 0.2 ? "hidden" : "visible"));

  const { theme } = item;
  const font = fontStyle(theme.font);
  const radius = Math.max(4, W * 0.12);

  return (
    <motion.div
      data-slot={slot}
      className="absolute left-1/2 top-1/2 cursor-pointer"
      style={{
        width: W,
        height: H,
        marginLeft: -W / 2,
        marginTop: -H / 2,
        x,
        y,
        scale,
        rotateY,
        opacity,
        zIndex,
        visibility,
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
          <div
            className="absolute overflow-hidden"
            style={{
              left: W * 0.1,
              right: W * 0.1,
              top: H * 0.04,
              bottom: H * 0.04,
              borderRadius: 2,
              background: theme.paper,
              color: theme.ink,
            }}
          >
            <div className="paper-grain absolute inset-0" />
            <div
              className="relative flex h-full flex-col items-center justify-between"
              style={{ paddingTop: W * 0.28, paddingBottom: W * 0.28 }}
            >
              <span
                style={{
                  fontFamily: "'JetBrains Mono', monospace",
                  fontSize: W * 0.15,
                  letterSpacing: "0.08em",
                  opacity: 0.8,
                }}
              >
                {item.kind === "skill" ? "SK" : "PJ"}
              </span>

              <div
                className="flex flex-1 items-center gap-[0.35em] whitespace-nowrap"
                style={{
                  writingMode: "vertical-rl",
                  fontSize: W * font.scale,
                  lineHeight: 1,
                  paddingBlock: W * 0.3,
                  ...font.css,
                }}
              >
                <span>{item.title}</span>
                {item.subtitle && (
                  <span style={{ fontSize: "0.42em", opacity: 0.7 }}>{item.subtitle}</span>
                )}
              </div>

              <div className="flex flex-col items-center" style={{ gap: W * 0.16 }}>
                <Mark type={item.mark} size={W * 0.42} />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: W * 0.14,
                    opacity: 0.8,
                  }}
                >
                  {item.year}
                </span>
              </div>
            </div>
          </div>

          {/* hinge caps + gloss */}
          <div className="case-cap absolute inset-x-0 top-0" style={{ height: H * 0.04 }} />
          <div className="case-cap absolute inset-x-0 bottom-0" style={{ height: H * 0.04 }} />
          <div
            className="pointer-events-none absolute inset-0 mix-blend-screen"
            style={{ background: GLOSS, borderRadius: radius }}
          />
          <motion.div
            className="pointer-events-none absolute inset-0 bg-black"
            style={{ opacity: dim, borderRadius: radius }}
          />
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
              <div style={{ fontSize: D * 0.13, lineHeight: 0.95, ...font.css }}>
                {item.title}
              </div>
              <div className="flex items-end justify-between">
                <Mark type={item.mark} size={D * 0.14} />
                <span
                  style={{
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: D * 0.035,
                    opacity: 0.8,
                  }}
                >
                  {item.subtitle} / {item.year}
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
        </div>
      </motion.div>
    </motion.div>
  );
}
