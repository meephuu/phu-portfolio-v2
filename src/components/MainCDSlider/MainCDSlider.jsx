import { useCallback, useEffect, useImperativeHandle, useRef, useState, useSyncExternalStore } from "react";
import { AnimatePresence, animate, useMotionValue, useReducedMotion, useSpring } from "framer-motion";
import CoverCase from "./CoverCase.jsx";
import SectionIndicator from "./SectionIndicator.jsx";
import SectionContent from "./SectionContent.jsx";
import { clamp } from "../CDSlider/math.js";
import { CENTER_LIFT } from "./pose.js";

const DESKTOP_QUERY = "(min-width: 768px)";

// Hover on a linked case: it floats up a little and settles, no bounce.
const FLOAT_UP = { duration: 0.45, ease: [0.22, 1, 0.36, 1] };
const FLOAT_DOWN = { duration: 0.4, ease: [0.4, 0, 0.2, 1] };
const FLOAT = 0.022; // × case height
function useIsDesktop() {
  return useSyncExternalStore(
    (cb) => {
      const mq = window.matchMedia(DESKTOP_QUERY);
      mq.addEventListener("change", cb);
      return () => mq.removeEventListener("change", cb);
    },
    () => window.matchMedia(DESKTOP_QUERY).matches,
  );
}

