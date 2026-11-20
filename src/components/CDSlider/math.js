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

// Size of a case at distance `a` from the center: a soft bell curve that
// bottoms out at 45%, giving the arc shape from the sketch.
export const scaleAt = (a) => 0.45 + 0.55 * Math.exp(-0.09 * a * a);

// Horizontal position: the integral of scaleAt, so cases pack tighter
// as they shrink and the gaps stay proportional. Slope is exactly 1 at center.
export const xAt = (d, step) => {
  const a = Math.abs(d);
  return Math.sign(d) * step * (0.45 * a + 1.6248 * erf(0.3 * a));
};
