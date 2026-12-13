// Pose of a case by how many slots it is from the center (0 = centered,
// 1 = first neighbour, 2 = second...). In-between positions are interpolated.
// along / z are fractions of the case's length on the slide axis.
// Each neighbour is smaller, further back and leans more than the one before,
// and is pushed back enough that its near (tilted-forward) edge still looks
// smaller than the centered case.
//
// shade: how far the case is darkened toward the (near-black) background,
// 0 = full brightness, 1 = invisible. This stands in for opacity: opacity < 1
// on a preserve-3d element flattens it, so the edges would vanish and then
// pop back in the moment a case reached full opacity.
//
// lift: the case tips its face up slightly (top edge back, deg) so the
// centered case isn't dead flat and its bottom edge shows. Eases out by the
// first neighbour, which already leans.
export const SLOTS = [
  { along: 0, z: 0, scale: 1, angle: 0, shade: 0, lift: 9 },
  { along: 0.86, z: -0.55, scale: 0.9, angle: 50, shade: 0.18, lift: 0 },
  // Seen from the center, a case this far out already looks ~20° more
  // turned than its own angle, so keep it only a little steeper than slot 1.
  { along: 1.34, z: -1.0, scale: 0.75, angle: 56, shade: 0.74, lift: 0 },
  { along: 1.68, z: -1.4, scale: 0.62, angle: 64, shade: 1, lift: 0 },
];

export const poseAt = (d, key) => {
  const a = Math.min(Math.abs(d), SLOTS.length - 1);
  const i = Math.min(Math.floor(a), SLOTS.length - 2);
  const t = a - i;
  return SLOTS[i][key] + (SLOTS[i + 1][key] - SLOTS[i][key]) * t;
};

// How far the centered case tips up (deg). The desktop content panel uses it too.
export const CENTER_LIFT = SLOTS[0].lift;

// Seconds after landing on a linked section before its heading arrow nudges
// (SectionContent): the slide has settled by then.
export const ARRIVE_DELAY = 0.45;
