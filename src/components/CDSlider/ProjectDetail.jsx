import { useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { fontStyle } from "./fonts.js";
import LinkButtons from "./LinkButtons.jsx";
import TitleText from "./TitleText.jsx";

const ease = [0.22, 1, 0.36, 1];

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } },
};
const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

function Photo({ src, alt, paper }) {
  const [loaded, setLoaded] = useState(false);
  return (
    <motion.div
      variants={rise}
      className="relative min-h-0 overflow-hidden rounded-md ring-1 ring-white/10"
      style={{ background: paper }}
    >
      <img
        src={src}
        alt={alt}
        loading="lazy"
        draggable={false}
        onLoad={() => setLoaded(true)}
        className="absolute inset-0 h-full w-full object-cover transition-[opacity,transform] duration-700 ease-out hover:scale-[1.03]"
        style={{ opacity: loaded ? 1 : 0 }}
      />
    </motion.div>
  );
}

/**
 * Detail view shown in the gap when a CD is opened:
 * title, description, tags and a 2×2 photo grid.
 */
const RAIL = 36 + 16; // × / link buttons column + gap

export default function ProjectDetail({ item, width, height, onClose }) {
  const font = fontStyle(item.theme.font);
  const photos = (item.photos ?? []).slice(0, 4);

  // The × + link buttons float over the top-right corner. The text block
  // beside them is kept at least as tall, so the photos (full width) always
  // start below the last button.
  const nLinks = item.links?.length ?? 0;
  const railH = 36 + (nLinks ? 12 + nLinks * 36 + (nLinks - 1) * 8 : 0);

  // Big title, shrunk so long ones fit on two lines.
  const contentW = width - RAIL;
  const titleSize = Math.min(
    56,
    width * 0.1,
    (contentW * 2 * 0.9) / (font.em * item.title.length),
  );

  return (
    <motion.section
      role="dialog"
      aria-modal="false"
      aria-labelledby={`detail-${item.id}`}
      onPointerDown={(e) => e.stopPropagation()}
      className="absolute left-1/2 top-1/2 text-left"
      style={{ width, height, marginLeft: -width / 2, marginTop: -height / 2, zIndex: 2000 }}
      initial={{ opacity: 0, scale: 0.97 }}
      animate={{ opacity: 1, scale: 1, transition: { duration: 0.45, ease, delay: 0.08 } }}
      exit={{ opacity: 0, scale: 0.98, transition: { duration: 0.2, ease } }}
    >
      <motion.div
        variants={list}
        initial="hidden"
        animate="show"
        className="flex h-full flex-col"
      >
        <div className="shrink-0" style={{ paddingRight: RAIL, minHeight: railH }}>
          <motion.header variants={rise} className="min-w-0">
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white/50">
              <span
                aria-hidden
                className="inline-block h-3 w-1.5 rounded-[1px] ring-1 ring-white/20"
                style={{ background: item.theme.paper }}
              />
              {item.kind} · {item.year}
            </div>
            <h2
              id={`detail-${item.id}`}
              className="line-clamp-2 text-balance text-white"
              style={{ ...font.css, fontSize: titleSize, lineHeight: 1.12, paddingBottom: "0.06em" }}
            >
              <TitleText text={item.title} accent={item.theme.accent} parts={item.titleParts} />
            </h2>
          </motion.header>
  
          {item.description && (
            <motion.p
              variants={rise}
              className="mt-3 max-w-[60ch] text-sm leading-relaxed text-white/65"
            >
              {item.description}
            </motion.p>
          )}
  
          {item.tags?.length > 0 && (
            <motion.ul variants={rise} className="mt-3 flex flex-wrap gap-1.5">
              {item.tags.map((tag) => (
                <li
                  key={tag}
                  className="rounded-full px-2.5 py-1 font-mono text-[11px] text-white/70 ring-1 ring-white/12"
                >
                  {tag}
                </li>
              ))}
            </motion.ul>
          )}
        </div>

        {photos.length > 0 && (
          <motion.div
            variants={list}
            className="mt-5 grid min-h-0 flex-1 grid-cols-2 grid-rows-2 gap-2.5"
          >
            {photos.map((src, i) => (
              <Photo
                key={src}
                src={src}
                alt={`${item.title} screenshot ${i + 1}`}
                paper={item.theme.paper}
              />
            ))}
          </motion.div>
        )}
      </motion.div>

      {/* × and the project's links, popping out underneath it */}
      <div className="absolute right-0 top-0 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label="Close"
          className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-black/40 text-white/60 ring-1 ring-white/15 backdrop-blur-sm transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          <X size={16} />
        </button>
        <LinkButtons links={item.links} />
      </div>
    </motion.section>
  );
}
