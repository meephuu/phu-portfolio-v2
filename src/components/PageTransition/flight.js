import { animate, cubicBezier, useMotionValue } from "framer-motion";

// Keep at least this much space (px) between the CD and the top of the screen.
const TOP_MARGIN = 16;

const LINEAR = [0, 0, 1, 1];
const IN_OUT = [0.65, 0, 0.35, 1];
const OUT = [0.22, 1, 0.36, 1];

// The shelf's gap (0 = closed, 1 = wide open) around the CD's slot.
const GAP_SPRING = { type: "spring", stiffness: 260, damping: 26 };
// When the CD seats, the neighbours snap back in with a little bounce: the "click".
const CLICK_SPRING = { type: "spring", stiffness: 700, damping: 14, mass: 0.8 };

// ── Style "push": lines up in front of the slot, pushed straight in ──
// Fractions of the flight (home → shelf):
// 0 … LINED_UP   fly over, turning to show the spine, and stop in front of the slot
// … PUSH_AT      a short wind-up (pulls back toward you a touch)
// … SEAT_AT      pushed straight back into the slot, overshooting slightly
// … 1            settles in place while a glint runs down the spine
const LINED_UP = 0.55;
const PUSH_AT = 0.68;
const SEAT_AT = 0.86;
// How far in front of the shelf the CD lines up, × shelf case height.
// The shelf's perspective is 2.4 × its case height, so 0.55 looks ~1.3× bigger.
const FRONT = 0.55;
// While lined up, the CD is turned a little short of 90° so a sliver of the
// cover shows and it reads as a solid case, then it squares up as it goes in.
const APPROACH_ANGLE = 76;
const PUSH = [0.7, 0, 0.84, 0]; // accelerates all the way in
const SETTLE = [0.33, 1, 0.68, 1];

const push = {
  duration: 1.5,
  tracks({ home, shelf }) {
    const sEnd = shelf.H / home.H;
    const front = shelf.H * FRONT;
    // A small rise on the way over, kept on screen (the CD is about
    // shelf-sized and closer to you by then, so allow for that).
    const highest = (shelf.H / 2) * 1.3 + TOP_MARGIN;
    const peak = Math.max(Math.min(home.cy, shelf.cy) - shelf.H * 0.12, highest);
    const LU = LINED_UP;

    return {
      x: [[home.cx, shelf.cx, shelf.cx], [0, LU, 1], [IN_OUT, LINEAR]],
      y: [[home.cy, peak, shelf.cy, shelf.cy], [0, 0.28, LU, 1], [OUT, IN_OUT, LINEAR]],
      // toward the viewer: come forward, wind up, push in past the seat, settle
      dz: [
        [0, front, front * 1.12, -shelf.H * 0.035, 0],
        [0, LU, PUSH_AT, SEAT_AT, 1],
        [IN_OUT, IN_OUT, PUSH, SETTLE],
      ],
      ry: [
        [0, 0, APPROACH_ANGLE, APPROACH_ANGLE, 90, 90],
        [0, 0.06, LU, PUSH_AT, SEAT_AT, 1],
        [LINEAR, IN_OUT, LINEAR, IN_OUT, LINEAR],
      ],
      rx: [[home.lift, 0, 0], [0, 0.4, 1], [IN_OUT, LINEAR]],
      s: [[1, 1.05, sEnd, sEnd], [0, 0.1, LU, 1], [OUT, IN_OUT, LINEAR]],
      thick: [
        [home.T, home.T, shelf.W / sEnd, shelf.W / sEnd],
        [0, 0.1, 0.5, 1],
        [LINEAR, IN_OUT, LINEAR],
      ],
      persp: [[home.perspective, shelf.perspective, shelf.perspective], [0, LU, 1], [IN_OUT, LINEAR]],
      glint: [[0, 0, 1], [0, SEAT_AT - 0.04, 1], [LINEAR, IN_OUT]],
    };
  },
  // [atSeconds, gap target, transition]
  // In: the slot opens as the shelf appears, the neighbours are nudged apart
  // as the CD goes in, then snap back when it seats.
  gapIn: (D) => [
    [0, 0, { duration: 0 }],
    [0.2, 0.45, { duration: 0.6, ease: "easeOut" }],
    [D * PUSH_AT, 0.9, { duration: D * (SEAT_AT - PUSH_AT), ease: "easeOut" }],
    [D * SEAT_AT, 0, CLICK_SPRING],
  ],
  // Out: the shelf parts to let the CD out, then closes behind it.
  gapOut: (D) => [
    [0, 0.9, { duration: D * (SEAT_AT - PUSH_AT), ease: "easeOut" }],
    [D * (1 - PUSH_AT), 0.45, { duration: 0.3, ease: "easeOut" }],
    [D * (1 - PUSH_AT) + 0.25, 0, GAP_SPRING],
  ],
};

