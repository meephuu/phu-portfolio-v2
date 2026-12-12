import { useCallback, useEffect, useImperativeHandle, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
} from "framer-motion";
import CDCase from "./CDCase.jsx";
import ProjectDetail from "./ProjectDetail.jsx";
import { clamp, detailPanelWidth, loopOffset, reachAt, wrap, xAt } from "./math.js";

function useCaseSize() {
  const measure = () => {
    const H = Math.round(clamp(window.innerHeight * 0.62, 300, 600));
    return { H, W: Math.round(H * 0.105), vw: window.innerWidth };
  };
  const [size, setSize] = useState(measure);
  useEffect(() => {
    const onResize = () => setSize(measure());
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  return size;
}

/**
 * CD Slider: a shelf of CD jewel-case spines, looping by default.
 *
 * Props
 * - items:          array of shelf entries (see src/data/shelf.js)
 * - loop:           false → the shelf has ends: each item once, and scrolling
 *                   stops at the first / last case (used by the Skills page)
 * - onSelect(item): called when the centered case is opened (click or Enter)
 * - onActiveChange(item, index): called when a new case reaches the center
 * - ghostId:        id of an item to hide (the page transition draws its own copy)
 * - ref:            { gap, getSlot, jumpTo, focusId, openId, focus } for the page transition
 *
 * - onSection(item): the centered "section" case was clicked (or Enter pressed)
 *
 * Items with kind "section" (the Projects & Experience title spine) can't be
 * opened; clicking them calls onSection instead (the shelf page goes home).
 */
export default function CDSlider({
  items,
  loop = true,
  onSelect,
  onSection,
  onActiveChange,
  ghostId,
  ref,
  className = "",
}) {
  const reduceMotion = useReducedMotion();
  const { W, H, vw } = useCaseSize();
  const D = Math.round(H * 0.85); // case depth = cover width
  const step = W * 1.4; // center-to-center distance at full size
  const perspective = H * 2.4;

  // Show up to ~6 cases per side (fewer on narrow screens), fading out
  // over the last couple of slots.
  const MAX_REACH = 6.6;
  const fadeEnd = clamp(reachAt(vw * 0.5, step), 4, MAX_REACH);
  const fadeStart = Math.max(2, fadeEnd - 2.4);

  // Enough slots that the loop never shows the same case twice on screen;
  // short lists are repeated to fill the ring. Without a loop, each item once.
  const minSlots = 2 * Math.ceil(fadeEnd) + 3;
  const slots = useMemo(() => {
    const reps = loop ? Math.max(1, Math.ceil(minSlots / items.length)) : 1;
    return Array.from({ length: items.length * reps }, (_, i) => items[i % items.length]);
  }, [items, minSlots, loop]);
  const count = slots.length;
  // Distance from `base` to `slot`: the short way round the ring, or straight.
  const slotOffset = useCallback(
    (slot, base) => (loop ? loopOffset(slot - base, count) : slot - base),
    [loop, count],
  );
  // Without a loop the shelf stops at its ends.
  const limit = useCallback((t) => (loop ? t : clamp(t, 0, count - 1)), [loop, count]);

  // `target` is where we want to be; `pos` springs toward it.
  // A stiff, fully damped spring: the shelf follows the scroll closely and
  // stops without drifting or bouncing, and the cases don't lean with speed.
  // (The user preferred this, the old reduced-motion feel, over a looser
  // spring with a velocity tilt.)
  const target = useRef(0);
  const pos = useSpring(0, { stiffness: 500, damping: 60, restDelta: 0.0005 });

  const goTo = useCallback(
    (t) => {
      target.current = limit(t);
      pos.set(target.current);
    },
    [pos, limit],
  );

  const stepBy = useCallback((dir) => goTo(Math.round(target.current) + dir), [goTo]);

  // ── Open / detail view ───────────────────────────────────
  // Clicking the centered case opens it: the shelf parts and the detail
  // panel appears in the gap.
  const [open, setOpen] = useState(false);
  const openRef = useRef(false);
  const openness = useSpring(
    0,
    reduceMotion ? { stiffness: 500, damping: 60 } : { stiffness: 120, damping: 20 },
  );
  useEffect(() => {
    openRef.current = open;
    openness.set(open ? 1 : 0);
  }, [open, openness]);

  // Empty slot at the center (0..1), opened while a CD goes in / comes out.
  const gap = useMotionValue(0);
  const gapPx = W * 1.3;

  // Wide screens: the panel sits in the middle and both sides part evenly.
  // Phones: there's no room for both, so the opened case stays in view at
  // the left edge with the panel beside it, and the right side moves off
  // screen. (The opened case joins the left stack at slot -1.)
  let panelW, panelX, shiftL, shiftR;
  if (vw < 640) {
    // The opened case peeks in from the left edge: a quarter is off screen
    // and the edge fade softens the next quarter, so about half shows clearly.
    const caseX = -vw / 2 + W * 0.25; // opened case, from the center
    const left = caseX + W / 2 + 22;
    const right = vw / 2 - 18;
    panelW = Math.round(right - left);
    panelX = (left + right) / 2;
    shiftL = Math.max(0, xAt(-1, step) - caseX);
    shiftR = Math.max(0, right + W * 1.1 - xAt(1, step));
  } else {
    panelW = detailPanelWidth(vw);
    panelX = 0;
    shiftL = shiftR = Math.max(0, panelW / 2 + W * 1.1 - step);
  }

  // ── Active item ──────────────────────────────────────────
  const [active, setActive] = useState(0);
  useMotionValueEvent(pos, "change", (p) => {
    const idx = wrap(Math.round(p), count) % items.length;
    setActive((prev) => (prev === idx ? prev : idx));
  });

  const onActiveChangeRef = useRef(onActiveChange);
  useEffect(() => {
    onActiveChangeRef.current = onActiveChange;
  });
  useEffect(() => {
    onActiveChangeRef.current?.(items[active], active);
  }, [active, items]);

  // ── Wheel / trackpad ─────────────────────────────────────
  const rootRef = useRef(null);
  useEffect(() => {
    const el = rootRef.current;
    let snapTimer;
    const onWheel = (e) => {
      if (openRef.current) return;
      e.preventDefault();
      const unit = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
      const raw = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const delta = raw * unit;
      clearTimeout(snapTimer);

      // A mouse-wheel notch moves exactly one case.
      if (Math.abs(delta) >= 80) {
        stepBy(Math.sign(delta));
        return;
      }
      // Trackpads stream small deltas: follow them, then snap when they stop.
      goTo(target.current + delta / 120);
      snapTimer = setTimeout(() => goTo(Math.round(target.current)), 120);
    };
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      el.removeEventListener("wheel", onWheel);
      clearTimeout(snapTimer);
    };
  }, [goTo, stepBy]);

  // ── Drag (mouse + touch) with momentum ───────────────────
  const drag = useRef(null);

  const canOpen = (item) => item.kind !== "section";

  const openActive = () => {
    if (!canOpen(items[active])) {
      onSection?.(items[active]);
      return;
    }
    setOpen(true);
    onSelect?.(items[active]);
  };

  const close = () => {
    setOpen(false);
    rootRef.current?.focus({ preventScroll: true });
  };

  const pick = (slot) => {
    const base = Math.round(target.current);
    const d = Math.round(slotOffset(slot, base));
    if (d === 0) {
      if (openRef.current) close(); // clicking the opened case closes it
      else openActive();
    }
    else {
      if (openRef.current) close();
      goTo(base + d);
    }
  };

  const onPointerDown = (e) => {
    if (e.button !== 0) return;
    const slotEl = e.target.closest("[data-slot]");
    drag.current = {
      id: e.pointerId,
      startX: e.clientX,
      startTarget: target.current,
      lastX: e.clientX,
      lastT: e.timeStamp,
      v: 0,
      moved: false,
      locked: openRef.current, // no dragging while a case is open
      slot: slotEl ? Number(slotEl.dataset.slot) : null,
    };
  };

  const onPointerMove = (e) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId || g.locked) return;
    const dx = e.clientX - g.startX;
    if (!g.moved && Math.abs(dx) > 5) {
      g.moved = true;
      e.currentTarget.setPointerCapture(e.pointerId);
    }
    if (!g.moved) return;

    const dt = Math.max(1, e.timeStamp - g.lastT);
    const v = (e.clientX - g.lastX) / dt; // px per ms
    g.v = g.v * 0.7 + v * 0.3;
    g.lastX = e.clientX;
    g.lastT = e.timeStamp;
    goTo(g.startTarget - dx / step);
  };

  const onPointerUp = (e) => {
    const g = drag.current;
    if (!g || g.id !== e.pointerId) return;
    drag.current = null;
    if (!g.moved) {
      if (g.slot !== null) pick(g.slot);
      else if (g.locked) close(); // click outside the panel
      return;
    }
    // Throw: carry the release velocity a little further, then snap.
    const fling = clamp((-g.v * 220) / step, -6, 6);
    goTo(Math.round(target.current + fling));
  };

  // Nearest slot (as an offset from `base`) that holds the item with this id.
  const nearestSlot = (id, base) => {
    let best = null;
    slots.forEach((it, s) => {
      if (it.id !== id) return;
      const d = Math.round(slotOffset(s, base));
      if (best === null || Math.abs(d) < Math.abs(best)) best = d;
    });
    return best;
  };

  useImperativeHandle(ref, () => ({
    gap,
    /** Screen position and size of the centered case. */
    getSlot() {
      const r = rootRef.current.getBoundingClientRect();
      return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, W, H, D, perspective };
    },
    /** Put this item at the center straight away (no animation). */
    jumpTo(id) {
      // Nearest copy of the item from where the shelf is now (the ring
      // repeats short lists), so a shelf already resting on it doesn't move.
      const base = Math.round(target.current);
      const d = nearestSlot(id, base);
      if (d === null) return;
      setOpen(false);
      openness.jump(0);
      target.current = base + d;
      pos.jump(base + d);
    },
    /** Close any open case and slide to this item; resolves once it has settled. */
    focusId(id) {
      const wasOpen = openRef.current;
      if (wasOpen) setOpen(false);
      const base = Math.round(target.current);
      const d = nearestSlot(id, base);
      if (d !== null) goTo(base + d);
      const start = performance.now();
      return new Promise((resolve) => {
        const check = () => {
          const still =
            Math.abs(pos.get() - target.current) < 0.01 &&
            openness.get() < 0.01;
          if (still || performance.now() - start > 1600) resolve();
          else requestAnimationFrame(check);
        };
        requestAnimationFrame(check);
      });
    },
    /** Slide to this item, then open it (shows its detail panel). */
    async openId(id) {
      await this.focusId(id);
      const item = items.find((it) => it.id === id);
      if (item && canOpen(item)) {
        setOpen(true);
        onSelect?.(item);
      }
    },
    focus() {
      rootRef.current?.focus({ preventScroll: true });
    },
  }));

  const onKeyDown = (e) => {
    if (open) {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
      return;
    }
    if (e.key === "ArrowRight" || e.key === "ArrowDown") stepBy(1);
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") stepBy(-1);
    else if (e.key === "Enter" || e.key === " ") openActive();
    else return;
    e.preventDefault();
  };

  return (
    <div
      ref={rootRef}
      role="listbox"
      aria-label="Projects and skills"
      aria-activedescendant={`cd-${items[active]?.id}`}
      tabIndex={0}
      onKeyDown={onKeyDown}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      className={`relative w-full select-none outline-none ${className}`}
      style={{
        height: H * 1.25,
        perspective,
        touchAction: "pan-y",
      }}
    >
      {/* edge fades (in place of a mask, which is slow on mobile) */}
      <div
        className="edge-fade inset-y-0 left-0 w-[5%]"
        style={{ zIndex: 3000, background: "linear-gradient(90deg, var(--bg), transparent)" }}
      />
      <div
        className="edge-fade inset-y-0 right-0 w-[5%]"
        style={{ zIndex: 3000, background: "linear-gradient(270deg, var(--bg), transparent)" }}
      />

      {/* soft floor light under the centered case */}
      <div
        className="pointer-events-none absolute left-1/2 -translate-x-1/2"
        style={{
          bottom: H * 0.02,
          width: H * 1.6,
          height: H * 0.18,
          background: "radial-gradient(closest-side, rgba(255,255,255,.08), transparent)",
        }}
      />

      {/* One shared 3D scene for all the cases, so the browser sorts them by
          depth: every cover is drawn behind the spines in front of it. (Without
          this each case is its own scene, stacked by z-index, and a turned
          cover could be painted over its neighbours.) The edge fades and the detail panel stay outside it,
          drawn flat on top.
          The scene itself is a flat sheet at depth 0, so it would catch clicks
          on any case face tilted behind it: it ignores the pointer and only the
          cases take it (pointer-events in CDCase). Drags on empty space still
          reach the slider root behind it. */}
      <div className="pointer-events-none absolute inset-0" style={{ transformStyle: "preserve-3d" }}>
        {slots.map((item, slot) => (
          <CDCase
            key={slot}
            item={item}
            slot={slot}
            count={count}
            loop={loop}
            pos={pos}
            openness={openness}
            gap={gap}
            gapPx={gapPx}
            ghost={item.id === ghostId}
            shiftL={shiftL}
            shiftR={shiftR}
            perspective={perspective}
            W={W}
            H={H}
            D={D}
            step={step}
            fadeStart={fadeStart}
            fadeEnd={fadeEnd}
          />
        ))}
      </div>

      <AnimatePresence>
        {open && (
          <ProjectDetail
            key={items[active].id}
            item={items[active]}
            width={panelW}
            height={H}
            offsetX={panelX}
            onClose={close}
          />
        )}
      </AnimatePresence>

      {/* screen-reader list */}
      <ul className="sr-only">
        {items.map((it, i) => (
          <li key={it.id} id={`cd-${it.id}`} role="option" aria-selected={i === active}>
            {it.title}, {it.kind}, {it.year}
          </li>
        ))}
      </ul>
    </div>
  );
}
