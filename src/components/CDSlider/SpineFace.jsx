import Mark from "./Mark.jsx";
import { fontStyle } from "./fonts.js";
import TitleText from "./TitleText.jsx";
import BlockArrow from "./BlockArrow.jsx";

// Clear plastic gloss that sits on top of every printed insert.
const GLOSS =
  "linear-gradient(90deg, rgba(255,255,255,.28) 0%, rgba(255,255,255,0) 16%, rgba(255,255,255,0) 70%, rgba(255,255,255,.14) 84%, rgba(255,255,255,0) 100%)";

const CODES = { skill: "SK", project: "PJ", experience: "EX" };

/**
 * What's printed on (and over) a case's spine: the paper insert, hinge caps
 * and gloss. Fills its parent, which provides the plastic + rounded corners.
 * Shared by the shelf (CDCase) and the page-transition CD (FlyingCD).
 */
export default function SpineFace({ item, W, H }) {
  const { theme } = item;
  const font = fontStyle(theme.font);
  const radius = Math.max(4, W * 0.12);

  return (
    <>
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
              color: "color-mix(in srgb, currentColor 80%, transparent)",
            }}
          >
            {item.code ?? CODES[item.kind] ?? "PJ"}
          </span>

          <div
            className="flex flex-1 items-center gap-[0.35em] whitespace-nowrap"
            style={{
              writingMode: "vertical-rl",
              fontSize: W * font.scale * (theme.titleScale ?? 1),
              lineHeight: 1,
              paddingBlock: W * 0.3,
              ...font.css,
            }}
          >
            <span>
              <TitleText text={item.spine ?? item.title} accent={theme.accent} parts={item.titleParts} />
            </span>
            {item.subtitle && (
              <span style={{ fontSize: "0.42em", color: "color-mix(in srgb, currentColor 70%, transparent)" }}>{item.subtitle}</span>
            )}
            {/* Section spines go back home when clicked: the home page's ↗
                turned to ↖. Upright, since an svg isn't rotated with
                the vertical text. */}
            {item.kind === "section" && (
              <BlockArrow className="shrink-0" style={{ width: "0.6em", height: "0.6em", transform: "rotate(-90deg)" }} />
            )}
          </div>

          <div className="flex flex-col items-center" style={{ gap: W * 0.16 }}>
            <Mark type={item.mark} logo={item.logo} icon={item.icon} size={W * 0.42} />
            {/* a range ("2025–2026") is stacked, it's too wide for the spine */}
            <span
              className="flex flex-col items-center"
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: W * 0.14,
                lineHeight: 1.15,
                color: "color-mix(in srgb, currentColor 80%, transparent)",
              }}
            >
              {String(item.year)
                .split("–")
                .map((part, i) => (
                  <span key={i} className="flex flex-col items-center">
                    {i > 0 && <span style={{ color: "color-mix(in srgb, currentColor 55%, transparent)", lineHeight: 0.9 }}>–</span>}
                    {part}
                  </span>
                ))}
            </span>
          </div>
        </div>
      </div>

      {/* hinge caps + gloss */}
      <div className="case-cap absolute inset-x-0 top-0" style={{ height: H * 0.04 }} />
      <div className="case-cap absolute inset-x-0 bottom-0" style={{ height: H * 0.04 }} />
      <div
        className="pointer-events-none absolute inset-0"
        style={{ background: GLOSS, borderRadius: radius }}
      />
    </>
  );
}
