import BlockArrow from "../CDSlider/BlockArrow.jsx";
import { shelf } from "../../data/shelf.js";
import { skillShelf } from "../../data/skills.js";

// How many CDs wait behind each link (the section spine doesn't count).
const PAGES = { "/projects": shelf, "/skills": skillShelf };
const countFor = (to) => (PAGES[to] ?? []).filter((it) => it.kind !== "section").length;

// Torn ends: a jagged edge down each short side of the strip (percentages).
const TEETH = [0, 14, 27, 41, 55, 68, 82, 100];
const JAG = [0, 2.2, 0.6, 2.6, 0.9, 2.4, 0.4, 1.8];
const TORN = `polygon(${[
  ...TEETH.map((y, i) => `${JAG[i]}% ${y}%`).reverse(),
  ...TEETH.map((y, i) => `${100 - JAG[(i + 3) % JAG.length]}% ${y}%`),
].join(", ")})`;

/**
 * A strip of masking tape stuck on the shrink-wrap of a linked section's
 * case, with "OPEN ↗ · 17 projects" written on it, so it's clear the case
 * opens a page.
 * `sticker` (sections.js): { corner: "tr" | "br", note }.
 * Sized from the case height H; placed in an empty corner of the cover art.
 */
export default function Sticker({ sticker, link, H }) {
  const h = H * 0.058; // tape width (strip height)
  const n = countFor(link.to);
  const place =
    sticker.corner === "tr"
      ? { right: H * 0.05, top: H * 0.13 }
      : { right: H * 0.04, bottom: H * 0.06 };

  return (
    <div
      aria-hidden
      className="pointer-events-none absolute select-none"
      style={{
        ...place,
        transform: `rotate(${sticker.corner === "tr" ? 5 : -6}deg)`,
        filter: "drop-shadow(0 1px 1.5px rgba(0,0,0,.35))",
      }}
    >
      <div
        className="flex items-center whitespace-nowrap"
        style={{
          height: h,
          paddingInline: h * 0.6,
          gap: h * 0.3,
          clipPath: TORN,
          color: "#1a1712",
          // translucent paper tape: a faint crepe texture and a lighter middle
          background:
            "repeating-linear-gradient(90deg, rgba(0,0,0,.035) 0 1px, transparent 1px 3px), linear-gradient(180deg, rgba(255,255,255,.18), rgba(255,255,255,0) 45%, rgba(0,0,0,.05)), rgba(238,224,178,.93)",
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: h * 0.42,
          letterSpacing: "0.1em",
          textTransform: "uppercase",
        }}
      >
        <span className="flex items-center" style={{ fontWeight: 700, gap: h * 0.12 }}>
          Open
          <BlockArrow style={{ width: "0.8em", height: "0.8em" }} />
        </span>
        {n > 0 && (
          <span style={{ opacity: 0.7 }}>
            · {n} {sticker.note}
          </span>
        )}
      </div>
    </div>
  );
}
