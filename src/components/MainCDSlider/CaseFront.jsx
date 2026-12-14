import CoverArt from "./CoverArt.jsx";
import Sticker from "./Sticker.jsx";

/**
 * The front of a jewel case seen face-on: printed insert, hinge strip and
 * clear plastic. Fills its parent, which provides the dark backing and
 * rounded corners.
 * Shared by the home slider (CoverCase) and the page-transition CD (FlyingCD).
 */
export default function CaseFront({ item, total, W, H, radius }) {
  const hinge = W * 0.075;

  return (
    <>
      {/* printed insert, sitting right of the hinge */}
      <div
        className="absolute overflow-hidden"
        style={{
          left: hinge + W * 0.012,
          right: W * 0.022,
          top: H * 0.025,
          bottom: H * 0.025,
          borderRadius: 2,
        }}
      >
        <CoverArt item={item} total={total} size={H} />
      </div>

      {/* hinge strip */}
      <div
        className="absolute inset-y-0 left-0"
        style={{
          width: hinge,
          background:
            "repeating-linear-gradient(180deg, rgba(255,255,255,.16) 0 1px, rgba(255,255,255,.05) 1px 4px), linear-gradient(90deg, rgba(255,255,255,.22), rgba(255,255,255,.06))",
          boxShadow: "inset -1px 0 0 rgba(255,255,255,.35), 1px 0 0 rgba(0,0,0,.5)",
        }}
      />

      {/* clear plastic: only the edges and the top lip catch the light */}
      <div
        className="case-glass pointer-events-none absolute inset-0"
        style={{ borderRadius: radius }}
      />

      {/* masking tape on the shrink-wrap: this case opens a page */}
      {item.sticker && item.link && <Sticker sticker={item.sticker} link={item.link} H={H} />}
    </>
  );
}

