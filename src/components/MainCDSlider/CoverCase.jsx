import { motion, useTransform } from "framer-motion";
import CaseFront from "./CaseFront.jsx";
import { poseAt } from "./pose.js";

const PLASTIC_EDGE =
  "linear-gradient(90deg, rgba(255,255,255,.28), rgba(255,255,255,.1) 50%, rgba(255,255,255,.22))";

/**
 * One jewel case shown front-on. Neighbours lean away from the viewer:
 * on desktop (vertical) the top/bottom edge recedes, on phones
 * (horizontal) the outer side edge recedes.
 */
export default function CoverCase({
  item,
  index,
  total,
  pos,
  vertical,
  W,
  H,
  T,
  perspective,
  hoverIndex,
  hoverLift,
  onHoverChange,
  hidden = false,
}) {
  const L = vertical ? H : W;
  const d = useTransform(pos, (p) => index - p);

  // Smaller cases are pushed further back instead of scaled: Safari redraws a
  // layer whenever its x/y scale changes, so scaling every case on every
  // frame repainted them all while the slider moved (laggy on iPhone / iPad).
  // Through the stage's perspective P,
  //   translate(x, y, z) scale(s) rotate…
  // looks exactly like (point for point)
  //   translate(x/s, y/s, P − (P − z)/s) scale3d(1, 1, 1/s) rotate…
  // which never changes the x/y scale. (scaleZ keeps the case as thick as
  // before: scale(s) never scaled depth.) framer-motion has no scaleZ, so
  // the transform is written out here. Reads pos, not `d`: see CDCase on
  // transforms with more than one input.
  const lean = (v) => Math.sign(v) * poseAt(v, "angle");
  const transform = useTransform([pos, hoverIndex, hoverLift], ([p, hi, l]) => {
    const v = index - p;
    const s = poseAt(v, "scale");
    const along = Math.sign(v) * L * poseAt(v, "along");
    // Hover lift (see MainCDSlider): only the case at `hoverIndex` is raised.
    const x = vertical ? 0 : along;
    const y = (vertical ? along : 0) + (hi === index ? l : 0);
    const z = L * poseAt(v, "z");
    // Above the center: top edge goes back (rotateX > 0). Left of center: left edge goes back (rotateY < 0).
    const rx = (vertical ? -lean(v) : 0) + poseAt(v, "lift");
    const ry = vertical ? 0 : lean(v);
    return (
      `translate3d(${x / s}px, ${y / s}px, ${perspective - (perspective - z) / s}px) ` +
      `scale3d(1, 1, ${1 / s}) rotateX(${rx}deg) rotateY(${ry}deg)`
    );
  });
  const shade = useTransform(d, (v) => poseAt(v, "shade"));
  const zIndex = useTransform(d, (v) => 100 - Math.round(Math.abs(v) * 10));
  const visibility = useTransform(shade, (s) => (s > 0.995 ? "hidden" : "inherit"));

  const radius = Math.max(3, H * 0.018);
  const face = (extra) => ({
    position: "absolute",
    left: "50%",
    top: "50%",
    backfaceVisibility: "hidden",
    ...extra,
  });

  return (
    <motion.div
      data-index={index}
      className="absolute left-1/2 top-1/2 cursor-pointer"
      onPointerEnter={(e) => e.pointerType === "mouse" && onHoverChange?.(index, true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && onHoverChange?.(index, false)}
      style={{
        width: W,
        height: H,
        marginLeft: -W / 2,
        marginTop: -H / 2,
        transform,
        zIndex,
        visibility: hidden ? "hidden" : visibility,
        transformStyle: "preserve-3d",
      }}
    >
      {/* ── Edges (give the case its thickness) ─────────────── */}
      <div
        style={face({
          width: W,
          height: T,
          marginLeft: -W / 2,
          marginTop: -T / 2,
          transform: `rotateX(90deg) translateZ(${H / 2}px)`,
          background: PLASTIC_EDGE,
        })}
      >
        <Shade shade={shade} />
      </div>
      <div
        style={face({
          width: W,
          height: T,
          marginLeft: -W / 2,
          marginTop: -T / 2,
          transform: `rotateX(-90deg) translateZ(${H / 2}px)`,
          background: PLASTIC_EDGE,
        })}
      >
        <Shade shade={shade} />
      </div>
      <div
        style={face({
          width: T,
          height: H,
          marginLeft: -T / 2,
          marginTop: -H / 2,
          transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
          background:
            "repeating-linear-gradient(180deg, rgba(255,255,255,.3) 0 1px, rgba(255,255,255,.14) 1px 5px)",
        })}
      >
        <Shade shade={shade} />
      </div>
      <div
        style={face({
          width: T,
          height: H,
          marginLeft: -T / 2,
          marginTop: -H / 2,
          transform: `rotateY(90deg) translateZ(${W / 2}px)`,
          background: "rgba(255,255,255,.16)",
        })}
      >
        <Shade shade={shade} />
      </div>

      {/* ── Front ───────────────────────────────────────────── */}
      <div
        className="case-plastic overflow-hidden"
        style={face({
          width: W,
          height: H,
          marginLeft: -W / 2,
          marginTop: -H / 2,
          transform: `translateZ(${T / 2}px)`,
          borderRadius: radius,
          background: "#0c0c0d",
        })}
      >
        <CaseFront item={item} total={total} W={W} H={H} radius={radius} />
        <Shade shade={shade} radius={radius} />
      </div>
    </motion.div>
  );
}

/**
 * Darkens a face toward the background (see `shade` in SLOTS).
 * `willChange` gives it its own GPU layer, so changing its opacity doesn't
 * repaint the face underneath on every frame. While fully clear it's hidden,
 * so it doesn't keep a layer (GPU memory, which iOS has little of).
 */
function Shade({ shade, radius = 0 }) {
  const visibility = useTransform(shade, (v) => (v < 0.003 ? "hidden" : "inherit"));
  return (
    <motion.div
      className="pointer-events-none absolute inset-0"
      style={{
        opacity: shade,
        visibility,
        borderRadius: radius,
        background: "#050505",
        willChange: "opacity",
      }}
    />
  );
}