// ── Style "drop": hovers above the slot, then drops in from the top ──
// (the first version)
const DROP_AT = 0.7; // fraction of the flight when it starts dropping in
const HOVER = 0.4; // how far above the slot it hovers, × shelf case height
const DROP = [0.45, 0, 0.2, 1];

const drop = {
  duration: 1.2,
  tracks({ home, shelf }) {
    const sEnd = shelf.H / home.H;
    // Mid-flight the CD is about shelf-sized, so keep its top edge on screen.
    const highest = shelf.H / 2 + TOP_MARGIN;
    const above = Math.max(shelf.cy - shelf.H * HOVER, highest);
    const peak = Math.max(Math.min(home.cy, above) - shelf.H * 0.08, highest);

    return {
      x: [[home.cx, shelf.cx, shelf.cx], [0, 0.64, 1], [IN_OUT, LINEAR]],
      y: [[home.cy, peak, above, shelf.cy], [0, 0.38, DROP_AT, 1], [OUT, IN_OUT, DROP]],
      dz: [[0, 0], [0, 1], [LINEAR]],
      ry: [[0, 0, 90, 90], [0, 0.08, 0.6, 1], [LINEAR, IN_OUT, LINEAR]],
      rx: [[home.lift, 0, 0], [0, 0.45, 1], [IN_OUT, LINEAR]],
      s: [[1, 1.05, sEnd, sEnd], [0, 0.12, 0.62, 1], [OUT, IN_OUT, LINEAR]],
      thick: [
        [home.T, home.T, shelf.W / sEnd, shelf.W / sEnd],
        [0, 0.12, 0.55, 1],
        [LINEAR, IN_OUT, LINEAR],
      ],
      persp: [[home.perspective, shelf.perspective, shelf.perspective], [0, 0.62, 1], [IN_OUT, LINEAR]],
      glint: [[0, 0], [0, 1], [LINEAR]],
    };
  },
  // In: the slot is open from the start and closes as the CD drops in.
  gapIn: (D) => [
    [0, 1, { duration: 0 }],
    [D * DROP_AT, 0, GAP_SPRING],
  ],
  gapOut: (D) => [
    [0, 1, GAP_SPRING],
    [D * 0.35, 0, GAP_SPRING],
  ],
};

// ── Style "pull": pulled out of the home stack, the camera follows it ──
// One continuous move, no stops: the CD slides out of the stack and the
// camera pans after it: to the right on desktop, down on phones. The whole
// home page slides away (left / up) while the shelf slides in from the other
// side (from the right / from below). On the way
// the CD comes toward you and turns to show its spine. By the time it's lined
// up the shelf has stopped and the CD faces square on, still in front of the
// slot; it then slides straight back in, slowing down as it seats, while the
// neighbours close in around it.
//
// The CD is drawn in screen space; the camera pan (`pan`, 0 → 1 of
// flight.pan px) only moves the two pages (see Portfolio.jsx). The CD gets
// going right away and the camera a beat later, so it reads as pulled out.
//
// The CD's tracks are continuous curves sampled into many small linear
// steps, so no axis ever comes to rest mid-flight (keyframe eases would).
//
// The flying CD is drawn on top of the shelf, so it must face square on
// (cover hidden straight behind its spine) before it gets near the slot, or
// its cover would show through the neighbours.
const P_APEX = 0.34; // closest to the viewer
const P_ALIGN = 0.62; // lined up with the slot, shelf stopped
const P_SQUARE = 0.64; // spine square on, well in front of the slot
const TRAVEL = cubicBezier(0.35, 0, 0.2, 1); // the CD across the screen
const CAMERA = [0.6, 0, 0.3, 1]; // the camera: starts later, catches up
const TURN = cubicBezier(0.4, 0, 0.35, 1);
// toward you, easing off at the apex. Starts from rest: played backwards
// (shelf → home) it must also land at rest, or the size pops at the end.
const SWOOP_OUT = cubicBezier(0.35, 0, 0.45, 1);
// back into the slot: picks up speed, then a long, soft slow-down as it seats
const INSERT = cubicBezier(0.45, 0, 0.15, 1);
const STEPS = 60;
const SOFT = 12; // px, how gently the keep-on-screen limits take over

