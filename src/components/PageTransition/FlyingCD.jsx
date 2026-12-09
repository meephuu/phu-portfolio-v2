import { motion, useTransform } from "framer-motion";
import CaseFront from "../MainCDSlider/CaseFront.jsx";
import SpineFace from "../CDSlider/SpineFace.jsx";

const PLASTIC_EDGE =
  "linear-gradient(90deg, rgba(255,255,255,.28), rgba(255,255,255,.1) 50%, rgba(255,255,255,.22))";

/**
 * The CD that travels between the home page and the shelf.
 *
 * It's a jewel case built in home-page units: the front shows the home cover,
 * the left side (hinge side) shows the shelf spine. Turning it 90° brings the
 * spine round to face you, and scaling it by shelf.H / home.H makes that spine
 * exactly the size of the shelf's centered spine, so the hand-off to the real
 * case can't be seen at either end.
 *
 * Motion values (see flight.js) drive everything; nothing re-renders mid-flight.
 * - x, y:   screen position of the case's center
 * - dz:     distance in front of the shelf (px, toward the viewer)
 * - s:      scale
 * - rx, ry: rotation (deg)
 * - thick:  case thickness in home units (home T → the shelf spine width)
 * - persp:  perspective distance, home slider's → shelf's
 * - glint:  0 → 1 runs a band of light down the spine (as it seats)
 *
 * flight = { home, shelf, cover, spine, total }
 *   home:  { cx, cy, W, H, T, perspective, lift } from MainCDSlider's getCase
 *   shelf: { cx, cy, W, H, D, perspective }      from CDSlider's getSlot
 *   cover: the home section, spine: the shelf entry, total: number of sections
 */
export default function FlyingCD({ mv, flight }) {
  const { home, shelf, cover, spine, total } = flight;
  const { W, H } = home;
  const k = home.H / shelf.H; // shelf px → home px

  // Each face is viewed from the box's own center (the perspective origin).
  // Rotating about the box center would bring the spine forward by half the
  // case width, so push the box back by that much as it turns. At 90° the
  // spine then sits exactly where the shelf's spine is (when dz = 0).
  // Not × s: `scale` only scales x and y, so depth stays in home px. (With
  // × s the CD ended up ~4% small and jumped to full size at the hand-off.)
  const z = useTransform(
    [mv.dz, mv.ry],
    ([dz, ry]) => dz - (W / 2) * Math.sin((ry * Math.PI) / 180),
  );
  const half = useTransform(mv.thick, (t) => t / 2);
  const negHalf = useTransform(mv.thick, (t) => -t / 2);
  const glintH = shelf.H * 0.4;
  const glintY = useTransform(mv.glint, (g) => -glintH + g * (shelf.H + glintH));

  const radius = Math.max(3, H * 0.018);
  const spineRadius = Math.max(4, shelf.W * 0.12);
  const face = { position: "absolute", backfaceVisibility: "hidden" };

  return (
    <div className="pointer-events-none fixed inset-0 z-50 overflow-hidden" aria-hidden>
      {/* A point at the case's center; the perspective is seen from here. */}
      <motion.div
        className="absolute left-0 top-0 h-0 w-0"
        style={{ x: mv.x, y: mv.y, perspective: mv.persp, perspectiveOrigin: "0 0" }}
      >
        <motion.div
          style={{
            position: "absolute",
            left: -W / 2,
            top: -H / 2,
            width: W,
            height: H,
            z,
            scale: mv.s,
            rotateX: mv.rx,
            rotateY: mv.ry,
            transformStyle: "preserve-3d",
          }}
        >
          {/* top + bottom edges */}
          <motion.div
            style={{
              ...face,
              left: 0,
              top: H / 2,
              width: W,
              height: mv.thick,
              marginTop: negHalf,
              transform: `rotateX(90deg) translateZ(${H / 2}px)`,
              background: PLASTIC_EDGE,
            }}
          />
          <motion.div
            style={{
              ...face,
              left: 0,
              top: H / 2,
              width: W,
              height: mv.thick,
              marginTop: negHalf,
              transform: `rotateX(-90deg) translateZ(${H / 2}px)`,
              background: PLASTIC_EDGE,
            }}
          />

          {/* right edge */}
          <motion.div
            style={{
              ...face,
              left: W / 2,
              top: 0,
              width: mv.thick,
              height: H,
              marginLeft: negHalf,
              transform: `rotateY(90deg) translateZ(${W / 2}px)`,
              background: "rgba(255,255,255,.16)",
            }}
          />

          {/* left edge = the spine, drawn at shelf size and scaled into home units */}
          <motion.div
            className="overflow-hidden"
            style={{
              ...face,
              left: W / 2,
              top: 0,
              width: mv.thick,
              height: H,
              marginLeft: negHalf,
              transform: `rotateY(-90deg) translateZ(${W / 2}px)`,
            }}
          >
            <div
              className="case-plastic absolute left-1/2 top-0"
              style={{
                width: shelf.W,
                height: shelf.H,
                marginLeft: -shelf.W / 2,
                borderRadius: spineRadius,
                transform: `scale(${k})`,
                transformOrigin: "50% 0",
              }}
            >
              <SpineFace item={spine} W={shelf.W} H={shelf.H} />
              <motion.div
                className="absolute inset-x-0 top-0"
                style={{
                  height: glintH,
                  y: glintY,
                  background:
                    "linear-gradient(180deg, rgba(255,255,255,0), rgba(255,255,255,.55) 50%, rgba(255,255,255,0))",
                }}
              />
            </div>
          </motion.div>

          {/* front cover */}
          <motion.div
            className="case-plastic overflow-hidden"
            style={{
              ...face,
              left: 0,
              top: 0,
              width: W,
              height: H,
              z: half,
              borderRadius: radius,
              background: "#0c0c0d",
            }}
          >
            <CaseFront
              item={cover}
              total={total}
              W={W}
              H={H}
              radius={radius}
            />
          </motion.div>
        </motion.div>
      </motion.div>
    </div>
  );
}
