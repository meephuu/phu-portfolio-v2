/**
 * The track list: one entry per section, the current one marked in its cover
 * color. An entry brings that section's CD to the center.
 * Desktop: a column beside the case. Phone (`horizontal`): a row at the top,
 * each number above its bar.
 */
export default function SectionIndicator({ items, active, onSelect, horizontal = false, className = "", style }) {
  return (
    <nav aria-label="Track list" className={className} style={style}>
      <ol className={`pointer-events-auto flex ${horizontal ? "gap-2" : "flex-col items-end"}`}>
        {items.map((item, i) => {
          const on = i === active;
          return (
            <li key={item.id}>
              <button
                type="button"
                onClick={() => onSelect(i)}
                aria-current={on ? "true" : undefined}
                aria-label={item.label}
                title={item.label}
                className={`group flex cursor-pointer items-center rounded-md font-mono ${
                  horizontal ? "flex-col gap-1.5 px-1 py-2" : "gap-2.5 py-1 pl-2"
                } text-[11px] uppercase tracking-[0.14em] outline-none transition-colors focus-visible:ring-1 focus-visible:ring-white/40 ${
                  on ? "text-white" : "text-white/35 hover:text-white/70"
                }`}
              >
                <span className="tabular-nums">{item.track}</span>
                {/* fixed-width slot, so the rows don't shift as the bar grows */}
                <span aria-hidden className={`flex w-7 ${horizontal ? "justify-center" : "justify-end"}`}>
                  <span
                    className={`h-0.5 rounded-full transition-all duration-300 ease-out ${
                      on ? "w-7" : "w-3 bg-white/30 group-hover:w-5 group-hover:bg-white/60"
                    }`}
                    style={on ? { background: item.cover.paper } : undefined}
                  />
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
