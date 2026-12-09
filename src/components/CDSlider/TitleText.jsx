import { fontStyle } from "./fonts.js";

/**
 * A case title.
 * - `parts` (item.titleParts): print the title as pieces, each with its own
 *   font / color / size, e.g. a logo that mixes three typefaces.
 *   [{ text, font?, color?, size? (em, default 1) }]
 * - `accent` (theme.accent): otherwise, the last word is printed in that color,
 *   e.g. "GitHub" cream + "Wrapped" amber.
 */
export default function TitleText({ text, accent, parts }) {
  if (parts?.length) {
    // inline-flex + center: pieces of different sizes line up on their
    // middles (across the spine when it's vertical), not on one edge.
    return (
      <span style={{ display: "inline-flex", alignItems: "center" }}>
        {parts.map((p, i) => (
          <span
            key={i}
            style={{
              ...(p.font ? fontStyle(p.font).css : null),
              color: p.color,
              fontSize: p.size ? `${p.size}em` : undefined,
              marginInlineStart: i > 0 ? "0.22em" : undefined,
            }}
          >
            {p.text}
          </span>
        ))}
      </span>
    );
  }

  const cut = accent ? text.lastIndexOf(" ") : -1;
  if (cut < 0) return text;
  return (
    <>
      {text.slice(0, cut + 1)}
      <span style={{ color: accent }}>{text.slice(cut + 1)}</span>
    </>
  );
}
