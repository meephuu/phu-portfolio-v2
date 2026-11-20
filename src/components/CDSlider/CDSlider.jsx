import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  AnimatePresence,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
  useVelocity,
} from "framer-motion";
import CDCase from "./CDCase.jsx";
import ProjectDetail from "./ProjectDetail.jsx";
import { clamp, loopOffset, reachAt, wrap } from "./math.js";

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
 * CD Slider: a looping shelf of CD jewel-case spines.
 *
 * Props
 * - items:          array of shelf entries (see src/data/shelf.js)
 * - onSelect(item): called when the centered case is opened (click or Enter)
 * - onActiveChange(item, index): called when a new case reaches the center
 */
export default function CDSlider({ items, onSelect, onActiveChange, className = "" }) {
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
  // short lists are repeated to fill the ring.
  const minSlots = 2 * Math.ceil(fadeEnd) + 3;
  const slots = useMemo(() => {
    const reps = Math.max(1, Math.ceil(minSlots / items.length));
    return Array.from({ length: items.length * reps }, (_, i) => items[i % items.length]);
  }, [items, minSlots]);
  const count = slots.length;

  // `target` is where we want to be; `pos` springs toward it.
  const target = useRef(0);
  const pos = useSpring(
    0,
    reduceMotion
      ? { stiffness: 500, damping: 60 }
      : { stiffness: 150, damping: 22, mass: 0.9, restDelta: 0.0005 },
  );

  // Lean the cases while moving so the covers peek out, then settle back.
  const velocity = useVelocity(pos);
  const rawTilt = useTransform(velocity, (v) => (reduceMotion ? 0 : clamp(-v * 3.2, -24, 24)));
  const tilt = useSpring(rawTilt, { stiffness: 260, damping: 30 });

  const goTo = useCallback(
    (t) => {
      target.current = t;
      pos.set(t);
    },
    [pos],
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

  const panelW = Math.round(clamp(vw * 0.46, 280, 640));
  const shift = Math.max(0, panelW / 2 + W * 1.1 - step);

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

  const openActive = () => {
    setOpen(true);
    onSelect?.(items[active]);
  };

  const close = () => {
    setOpen(false);
    rootRef.current?.focus({ preventScroll: true });
  };

  const pick = (slot) => {
    const base = Math.round(target.current);
    const d = Math.round(loopOffset(slot - base, count));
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
        maskImage: "linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)",
        WebkitMaskImage: "linear-gradient(90deg, transparent, #000 5%, #000 95%, transparent)",
      }}
    >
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

      {slots.map((item, slot) => (
        <CDCase
          key={slot}
          item={item}
          slot={slot}
          count={count}
          pos={pos}
          tilt={tilt}
          openness={openness}
          shift={shift}
          perspective={perspective}
          W={W}
          H={H}
          D={D}
          step={step}
          fadeStart={fadeStart}
          fadeEnd={fadeEnd}
        />
      ))}

      <AnimatePresence>
        {open && (
          <ProjectDetail
            key={items[active].id}
            item={items[active]}
            width={panelW}
            height={H}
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