const clamp01 = (v) => Math.min(1, Math.max(0, v));
// progress through [a, b] of the flight, eased
const seg = (t, a, b, ease = (u) => u) => ease(clamp01((t - a) / (b - a)));
const lerp = (a, b, u) => a + (b - a) * u;
// A track from a function of flight progress t (0 → 1).
const curve = (fn) => {
  const times = Array.from({ length: STEPS + 1 }, (_, i) => i / STEPS);
  return [times.map(fn), times, times.slice(1).map(() => LINEAR)];
};

const pull = {
  duration: 1.7,
  pans: true,
  // shelf → home: when the real home case is shown under the flying one
  // (fraction of the flight). Late, so the CD fully covers it by then.
  reveal: 0.975,
  tracks({ home, shelf, pan }) {
    const sEnd = shelf.H / home.H;
    const phone = pan.y !== 0;
    // How close it comes. Phone shelf cases are tall for the screen, so less.
    const front = shelf.H * (phone ? 0.22 : 0.5);
    // On the way over the CD rises a little (desktop); on phones it's pulled
    // down out of the row (the camera pans down after it), as far as there's
    // room. `bend` is that offset, + = down.
    const bend = phone ? home.H * 0.35 : -shelf.H * 0.06;
    // Phones pan by exactly one screen height.
    const vh = phone ? pan.y : Infinity;

    const across = (t) => seg(t, 0, P_ALIGN, TRAVEL);
    // 0 → 1 → 0 hump, peaking early (the pull)
    // sin² so it leaves (and, played backwards, lands) at rest; it starts a
    // beat in, so on the way back the CD is already home when the real case
    // is shown under it (see `reveal`).
    const hump = (t) => Math.sin(Math.PI * seg(t, 0.04, P_ALIGN, (u) => 1 - (1 - u) ** 1.6)) ** 2;
    const dz = (t) =>
      t < P_APEX ? front * seg(t, 0, P_APEX, SWOOP_OUT) : front * (1 - seg(t, P_APEX, 1, INSERT));
    const scale = (t) => lerp(1, sEnd, seg(t, 0, 0.6, TURN));
    const persp = (t) => lerp(home.perspective, shelf.perspective, seg(t, 0, 0.6, TURN));
    // Keep it on screen: its center stays at least half its height as seen
    // (bigger the closer it is) plus a margin from the top edge, and on
    // phones from the bottom edge too. Never pushed past where it starts or
    // ends. Applied as smooth limits (softplus) rather than Math.max/min, so
    // there's no kink in the motion where one takes over; at both ends
    // they're far off and change nothing (< 0.1px).
    const half = (t) => (scale(t) * home.H) / 2 * (persp(t) / Math.max(1, persp(t) - dz(t)));
    const lowest = (t) => Math.min(half(t) + TOP_MARGIN, Math.max(home.cy, shelf.cy));
    const highest = (t) => Math.max(vh - half(t) - TOP_MARGIN, Math.min(home.cy, shelf.cy));
    const softPlus = (v) => SOFT * Math.log1p(Math.exp(v / SOFT));
    const y = (t) => {
      const free = lerp(home.cy, shelf.cy, across(t)) + bend * hump(t);
      const floored = free + softPlus(lowest(t) - free);
      return floored - softPlus(floored - highest(t));
    };

    return {
      pan: [[0, 0, 1, 1], [0, 0.08, P_ALIGN, 1], [LINEAR, CAMERA, LINEAR]],
      x: curve((t) => lerp(home.cx, shelf.cx, across(t))),
      y: curve(y),
      dz: curve(dz),
      ry: curve((t) => 90 * seg(t, 0.04, P_SQUARE, TURN)),
      rx: curve((t) => home.lift * (1 - seg(t, 0, 0.3, TURN))),
      s: curve(scale),
      thick: curve((t) => lerp(home.T, shelf.W / sEnd, seg(t, 0.06, 0.5, TURN))),
      persp: curve(persp),
      glint: [[0, 0, 1], [0, 0.8, 1], [LINEAR, IN_OUT]],
    };
  },
  // In: the slot opens as the shelf slides in. The neighbours close in
  // around the CD over the last stretch of its slide, landing with it.
  gapIn: (D) => [
    [0, 0, { duration: 0 }],
    [D * 0.2, 0.5, { duration: D * 0.4, ease: "easeInOut" }],
    [D * 0.76, 0, { duration: D * 0.26, ease: [0.45, 0, 0.2, 1] }],
  ],
  // Out: they part as it starts to slide out, close once it's clear.
  gapOut: (D) => [
    [0, 0.5, { duration: D * 0.26, ease: [0.8, 0, 0.55, 1] }],
    [D * 0.45, 0, { duration: D * 0.4, ease: "easeInOut" }],
  ],
  // Page fades [duration, delay] (s). The pages mostly slide out of / into
  // view, so the fades are long and gentle.
  fades: {
    in: { homeOut: [0.9, 0.15], shelfIn: [0.8, 0.2] },
    out: { shelfOut: [0.9, 0.2], homeIn: [0.85, 0.35] },
  },
};