function useViewport() {
  const read = () => ({ vw: window.innerWidth, vh: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

/**
 * Main CD slider (home page): a non-looping stack of CD jewel cases shown
 * front-on. The centered CD's content is shown beside it.
 * Desktop: cases stack vertically, content on the right.
 * Phone:   cases slide left/right, content below.
 *
 * Props
 * - items: array of sections (see src/data/sections.js)
 * - onActiveChange(item, index)
 * - onOpen(item, index): the centered case was clicked (or Enter pressed).
 *   Cases of sections with a `link` also float up a little when hovered while centered.
 * - initialIndex: section to start on (e.g. Projects when coming back from the shelf)
 * - hiddenId:     id of a section whose case is hidden (the page transition draws its own copy)
 * - ref:          { getCase(id) } for the page transition
 */
export default function MainCDSlider({
  items,
  onActiveChange,
  onOpen,
  initialIndex = 0,
  hiddenId,
  ref,
  className = "",
}) {
  const vertical = useIsDesktop();
  const reduceMotion = useReducedMotion();
  const { vw, vh } = useViewport();
  const n = items.length;

  // Case size: front of a jewel case is a little wider than tall.
  const H = Math.round(
    // Desktop: 1.25x the original size. Phone: 70% of the screen width.
    vertical ? clamp(Math.min(vh * 0.525, vw * 0.325), 275, 550) : clamp(Math.min(vw * 0.7, vh * 0.4), 190, 360),
  );
  const W = Math.round(H * 1.1);
  const T = Math.round(H * 0.06); // case thickness
  const L = vertical ? H : W; // case length along the slide axis
  const perspective = L * 3.2;

  // ── Position ─────────────────────────────────────────────
  // `target` is where we want to be; `pos` springs toward it.
  const target = useRef(initialIndex);
  const pos = useSpring(
    initialIndex,
    reduceMotion
      ? { stiffness: 500, damping: 60 }
      : { stiffness: 160, damping: 24, mass: 0.9, restDelta: 0.0005 },
  );

  const [{ active, dir }, setActiveState] = useState({ active: initialIndex, dir: 1 });

  // `soft` allows a little rubber-band past either end while following a gesture.
  const goTo = useCallback(
    (t, soft = false) => {
      const pad = soft ? 0.3 : 0;
      const next = clamp(t, -pad, n - 1 + pad);
      target.current = next;
      pos.set(next);
      const idx = clamp(Math.round(next), 0, n - 1);
      setActiveState((s) => (s.active === idx ? s : { active: idx, dir: Math.sign(idx - s.active) }));
    },
    [n, pos],
  );
  const stepBy = useCallback((by) => goTo(Math.round(target.current) + by), [goTo]);

  const onActiveChangeRef = useRef(onActiveChange);
  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  });
  useEffect(() => {
    onActiveChangeRef.current?.(items[active], active);
  }, [active, items]);

  // ── Hover float ──────────────────────────────────────────
  // The centered case of a section that links somewhere (Projects) floats
  // up a little while the mouse is on it, to show it can be clicked.
  const hoverIndex = useMotionValue(-1);
  const hoverLift = useMotionValue(0);
  const onHoverChange = (index, on) => {
    if (on && index === Math.round(target.current) && items[index].link && !reduceMotion) {
      hoverIndex.set(index);
      animate(hoverLift, -H * FLOAT, FLOAT_UP);
    } else if (!on && hoverIndex.get() === index) {
      animate(hoverLift, 0, FLOAT_DOWN);
    }
  };
  // Scrolling away drops it back down.
  useEffect(() => {
    if (hoverIndex.get() !== -1 && hoverIndex.get() !== active) animate(hoverLift, 0, FLOAT_DOWN);
  }, [active, hoverIndex, hoverLift]);
  // ── Page transition hook-up ──────────────────────────────
  // Where the case for `id` is drawn, if it's the centered one.
  const stageRef = useRef(null);
  useImperativeHandle(ref, () => ({
    getCase(id) {
      const i = items.findIndex((it) => it.id === id);
      if (i < 0 || i !== Math.round(target.current) || !stageRef.current) return null;
      const r = stageRef.current.getBoundingClientRect();
      const lift = hoverIndex.get() === i ? hoverLift.get() : 0;
      return {
        cx: r.left + r.width / 2,
        cy: r.top + r.height / 2 + lift,
        W,
        H,
        T,
        perspective,
        lift: CENTER_LIFT,
      };
    },
  }));

  // ── Wheel / trackpad (anywhere on the section) ───────────
  // At the first/last CD the wheel is let through so the page can scroll on.
  const rootRef = useRef(null);
  //
  // Every deliberate scroll moves exactly one CD, straight away:
  // - Wheel deltas are summed; once they pass a small threshold we step.
  //   (Mouse notches are 50–125px depending on OS/display scaling, so even
  //   one notch is enough.)
  // - After a step we "hold" and swallow input until a new push: a pause in
  //   the wheel stream, a sharp rise in delta (a fresh trackpad swipe while
  //   the old momentum is still fading), or, for a continuous mouse spin,
  //   a steady repeat interval. So a trackpad's momentum tail never skips CDs.
  useEffect(() => {
    const el = rootRef.current;
    const THRESHOLD = 24; // px of scroll needed to step
    const GESTURE_GAP = 140; // ms without wheel events = the gesture ended
    const MIN_LOCK = 120; // ms after a step before another can happen
    const SPIN_REPEAT = 300; // ms between steps while a mouse wheel keeps spinning
    const MOUSE_NOTCH = 50; // deltas this big are mouse-wheel notches, not trackpad

    let acc = 0;
    let lastEvent = -Infinity;
    let trough = 0; // smallest delta since the last step (where the old momentum has faded to)
    let steppedAt = -Infinity;
    let holding = false;

    const onWheel = (e) => {
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = raw * unit;
      if (delta === 0) return;

      const now = e.timeStamp;
      const abs = Math.abs(delta);
      const sinceStep = now - steppedAt;
      const newGesture = now - lastEvent > GESTURE_GAP;
      trough = Math.min(trough, abs);
      const freshPush = abs > trough * 2 + 10 && sinceStep > 250;
      lastEvent = now;

      if (holding && (newGesture || freshPush || (abs >= MOUSE_NOTCH && sinceStep >= SPIN_REPEAT))) {
        holding = false;
      }
      if (holding || sinceStep < MIN_LOCK) {
        e.preventDefault(); // swallow the rest of this flick, even at the ends
        return;
      }

      // At the first/last CD, let the page scroll instead.
      const at = Math.round(target.current);
      if ((delta < 0 && at <= 0) || (delta > 0 && at >= n - 1)) {
        acc = 0;
        return;
      }
      e.preventDefault();

      if (newGesture || Math.sign(delta) !== Math.sign(acc)) acc = 0;
      acc += delta;
      if (Math.abs(acc) >= THRESHOLD) {
        stepBy(Math.sign(acc));
        acc = 0;
        steppedAt = now;
        holding = true;
        trough = abs;
      }
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [stepBy, n]);

  // ── Drag (mouse + touch) with a flick ────────────────────
  const drag = useRef(null);
  const coord = (e) => (vertical ? e.clientY : e.clientX);
  const pxPerItem = L * 0.8;

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    const hit = e.target.closest("[data-index]");
    drag.current = {
      id: e.pointerId,
      start: coord(e),
      startTarget: target.current,
      last: coord(e),
      lastT: e.timeStamp,
      v: 0,
      moved: false,
      index: hit ? Number(hit.dataset.index) : null,
    };
  };

  const onPointerMove = (e) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    const delta = coord(e) - g.start;
    if (!g.moved && Math.abs(delta) > 6) {
      g.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!g.moved) return;
    const dt = Math.max(1, e.timeStamp - g.lastT);
    g.v = g.v * 0.7 + ((coord(e) - g.last) / dt) * 0.3;
    g.last = coord(e);
    g.lastT = e.timeStamp;
    goTo(g.startTarget - delta / pxPerItem, true);
  };

  const onPointerUp = (e) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    drag.current = null;
    if (!g.moved) {
      if (g.index === null) return;
      if (g.index === Math.round(target.current)) onOpen?.(items[g.index], g.index);
      else goTo(g.index); // click a neighbour to bring it to the center
      return;
    }
    // A quick flick carries on to the next CD, never further.
    const fling = clamp((-g.v * 120) / pxPerItem, -1, 1);
    goTo(Math.round(target.current + fling));
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") stepBy(1);
    else if (e.key === "ArrowUp" || e.key === "ArrowLeft") stepBy(-1);
    else if (e.key === "Home") goTo(0);
    else if (e.key === "End") goTo(n - 1);
    else if (e.key === "Enter" || e.key === " ") onOpen?.(items[active], active);
    else return;
    e.preventDefault();
  };

  // Desktop row layout: the stage is a little wider than a case, then a gap,
  // then the content. Known in JS so the content can share the CD's vanishing point.
  const stageW = Math.round(W * 1.2);
  const gap = vw >= 1024 ? 56 : 40;
  // Free space left of the case: the row's side margin (the content column is
  // 544px, 34rem) plus the stage's own margin around the case.
  const caseInset = (stageW - W) / 2;
  const room = Math.max(40, (vw - (stageW + gap + 544)) / 2) + caseInset;
  // Where the track list's right edge sits, from the stage's left edge.
  const listEdge = caseInset - Math.min(32, room * 0.15);

  return (
    <section
      ref={rootRef}
      aria-roledescription="carousel"
      aria-label="Sections"
      className={`relative flex min-h-svh w-full flex-col md:flex-row md:items-center md:justify-center md:px-10 ${className}`}
      style={{ gap: vertical ? gap : undefined }}
    >
      {/* ── Stage ──────────────────────────────────────────── */}
      {/* On desktop the stage is only a little wider than a case, so the
          case sits right next to the content instead of in a half-screen column. */}
      <div
        className="relative flex flex-col pt-6 md:h-svh md:shrink-0 md:pt-0"
        style={{ width: vertical ? stageW : undefined }}
      >
        {vertical ? (
          <SectionIndicator
            items={items}
            active={active}
            onSelect={goTo}
            // Full height, so 50% is the case's middle. Only the rows take
            // clicks.
            className="pointer-events-none absolute inset-y-0 z-10 flex items-center"
            // Its right edge stops short of the case's left side. Tipped like
            // the centered case and seen from the same viewpoint (the content
            // column below does the same from the other side).
            style={{
              right: `calc(100% - ${listEdge}px)`,
              transform: `perspective(${perspective}px) rotateX(${CENTER_LIFT}deg)`,
              transformOrigin: `calc(100% + ${stageW / 2 - listEdge}px) 50%`,
            }}
          />
        ) : (
          // Phone: at the top of the page, in the empty strip above the case.
          <SectionIndicator
            items={items}
            active={active}
            onSelect={goTo}
            horizontal
            className="pointer-events-none absolute inset-x-0 top-[calc(env(safe-area-inset-top)+0.5rem)] z-10 flex justify-center"
          />
        )}
        {/* soft light behind the centered case. Lives outside the clipped
            stage so its edges fade out instead of being cut off by the stage. */}
        <div
          className="pointer-events-none absolute left-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{
            top: vertical ? "50%" : 24 + H * 0.75,
            width: W * 1.9,
            height: H * 1.6,
            background: "radial-gradient(closest-side, rgba(255,255,255,.07), transparent)",
          }}
        />
        <div
          ref={stageRef}
          role="group"
          aria-label={`${items[active].label}, ${active + 1} of ${n}. Use arrow keys to change.`}
          tabIndex={0}
          onKeyDown={onKeyDown}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          className="relative w-full flex-1 select-none overflow-hidden outline-none focus-visible:ring-1 focus-visible:ring-white/30"
          style={{
            height: vertical ? undefined : H * 1.5,
            flex: vertical ? undefined : "none",
            perspective,
            touchAction: vertical ? "pan-x" : "pan-y",
          }}
        >
          {/* edge fades (in place of a mask, which is slow on mobile) */}
          {vertical ? (
            <>
              <div
                className="edge-fade inset-x-0 top-0 h-[5%]"
                style={{ zIndex: 200, background: "linear-gradient(180deg, var(--bg), transparent)" }}
              />
              <div
                className="edge-fade inset-x-0 bottom-0 h-[5%]"
                style={{ zIndex: 200, background: "linear-gradient(0deg, var(--bg), transparent)" }}
              />
            </>
          ) : (
            <>
              <div
                className="edge-fade inset-y-0 left-0 w-[8%]"
                style={{ zIndex: 200, background: "linear-gradient(90deg, var(--bg), transparent)" }}
              />
              <div
                className="edge-fade inset-y-0 right-0 w-[8%]"
                style={{ zIndex: 200, background: "linear-gradient(270deg, var(--bg), transparent)" }}
              />
            </>
          )}

          {items.map((item, i) => (
            <CoverCase
              key={item.id}
              item={item}
              index={i}
              total={n}
              pos={pos}
              vertical={vertical}
              W={W}
              H={H}
              T={T}
              perspective={perspective}
              hoverIndex={hoverIndex}
              hoverLift={hoverLift}
              onHoverChange={onHoverChange}
              hidden={item.id === hiddenId}
            />
          ))}
        </div>
      </div>

      {/* ── Content beside the slider ─────────────────────── */}
      {/* Desktop: tipped back by the centered case's angle AND seen from the
          same viewpoint as the CDs. `perspective()` inside `transform` puts the
          eye at transform-origin, so the origin is moved left onto the stage's
          center (half the stage + the gap). The text then foreshortens toward
          the same vanishing point as the case, like the CD's surface carrying on
          to the right. Vertically both are centered in the row, so 50% lines up. */}
      <div
        className="relative px-6 pb-16 md:w-[34rem] md:min-w-0 md:shrink md:px-0 md:py-16"
        style={
          vertical
            ? {
                transform: `perspective(${perspective}px) rotateX(${CENTER_LIFT}deg)`,
                transformOrigin: `${-(stageW / 2 + gap)}px 50%`,
              }
            : // Phone: the stage leaves room under the case; pull the text up into it.
              { marginTop: -Math.round(H * 0.06) }
        }
      >
        <AnimatePresence mode="wait" custom={{ dir, vertical }} initial={false}>
          <SectionContent
            key={items[active].id}
            item={items[active]}
            total={n}
            dir={dir}
            vertical={vertical}
          />
        </AnimatePresence>
      </div>
    </section>
  );
}
