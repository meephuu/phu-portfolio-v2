// Type styles for the printed inserts. `scale` is the spine title size
// relative to the spine width; `em` is the rough width of one character
// (in em), used to fit long titles.
const FONTS = {
  hand: { fontFamily: "'Caveat', cursive", fontWeight: 500, scale: 0.5, em: 0.42 },
  serif: { fontFamily: "'Instrument Serif', serif", fontStyle: "italic", scale: 0.48, em: 0.45 },
  grotesk: {
    fontFamily: "'Host Grotesk', sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    scale: 0.4,
    em: 0.56,
  },
  // Project brand fonts (loaded in index.html)
  "bricolage-xb": {
    fontFamily: "'Bricolage Grotesque', sans-serif",
    fontWeight: 800,
    letterSpacing: "-0.03em",
    scale: 0.4,
    em: 0.57,
  },
  archivo: {
    fontFamily: "'Archivo', sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.01em",
    scale: 0.4,
    em: 0.56,
  },
  montserrat: { fontFamily: "'Montserrat', sans-serif", fontWeight: 600, scale: 0.36, em: 0.62 },
  michroma: { fontFamily: "'Michroma', sans-serif", letterSpacing: "0.04em", scale: 0.3, em: 0.95 },
  dmsans: {
    fontFamily: "'DM Sans', sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.01em",
    scale: 0.4,
    em: 0.56,
  },
  // Ronaldo In The Box: tall, thin condensed caps
  gothic: {
    fontFamily: "'League Gothic', sans-serif",
    textTransform: "uppercase",
    letterSpacing: "0.02em",
    scale: 0.66,
    em: 0.34,
  },
  // Projects & Experience: the very tall condensed face on its cover
  sixcaps: {
    fontFamily: "'Six Caps', sans-serif",
    textTransform: "uppercase",
    letterSpacing: "0.04em",
    scale: 0.66,
    em: 0.28,
  },
  climate: { fontFamily: "'Climate Crisis', sans-serif", scale: 0.36, em: 0.78 },
  schibsted: {
    fontFamily: "'Schibsted Grotesk', sans-serif",
    fontWeight: 700,
    letterSpacing: "-0.02em",
    scale: 0.4,
    em: 0.55,
  },
  // from npm (@fontsource/open-sauce-sans, imported in main.jsx)
  opensauce: {
    fontFamily: "'Open Sauce Sans', sans-serif",
    fontWeight: 800,
    letterSpacing: "-0.03em",
    scale: 0.4,
    em: 0.56,
  },
  poppins: { fontFamily: "'Poppins', sans-serif", fontWeight: 700, scale: 0.38, em: 0.62 },
  racing: { fontFamily: "'Racing Sans One', sans-serif", scale: 0.42, em: 0.55 },
  sora: { fontFamily: "'Sora', sans-serif", fontWeight: 600, letterSpacing: "-0.01em", scale: 0.38, em: 0.6 },
  unbounded: { fontFamily: "'Unbounded', sans-serif", fontWeight: 700, scale: 0.34, em: 0.78 },
  mono: {
    fontFamily: "'JetBrains Mono', monospace",
    textTransform: "uppercase",
    letterSpacing: "0.35em",
    scale: 0.2,
    em: 0.95,
  },
};

export const fontStyle = (key) => {
  const { scale, em, ...css } = FONTS[key] ?? FONTS.grotesk;
  return { css, scale, em };
};
