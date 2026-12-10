import { motion, useReducedMotion } from "framer-motion";
import { LINK_TYPES, FALLBACK } from "./linkTypes.jsx";

const SIZE = 36; // matches the × button (size-9)
const GAP = 8; // between buttons (gap-2)
const CLOSE_GAP = 12; // between the × and the first button (gap-3 in ProjectDetail)

/**
 * The project's links as a column of round icon buttons that pop out from
 * under the × button, one after another. The label shows on hover / focus.
 */
export default function LinkButtons({ links }) {
  const reduceMotion = useReducedMotion();
  if (!links?.length) return null;

  // Each button starts tucked behind the × (distance back up to it) and drops
  // into place with a little spring.
  const behindClose = (i) => -(CLOSE_GAP + SIZE + i * (SIZE + GAP));
  const pop = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : {
        hidden: (i) => ({ opacity: 0, scale: 0.5, y: behindClose(i) }),
        show: {
          opacity: 1,
          scale: 1,
          y: 0,
          transition: { type: "spring", stiffness: 520, damping: 22 },
        },
      };

  return (
    <motion.ul
      aria-label="Links"
      className="flex flex-col items-center gap-2"
      initial="hidden"
      animate="show"
      variants={{ show: { transition: { staggerChildren: 0.07, delayChildren: 0.35 } } }}
    >
      {links.map((link, i) => {
        const { bg, fg, Icon, ring } = LINK_TYPES[link.type] ?? FALLBACK;
        return (
          // Later buttons sit under earlier ones so each slides out from behind.
          <motion.li key={link.href} custom={i} variants={pop} className="relative" style={{ zIndex: links.length - i }}>
            <a
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={link.label}
              className={`group grid place-items-center rounded-full shadow-[0_4px_14px_rgba(0,0,0,.45)] transition-transform duration-200 ease-out hover:scale-110 focus-visible:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white ${
                ring ? "ring-1 ring-white/25" : ""
              }`}
              style={{ width: SIZE, height: SIZE, background: bg, color: fg }}
            >
              <Icon size={16} />
              <span
                aria-hidden
                className="pointer-events-none absolute right-full top-1/2 mr-2.5 max-w-[28ch] -translate-y-1/2 translate-x-1 truncate whitespace-nowrap rounded-full bg-neutral-900/95 px-2.5 py-1 font-mono text-[11px] text-white/85 opacity-0 ring-1 ring-white/10 transition-[opacity,transform] duration-200 group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100"
              >
                {link.label}
              </span>
            </a>
          </motion.li>
        );
      })}
    </motion.ul>
  );
}
