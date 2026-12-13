import { motion, useReducedMotion } from "framer-motion";
import { ARRIVE_DELAY } from "./pose.js";
import { Link } from "react-router-dom";
import { fontStyle } from "../CDSlider/fonts.js";
import { shelf } from "../../data/shelf.js";
import { LINK_TYPES, FALLBACK } from "../CDSlider/linkTypes.jsx";
import BlockArrow from "../CDSlider/BlockArrow.jsx";

const ease = [0.22, 1, 0.36, 1];

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// The first `n` projects / experiences on the shelf, as list entries. Each
// links to the shelf page, which then opens that project (state.open, see
// Portfolio.jsx).
const shelfEntries = (n) =>
  shelf
    .filter((it) => it.kind !== "section")
    .slice(0, n)
    .map((it) => ({
      title: it.title,
      meta: it.year,
      note: it.tagline ?? capitalize(it.kind),
      to: "/projects",
      state: { fromHome: true, open: it.id },
    }));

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
  const entries = content.shelfPreview ? shelfEntries(content.shelfPreview) : content.entries;
  const font = fontStyle(cover.font);
  const custom = { dir, vertical };
  // Mono covers use tiny tracked-out caps; too wide for a big heading.
  const headingFont = cover.font === "mono" ? fontStyle("grotesk").css : font.css;
  // Six Caps is so narrow that it looks small at the usual heading size.
  const headingSize = cover.font === "sixcaps" ? "clamp(3rem, 7vw, 5.5rem)" : "clamp(2.5rem, 6vw, 4.75rem)";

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
        style={{ ...headingFont, fontSize: headingSize, lineHeight: 0.95 }}
      >
        {item.link ? <LinkedHeading text={content.heading} link={item.link} /> : content.heading}
      </motion.h2>

      {content.tagline && (
        <motion.p variants={rise} custom={custom} className="mt-3 text-base text-white/80">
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

      {entries?.length > 0 && content.entriesLabel && (
        <motion.div variants={rise} custom={custom} className={`mt-6 -mb-4 ${label}`}>
          {content.entriesLabel}
        </motion.div>
      )}

      {entries?.length > 0 && (
        <motion.ul variants={rise} custom={custom} className="mt-6 divide-y divide-white/10 border-y border-white/10">
          {entries.map((e) => {
            const row = (
              <>
                <div className="min-w-0">
                  <div className="truncate text-white">{e.title}</div>
                  <div className="text-xs text-white/45">{e.note}</div>
                </div>
                <span className="shrink-0 font-mono text-xs text-white/55">{e.meta}</span>
              </>
            );
            return (
              <li key={e.title}>
                {e.to ? (
                  <Link
                    to={e.to}
                    state={e.state}
                    className="-mx-2 flex items-baseline justify-between gap-4 rounded-md px-2 py-2.5 outline-none transition-colors hover:bg-white/[0.05] focus-visible:bg-white/[0.07] focus-visible:ring-1 focus-visible:ring-white/40"
                  >
                    {row}
                  </Link>
                ) : (
                  <div className="flex items-baseline justify-between gap-4 py-2.5">{row}</div>
                )}
              </li>
            );
          })}
        </motion.ul>
      )}

      {content.contacts?.length > 0 && (
        <motion.ul variants={rise} custom={custom} aria-label="Contact" className="mt-6 flex flex-wrap gap-2">
          {content.contacts.map((c) => {
            const { bg, fg, Icon } = LINK_TYPES[c.type] ?? FALLBACK;
            const external = !c.href.startsWith("mailto:");
            return (
              <li key={c.href}>
                <a
                  href={c.href}
                  {...(external && { target: "_blank", rel: "noopener noreferrer" })}
                  className="group flex items-center gap-2 rounded-full py-1 pl-1 pr-3 text-sm text-white/80 ring-1 ring-white/15 outline-none transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:ring-white/50"
                >
                  <span className="grid size-6 place-items-center rounded-full" style={{ background: bg, color: fg }}>
                    <Icon size={13} />
                  </span>
                  {c.label}
                </a>
              </li>
            );
          })}
        </motion.ul>
      )}
    </motion.div>
  );
}

/**
 * Heading with a ↗ arrow after it that opens the section's own page. The
 * whole heading is the link: hovering the text or the arrow dims it and
 * moves the arrow out. Only the arrow nudges on arrival.
 * The last word and the arrow are kept together so the arrow never wraps
 * onto a line of its own.
 */
function LinkedHeading({ text, link }) {
  const reduceMotion = useReducedMotion();
  const words = text.split(" ");
  const last = words.pop();
  // Mounts each time the section is arrived at (keyed by section), so the
  // nudge plays then, once the slide settles: out along ↗ twice, to show
  // the section opens a page.
  const nudge = reduceMotion
    ? undefined
    : {
        x: ["0em", "0.14em", "0em", "0.06em", "0em"],
        y: ["0em", "-0.14em", "0em", "-0.06em", "0em"],
      };
  return (
    <Link
      to={link.to}
      state={{ fromHome: true }}
      aria-label={link.label}
      className="group rounded-md text-white outline-none transition-colors hover:text-white/80 focus-visible:ring-2 focus-visible:ring-white/50"
    >
      {words.length > 0 && `${words.join(" ")} `}
      <span className="whitespace-nowrap">
        {last}
        <motion.span
          className="ml-[0.22em] inline-block align-[-0.02em]"
          animate={nudge}
          transition={{ delay: ARRIVE_DELAY, duration: 0.9, times: [0, 0.28, 0.55, 0.77, 1], ease: "easeInOut" }}
        >
          <BlockArrow
            className="h-[0.66em] w-[0.66em] transition-transform duration-300 ease-out group-hover:-translate-y-[0.07em] group-hover:translate-x-[0.07em]"
          />
        </motion.span>
      </span>
    </Link>
  );
}
