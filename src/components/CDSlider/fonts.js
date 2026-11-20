// Type styles for the printed inserts. `scale` is the spine title size
// relative to the spine width.
const FONTS = {
  hand: { fontFamily: "'Caveat', cursive", fontWeight: 500, scale: 0.5 },
  serif: { fontFamily: "'Instrument Serif', serif", fontStyle: "italic", scale: 0.48 },
  grotesk: {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    scale: 0.4,
  },
  mono: {
    fontFamily: "'JetBrains Mono', monospace",
    textTransform: "uppercase",
    letterSpacing: "0.35em",
    scale: 0.2,
  },
};

export const fontStyle = (key) => {
  const { scale, ...css } = FONTS[key] ?? FONTS.grotesk;
  return { css, scale };
};
