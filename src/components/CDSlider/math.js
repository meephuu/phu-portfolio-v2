// Shared math for the CD slider layout.

export const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

export const wrap = (v, n) => ((v % n) + n) % n;

// Signed distance from the center on a loop of n slots, in [-n/2, n/2).
export const loopOffset = (v, n) => wrap(v + n / 2, n) - n / 2;

export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};

// Abramowitz–Stegun approximation, good enough for layout.
const erf = (x) => {
  const s = Math.sign(x);
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y =
    1 -
    ((((1.061405429 * t - 1.453152027) * t + 1.421413741) * t - 0.284496736) * t +
      0.254829592) *
      t *
      Math.exp(-ax * ax);
  return s * y;
};

// Size curve: a soft bell that bottoms out at MIN_SCALE.
// Smaller FALLOFF = cases stay big further from the center (wider shelf).
const MIN_SCALE = 0.42;
const FALLOFF = 0.03;
const K = Math.sqrt(FALLOFF);
const ERF_COEF = ((1 - MIN_SCALE) * Math.sqrt(Math.PI)) / (2 * K);

export const scaleAt = (a) => MIN_SCALE + (1 - MIN_SCALE) * Math.exp(-FALLOFF * a * a);

// Horizontal position: the integral of scaleAt, so cases pack tighter
// as they shrink and the gaps stay proportional. Slope is exactly 1 at center.
export const xAt = (d, step) => {
  const a = Math.abs(d);
  return Math.sign(d) * step * (MIN_SCALE * a + ERF_COEF * erf(K * a));
};

// Width of the opened CD's detail panel (shelf and Show all). Phones get
// nearly the whole width, so the photos aren't tiny.
export const detailPanelWidth = (vw) =>
  Math.round(vw < 640 ? vw - 40 : clamp(vw * 0.46, 280, 640));

// How many slots from center until a case reaches `px` from the middle.
export const reachAt = (px, step) => {
  let lo = 0;
  let hi = 60;
  for (let i = 0; i < 30; i++) {
    const mid = (lo + hi) / 2;
    if (xAt(mid, step) < px) lo = mid;
    else hi = mid;
  }
  return lo;
};