export const STYLES = { push, drop, pull };
export const DEFAULT_STYLE = "pull";

// Page fades used by styles without their own `fades` [duration, delay] (s).
const DEFAULT_FADES = {
  in: { homeOut: [0.4, 0], shelfIn: [0.6, 0.2] },
  out: { shelfOut: [0.5, 0.25], homeIn: [0.55, null] }, // null: 40% of the flight
};
export const fadesOf = (style) => {
  const s = STYLES[style];
  const f = s.fades ?? DEFAULT_FADES;
  const homeIn = [f.out.homeIn[0], f.out.homeIn[1] ?? s.duration * 0.4];
  return { ...f.in, ...f.out, homeIn };
};

/**
 * How far (px) the camera travels from home to the shelf for this style:
 * a screen width to the right on desktop, a screen height down on phones.
 * { x: 0, y: 0 } for styles that don't pan.
 */
export function panFor(style) {
  if (!STYLES[style].pans) return { x: 0, y: 0 };
  return window.matchMedia("(min-width: 768px)").matches
    ? { x: window.innerWidth, y: 0 }
    : { x: 0, y: window.innerHeight };
}

// The same curve played backwards in time.
const mirror = ([a, b, c, d]) => [1 - c, 1 - d, 1 - a, 1 - b];

export function useFlightValues() {
  return {
    x: useMotionValue(0),
    y: useMotionValue(0),
    dz: useMotionValue(0),
    s: useMotionValue(1),
    rx: useMotionValue(0),
    ry: useMotionValue(0),
    thick: useMotionValue(0),
    persp: useMotionValue(1000),
    glint: useMotionValue(0),
    pan: useMotionValue(0), // camera, 0 = on home, 1 = on the shelf ("pull" only)
  };
}

/** Jump the flying CD to where it starts: on home ("in") or in the shelf ("out"). */
export function place(mv, flight, dir, style = DEFAULT_STYLE) {
  mv.pan.jump(0); // styles without a pan track don't move the camera
  for (const [key, [values]] of Object.entries(STYLES[style].tracks(flight))) {
    mv[key].jump(dir === "in" ? values[0] : values[values.length - 1]);
  }
}

/**
 * Fly the CD. "in" = home → shelf, "out" = shelf → home (the same path played
 * backwards). Resolves when it has landed.
 */
export function fly(mv, flight, dir, style = DEFAULT_STYLE) {
  const { duration, tracks } = STYLES[style];
  const controls = Object.entries(tracks(flight)).map(([key, [values, times, ease]]) => {
    if (dir === "out") {
      values = [...values].reverse();
      times = times.map((t) => 1 - t).reverse();
      ease = ease.map(mirror).reverse();
    }
    return animate(mv[key], values, { duration, times, ease });
  });
  return Promise.all(controls);
}

/**
 * Run the shelf gap's timeline for this style and direction.
 * Timers (not `delay`) so each step cleanly replaces the previous one.
 */
export function runGap(gap, dir, style = DEFAULT_STYLE) {
  const s = STYLES[style];
  const steps = (dir === "in" ? s.gapIn : s.gapOut)(s.duration);
  steps.forEach(([at, to, transition]) => {
    if (at === 0 && transition.duration === 0) gap.jump(to); // starting state, right away
    else setTimeout(() => animate(gap, to, transition), at * 1000);
  });
}
