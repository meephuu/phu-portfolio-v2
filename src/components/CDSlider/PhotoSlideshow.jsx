import { useCallback, useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ease = [0.22, 1, 0.36, 1];
const AUTOPLAY_MS = 5000;
const SWIPE_PX = 60;

const slide = {
  enter: (dir) => ({ x: dir * 40, opacity: 0 }),
  center: { x: 0, opacity: 1 },
  exit: (dir) => ({ x: dir * -40, opacity: 0 }),
};
const fade = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

/**
 * One big photo at a time for the detail panel: arrows, dots, ←/→ keys and
 * swipe to move; plays on its own (paused while hovered / focused, and off
 * with reduced motion, where slides crossfade instead of sliding).
 */
export default function PhotoSlideshow({
  photos,
  title,
  paper,
  variants,
  className = "mt-5 min-h-0 flex-1 compact:mt-3",
  fit = "contain",
}) {
  const cover = fit === "cover";
  const reduceMotion = useReducedMotion();
  const [[index, dir], setState] = useState([0, 1]);
  const [paused, setPaused] = useState(false);
  const count = photos.length;
  const many = count > 1;

  const go = useCallback(
    (step) => setState(([i]) => [(i + step + count) % count, step > 0 ? 1 : -1]),
    [count],
  );
  const goTo = (i) => setState(([cur]) => [i, i >= cur ? 1 : -1]);

  useEffect(() => {
    if (!many || paused || reduceMotion) return;
    const t = setTimeout(() => go(1), AUTOPLAY_MS);
    return () => clearTimeout(t);
  }, [index, many, paused, reduceMotion, go]);

  // Warm the cache so the next slide doesn't pop in.
  useEffect(() => {
    photos.forEach((src) => {
      const img = new Image();
      img.src = src;
    });
  }, [photos]);

  const onKeyDown = (e) => {
    if (e.key === "ArrowRight") go(1);
    else if (e.key === "ArrowLeft") go(-1);
    else return;
    e.preventDefault();
    e.stopPropagation();
  };

  return (
    <motion.div
      variants={variants}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${title} screenshots`}
      tabIndex={many ? 0 : -1}
      onKeyDown={many ? onKeyDown : undefined}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
      className={`group relative ${className} overflow-hidden rounded-md ring-1 ring-white/10 focus-visible:outline-2 focus-visible:outline-white`}
      // cropped photos fill the frame, so the case color would only flash
      // through while they cross; keep that dark instead
      style={{ background: cover ? "#0d0d0d" : paper }}
    >
      {/* The letterbox gaps beside the photo: a blurred, stretched copy of the
          current photo, so each side takes on that photo's edge colors.
          (Not needed with fit="cover": the photo fills the frame.)
          Drawn at a tenth of the size with a small blur, then scaled up: it
          looks the same as a big blur on the full-size photo, at a fraction
          of the cost (a 40px blur over the whole frame was very slow on iOS
          and was redrawn while the panel animated). */}
      <AnimatePresence initial={false}>
        {!cover && (
        <motion.img
          key={`bg-${photos[index]}`}
          src={photos[index]}
          alt=""
          aria-hidden
          draggable={false}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.6, ease }}
          className="pointer-events-none absolute left-[45%] top-[45%] h-[10%] w-[10%] object-cover"
          style={{ transform: "scale(12.5)", filter: "blur(3px)" }}
        />
        )}
      </AnimatePresence>

      <AnimatePresence initial={false} custom={dir} mode="popLayout">
        <motion.img
          key={photos[index]}
          src={photos[index]}
          alt={`${title} screenshot ${index + 1} of ${count}`}
          draggable={false}
          custom={dir}
          variants={reduceMotion ? fade : slide}
          initial="enter"
          animate="center"
          exit="exit"
          transition={{ duration: reduceMotion ? 0.25 : 0.5, ease }}
          drag={many && !reduceMotion ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.25}
          onDragEnd={(_, { offset }) => {
            if (offset.x < -SWIPE_PX) go(1);
            else if (offset.x > SWIPE_PX) go(-1);
          }}
          className={`absolute inset-0 h-full w-full ${cover ? "object-cover" : "object-contain"} ${many ? "cursor-grab active:cursor-grabbing" : ""}`}
        />
      </AnimatePresence>

      {many && (
        <>
          <Arrow side="left" onClick={() => go(-1)} />
          <Arrow side="right" onClick={() => go(1)} />

          <div className="absolute inset-x-0 bottom-2.5 flex justify-center">
            <div className="flex items-center gap-1.5 rounded-full bg-black/45 px-2 py-1.5">
              {photos.map((src, i) => (
                <button
                  key={src}
                  type="button"
                  onClick={() => goTo(i)}
                  aria-label={`Show screenshot ${i + 1}`}
                  aria-current={i === index}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === index ? "w-4 bg-white" : "w-1.5 bg-white/45 hover:bg-white/75"
                  }`}
                />
              ))}
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}

function Arrow({ side, onClick }) {
  const Icon = side === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={side === "left" ? "Previous screenshot" : "Next screenshot"}
      className={`absolute top-1/2 ${side === "left" ? "left-0.5" : "right-0.5"} grid size-10 -translate-y-1/2 place-items-center rounded-full text-white/80 opacity-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.35)] transition-[opacity,color] duration-200 group-hover:opacity-100 hover:text-white focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-white`}
    >
      <Icon size={28} strokeWidth={1.5} />
    </button>
  );
}
