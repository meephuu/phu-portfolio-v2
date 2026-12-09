import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { fontStyle } from "../CDSlider/fonts.js";

const ease = [0.22, 1, 0.36, 1];

const list = {
  enter: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.05 } },
  exit: { transition: { staggerChildren: 0.02, staggerDirection: -1 } },
};

// `custom` = { dir, vertical }: content slides in the same direction the CDs moved.
const rise = {
  enter: ({ dir, vertical }) => ({
    opacity: 0,
    x: vertical ? 0 : dir * 24,
    y: vertical ? dir * 18 : 0,
  }),
  show: { opacity: 1, x: 0, y: 0, transition: { duration: 0.45, ease } },
  exit: ({ dir, vertical }) => ({
    opacity: 0,
    x: vertical ? 0 : dir * -16,
    y: vertical ? dir * -12 : 0,
    transition: { duration: 0.16, ease },
  }),
};

const label = "font-mono text-[11px] uppercase tracking-[0.2em] text-white/45";

/** The text shown beside the centered CD. */
export default function SectionContent({ item, total, dir, vertical }) {
  const { content, cover } = item;
  const font = fontStyle(cover.font);
  const custom = { dir, vertical };
  // Mono covers use tiny tracked-out caps; too wide for a big heading.
  const headingFont = cover.font === "mono" ? fontStyle("grotesk").css : font.css;

  return (
    <motion.div
      variants={list}
      custom={custom}
      initial="enter"
      animate="show"
      exit="exit"
      aria-live="polite"
      className="max-w-[34rem]"
    >
      <motion.div variants={rise} custom={custom} className={`mb-3 flex items-center gap-2 ${label}`}>
        <span
          aria-hidden
          className="inline-block h-3 w-1.5 rounded-[1px]"
          style={{ background: cover.paper }}
        />
        Track {item.track} / {String(total).padStart(2, "0")} · {item.label}
      </motion.div>

      {content.eyebrow && (
        <motion.p variants={rise} custom={custom} className="mb-1 text-base text-white/60">
          {content.eyebrow}
        </motion.p>
      )}

      <motion.h2
        variants={rise}
        custom={custom}
        className="text-balance text-white"
        style={{ ...headingFont, fontSize: "clamp(2.5rem, 6vw, 4.75rem)", lineHeight: 0.95 }}
      >
        {item.link ? <LinkedHeading text={content.heading} link={item.link} /> : content.heading}
      </motion.h2>

      {content.tagline && (
        <motion.p variants={rise} custom={custom} className="mt-3 text-lg text-white/80">
          {content.tagline}
        </motion.p>
      )}

      {content.body?.map((p, i) => (
        <motion.p
          key={i}
          variants={rise}
          custom={custom}
          className="mt-3 max-w-[60ch] text-sm leading-relaxed text-white/60"
        >
          {p}
        </motion.p>
      ))}

      {content.facts?.length > 0 && (
        <motion.dl
          variants={rise}
          custom={custom}
          className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm"
        >
          {content.facts.map((f) => (
            <div key={f.label} className="contents">
              <dt className={label}>{f.label}</dt>
              <dd className="text-white/80">{f.value}</dd>
            </div>
          ))}
        </motion.dl>
      )}

      {content.groups?.map((g) => (
        <motion.div key={g.label} variants={rise} custom={custom} className="mt-5">
          <div className={`mb-2 ${label}`}>{g.label}</div>
          <ul className="flex flex-wrap gap-1.5">
            {g.items.map((it) => (
              <li
                key={it}
                className="rounded-full px-2.5 py-1 font-mono text-[11px] text-white/75 ring-1 ring-white/15"
              >
                {it}
              </li>
            ))}
          </ul>
        </motion.div>
      ))}

      {content.entries?.length > 0 && (
        <motion.ul variants={rise} custom={custom} className="mt-6 divide-y divide-white/10 border-y border-white/10">
          {content.entries.map((e) => (
            <li key={e.title} className="flex items-baseline justify-between gap-4 py-2.5">
              <div className="min-w-0">
                <div className="truncate text-white">{e.title}</div>
                <div className="text-xs text-white/45">{e.note}</div>
              </div>
              <span className="shrink-0 font-mono text-xs text-white/55">{e.meta}</span>
            </li>
          ))}
        </motion.ul>
      )}
    </motion.div>
  );
}

/**
 * Heading with a ↗ arrow after it that opens the section's own page.
 * The last word and the arrow are kept together so the arrow never wraps
 * onto a line of its own.
 */
function LinkedHeading({ text, link }) {
  const words = text.split(" ");
  const last = words.pop();
  return (
    <>
      {words.length > 0 && `${words.join(" ")} `}
      <span className="whitespace-nowrap">
        {last}
        <Link
          to={link.to}
          state={{ fromHome: true }}
          aria-label={link.label}
          className="group ml-[0.22em] inline-block rounded-md align-[-0.02em] text-white outline-none transition-colors hover:text-white/80 focus-visible:ring-2 focus-visible:ring-white/50"
        >
          <BlockArrow
            className="h-[0.66em] w-[0.66em] transition-transform duration-300 ease-out group-hover:-translate-y-[0.07em] group-hover:translate-x-[0.07em]"
          />
        </Link>
      </span>
    </>
  );
}

/**
 * ↗ as one solid shape with sharp corners (proportions from the user's
 * sketch): an L-shaped head and a shaft of the same thickness (18), the
 * tail ending in a square corner (flat bottom, flat left side) that mirrors
 * the head. Symmetric about the diagonal x + y = 100.
 */
function BlockArrow({ className }) {
  return (
    <svg viewBox="10 10 80 80" fill="currentColor" aria-hidden className={className}>
      <polygon points="14,12 88,12 88,86 70,86 70,42.73 24.73,88 12,88 12,75.27 57.27,30 14,30" />
    </svg>
  );
}
