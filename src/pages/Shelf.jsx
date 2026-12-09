import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLeft } from "lucide-react";
import CDSlider from "../components/CDSlider/CDSlider.jsx";
import { shelf } from "../data/shelf.js";

/**
 * Projects & Experience page (route: /shelf): the CD spine shelf.
 * Props come from Portfolio (page transition):
 * - ref:     the CDSlider handle
 * - ghostId: shelf item hidden while the flying CD stands in for it
 * - chrome:  show the back button and labels (hidden mid-transition)
 * - onBack:  go back to the home page (the ← Home button, or clicking the
 *            centered Projects & Experience spine)
 */
export default function Shelf({ ref, ghostId, chrome, onBack }) {
  const [active, setActive] = useState({ item: shelf[0], index: 0 });
  const fade = { animate: { opacity: chrome ? 1 : 0 }, transition: { duration: 0.35 } };

  return (
    <main className="flex h-svh flex-col items-center justify-center overflow-hidden">
      <motion.button
        type="button"
        onClick={onBack}
        {...fade}
        initial={false}
        style={{ pointerEvents: chrome ? "auto" : "none" }}
        className="group absolute left-5 top-5 z-[4000] flex items-center gap-2 rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/60 outline-none ring-1 ring-white/15 transition-colors hover:text-white hover:ring-white/35 focus-visible:ring-white/60 md:left-8 md:top-8"
      >
        <ArrowLeft
          aria-hidden
          className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5"
        />
        Home
      </motion.button>

      <motion.p
        {...fade}
        initial={false}
        className="mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-white/40"
      >
        scroll · drag · arrow keys
      </motion.p>

      <CDSlider
        ref={ref}
        items={shelf}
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
            ? `${active.item.title} ${active.item.subtitle}`
            : active.item.title}
        </div>
        <div>
          {active.item.kind === "section"
            ? "scroll to browse · click to go home"
            : `${active.item.kind} · ${String(active.index).padStart(2, "0")} / ${String(shelf.length - 1).padStart(2, "0")}`}
        </div>
      </motion.div>
    </main>
  );
}
