import Mark from "./Mark.jsx";
import { fontStyle } from "./fonts.js";

// Clear plastic gloss that sits on top of every printed insert.
const GLOSS =
  "linear-gradient(90deg, rgba(255,255,255,.28) 0%, rgba(255,255,255,0) 16%, rgba(255,255,255,0) 70%, rgba(255,255,255,.14) 84%, rgba(255,255,255,0) 100%)";

const CODES = { skill: "SK", project: "PJ" };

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
              opacity: 0.8,
            }}
          >
            {item.code ?? CODES[item.kind] ?? "PJ"}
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
        className="pointer-events-none absolute inset-0"
        style={{ background: GLOSS, borderRadius: radius }}
      />
    </>
  );
}
