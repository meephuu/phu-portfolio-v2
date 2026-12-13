import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, GalleryHorizontalEnd, LayoutGrid } from "lucide-react";
import CDSlider from "../components/CDSlider/CDSlider.jsx";
import ShelfGrid from "../components/CDSlider/ShelfGrid.jsx";

const pill =
  "group absolute top-5 z-[4000] flex items-center gap-2 rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/60 outline-none ring-1 ring-white/15 transition-colors hover:text-white hover:ring-white/35 focus-visible:ring-white/60 md:top-8";

/**
 * A CD spine shelf page: Projects & Experience (/projects) or Skills (/skills).
 * Props come from Portfolio (page transition):
 * - items:   the shelf entries (src/data/shelf.js or src/data/skills.js)
 * - loop:    whether the shelf loops (Skills doesn't)
 * - ref:     the CDSlider handle
 * - ghostId: shelf item hidden while the flying CD stands in for it
 * - chrome:  show the back button and labels (hidden mid-transition)
 * - onBack:  go back to the home page (the ← Home button, or clicking the
 *            centered Projects & Experience spine)
 * - showAll: adds a "Show all" button that swaps the shelf for a grid of every
 *            CD (ShelfGrid) and back; its value is the grid layout,
 *            "cases" (Skills) or "cards" (Projects)
 */
export default function Shelf({
  ref,
  items,
  loop = true,
  showAll = false,
  ghostId,
  chrome,
  onBack,
}) {
  const [active, setActive] = useState({ item: items[0], index: 0 });
  const [grid, setGrid] = useState(false);
  const fade = {
    animate: { opacity: chrome ? 1 : 0 },
    transition: { duration: 0.35 },
  };

  // The page transition flies a CD out of / into the shelf, so the shelf has
  // to be showing: leaving the page (any way, e.g. browser Back) puts it back.
  // (Adjusted while rendering, React's pattern for state that follows a prop.)
  const [prevChrome, setPrevChrome] = useState(chrome);
  if (chrome !== prevChrome) {
    setPrevChrome(chrome);
    if (!chrome) setGrid(false);
  }

  return (
    <main className="flex h-svh flex-col items-center justify-center overflow-hidden">
      <motion.button
        type="button"
        onClick={onBack}
        {...fade}
        initial={false}
        style={{ pointerEvents: chrome ? "auto" : "none" }}
        className={`${pill} left-5 md:left-8`}
      >
        <ArrowLeft
          aria-hidden
          className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
        />
        Home
      </motion.button>

      {showAll && (
        <motion.button
          type="button"
          onClick={() => setGrid((g) => !g)}
          aria-pressed={grid}
          {...fade}
          initial={false}
          style={{ pointerEvents: chrome ? "auto" : "none" }}
          className={`${pill} right-5 md:right-8`}
        >
          {grid ? (
            <GalleryHorizontalEnd aria-hidden className="h-3.5 w-3.5" />
          ) : (
            <LayoutGrid aria-hidden className="h-3.5 w-3.5" />
          )}
          {grid ? "Shelf" : "Show all"}
        </motion.button>
      )}

      {/* The shelf stays mounted under the grid (the page transition needs its
          handle), just faded out and out of reach. Once faded it's hidden too,
          so its GPU layers are let go while the grid scrolls. Opacity only:
          a JS-driven scale made Safari redraw the whole 3D shelf every frame. */}
      <motion.div
        className="flex w-full flex-col items-center"
        animate={
          grid
            ? { opacity: 0, transitionEnd: { visibility: "hidden" } }
            : { opacity: 1, visibility: "visible" }
        }
        transition={{ duration: grid ? 0.3 : 0.4, ease: [0.22, 1, 0.36, 1] }}
        style={{ pointerEvents: grid ? "none" : undefined }}
        inert={grid || undefined}
      >
        <CDSlider
          ref={ref}
          items={items}
          loop={loop}
          ghostId={ghostId}
          onSection={onBack}
          onActiveChange={(item, index) => setActive({ item, index })}
        />

        <motion.div
          {...fade}
          initial={false}
          className="mt-2 text-center font-mono text-xs text-white/60"
        >
          <div className="text-sm text-white">
            {active.item.kind === "section"
              ? [active.item.title, active.item.subtitle]
                  .filter(Boolean)
                  .join(" ")
              : active.item.title}
          </div>
          <div>
            {active.item.kind === "section"
              ? "scroll to browse · click to go home"
              : `${active.item.kind} · ${String(active.index).padStart(2, "0")} / ${String(items.length - 1).padStart(2, "0")}`}
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>{grid && <ShelfGrid items={items} layout={showAll} />}</AnimatePresence>
    </main>
  );
}
