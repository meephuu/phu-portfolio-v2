import Mark from "../CDSlider/Mark.jsx";
import { fontStyle } from "../CDSlider/fonts.js";

// Cover title size relative to the insert height, per font.
const TITLE_SCALE = { hand: 0.24, serif: 0.2, grotesk: 0.16, mono: 0.075 };

// Printed decoration behind the type. Uses currentColor so it follows `ink`.
const PATTERNS = {
  sun: {
    background:
      "radial-gradient(circle at 72% 62%, currentColor 0 22%, transparent 22.4%)",
    color: "color-mix(in srgb, currentColor 16%, transparent)",
  },
  rings: {
    background:
      "repeating-radial-gradient(circle at 85% 85%, currentColor 0 1px, transparent 1px 14px)",
    color: "color-mix(in srgb, currentColor 22%, transparent)",
  },
  grid: {
    background:
      "linear-gradient(currentColor 1px, transparent 1px) 0 0 / 12.5% 12.5%, linear-gradient(90deg, currentColor 1px, transparent 1px) 0 0 / 12.5% 12.5%",
    color: "color-mix(in srgb, currentColor 12%, transparent)",
  },
  stripes: {
    background:
      "repeating-linear-gradient(115deg, currentColor 0 2px, transparent 2px 18px)",
    color: "color-mix(in srgb, currentColor 10%, transparent)",
  },
};

/** The printed paper insert seen through the front of the case. */
export default function CoverArt({ item, total, size }) {
  const { cover } = item;
  const font = fontStyle(cover.font);
  const pattern = PATTERNS[cover.pattern];
  const small = { fontFamily: "'JetBrains Mono', monospace", fontSize: size * 0.034 };

  // A finished cover image already carries its own type, track and mark.
  if (cover.image) {
    return (
      <div className="absolute inset-0 overflow-hidden" style={{ background: cover.paper }}>
        <img
          src={cover.image}
          alt=""
          draggable={false}
          decoding="async"
          className={`absolute inset-0 h-full w-full select-none ${cover.fit === "fill" ? "object-fill" : "object-cover"}`}
        />
      </div>
    );
  }

  return (
    <div
      className="absolute inset-0 overflow-hidden"
      style={{ background: cover.paper, color: cover.ink }}
    >
      {pattern && <div className="absolute inset-0" style={pattern} />}
      <div className="paper-grain absolute inset-0" />

      <div className="relative flex h-full flex-col justify-between" style={{ padding: "8%" }}>
        <div className="flex items-center justify-between" style={{ ...small, color: "color-mix(in srgb, currentColor 80%, transparent)" }}>
          <span>
            {item.track} / {String(total).padStart(2, "0")}
          </span>
          <span>phu.</span>
        </div>

        <div
          style={{
            ...font.css,
            fontSize: size * (TITLE_SCALE[cover.font] ?? 0.16),
            lineHeight: cover.font === "mono" ? 1.5 : 0.95,
            maxWidth: "90%",
          }}
        >
          {cover.title}
        </div>

        <div className="flex items-end justify-between">
          <Mark type={cover.mark} size={size * 0.1} />
          <span style={{ ...small, color: "color-mix(in srgb, currentColor 75%, transparent)" }}>{item.label}</span>
        </div>
      </div>
    </div>
  );
}
