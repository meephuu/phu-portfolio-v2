import { useState } from "react";
import CDSlider from "../components/CDSlider/CDSlider.jsx";
import { shelf } from "../data/shelf.js";

// Test page for the CD Slider.
export default function Home() {
  const [active, setActive] = useState({ item: shelf[0], index: 0 });

  return (
    <main className="flex min-h-screen flex-col items-center justify-center overflow-hidden">
      <p className="mb-2 font-mono text-[11px] uppercase tracking-[0.3em] text-white/40">
        scroll · drag · arrow keys
      </p>

      <CDSlider
        items={shelf}
        onActiveChange={(item, index) => setActive({ item, index })}
        onSelect={(item) => console.log("open", item.id)}
      />

      <div className="mt-2 text-center font-mono text-xs text-white/60">
        <div className="text-sm text-white">{active.item.title}</div>
        <div>
          {active.item.kind} · {String(active.index + 1).padStart(2, "0")} /{" "}
          {String(shelf.length).padStart(2, "0")}
        </div>
      </div>
    </main>
  );
}
