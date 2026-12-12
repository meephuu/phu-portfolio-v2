import { motion } from "framer-motion";
import { Play, X } from "lucide-react";
import { fontStyle } from "./fonts.js";
import LinkButtons from "./LinkButtons.jsx";
import TitleText from "./TitleText.jsx";
import PhotoSlideshow from "./PhotoSlideshow.jsx";

const ease = [0.22, 1, 0.36, 1];

const list = {
  hidden: {},
  show: { transition: { staggerChildren: 0.05, delayChildren: 0.12 } },
};
const rise = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
};

/**
 * Detail view shown in the gap when a CD is opened:
 * title, description, tags and a photo slideshow or row (projects), or a list of
 * tools (skill CDs) / courses (the coursework CD) in place of tags + photos.
 * An entry with videos gets a scrolling body instead: the description, then
 * the slideshow beside the videos.
 */
const RAIL = 36 + 16; // × / link buttons column + gap

export default function ProjectDetail({ item, width, height, offsetX = 0, onClose }) {
  const font = fontStyle(item.theme.font);
  const photos = item.photos ?? [];
  const hasList = Boolean(item.tools || item.courses);
  const hasVideos = item.videos?.length > 0;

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
      className="absolute left-1/2 top-1/2 text-left [--title-max:56px] compact:[--title-max:34px]"
      style={{ width, height, marginLeft: -width / 2 + offsetX, marginTop: -height / 2, zIndex: 2000 }}
      // No scale here: framer-motion runs `scale` in JS, and Safari redraws a
      // layer whose scale changes on every frame (the whole panel, photos and
      // all), which made opening a case stutter on iPhone / iPad.
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0, transition: { duration: 0.45, ease, delay: 0.08 } }}
      exit={{ opacity: 0, y: 6, transition: { duration: 0.2, ease } }}
    >
      <motion.div
        variants={list}
        initial="hidden"
        animate="show"
        className="flex h-full flex-col"
      >
        <div className="shrink-0" style={{ paddingRight: RAIL, minHeight: railH }}>
          <motion.header variants={rise} className="min-w-0">
            <div className="mb-2 flex items-center gap-2 font-mono text-[11px] uppercase compact:mb-1 compact:text-[10px] tracking-[0.2em] text-white/50">
              <span
                aria-hidden
                className="inline-block h-3 w-1.5 rounded-[1px] ring-1 ring-white/20"
                style={{ background: item.theme.bar ?? item.theme.paper }}
              />
              {item.meta ?? `${item.kind} · ${item.year}`}
            </div>
            <h2
              id={`detail-${item.id}`}
              // No line-clamp on a title made of parts: Safari's clamp (an old
              // -webkit-box layout) cuts text inside the parts' inline-flex box
              // ("IN T…"), and the parts already wrap onto whole lines.
              className={`${item.titleParts ? "" : "line-clamp-2 "}text-balance text-white`}
              // compact: capped by --title-max (set on the panel)
              style={{
                ...font.css,
                fontSize: `min(${titleSize}px, var(--title-max))`,
                lineHeight: 1.12,
                paddingBottom: "0.06em",
              }}
            >
              <TitleText text={item.title} accent={item.theme.accent} parts={item.titleParts} wrap />
            </h2>
          </motion.header>
  
          {item.description && (
            <motion.p
              variants={rise}
              className="mt-3 max-w-[60ch] text-sm leading-relaxed text-white/65 compact:mt-2 compact:text-xs"
            >
              {/* phones show `shortDescription` instead, when an entry has one */}
              <span className={item.shortDescription ? "max-md:hidden" : undefined}>
                {item.description}
              </span>
              {item.shortDescription && (
                <span className="hidden max-md:inline">{item.shortDescription}</span>
              )}
            </motion.p>
          )}
  
          {!hasList && <Tags tags={item.tags} />}
        </div>

        {item.tools && <ToolList tools={item.tools} />}
        {item.courses && <CourseList groups={item.courses} />}

        {hasVideos && <MediaBody item={item} photos={photos} />}

        {photos.length > 0 &&
          !hasVideos &&
          (item.photoLayout === "row" ? (
            <PhotoRow photos={photos} title={item.title} />
          ) : (
            <PhotoSlideshow
              photos={photos}
              title={item.title}
              paper={item.theme.paper}
              variants={rise}
            />
          ))}
      </motion.div>

      {/* × and the project's links, popping out underneath it */}
      <div className="absolute right-0 top-0 flex flex-col items-center gap-3">
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label="Close"
          className="relative z-10 grid size-9 shrink-0 place-items-center rounded-full bg-black/55 text-white/60 ring-1 ring-white/15 transition-colors hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          <X size={16} />
        </button>
        <LinkButtons links={item.links} />
      </div>
    </motion.section>
  );
}

/**
 * All photos at once, side by side across the full width (photoLayout:
 * "row"), for a few tall screenshots that read better together than one at a
 * time. When the panel is too short for their full height, their bottoms are
 * cut off, never their sides.
 */
function PhotoRow({ photos, title }) {
  return (
    <motion.div
      variants={rise}
      className="mt-5 grid min-h-0 flex-1 gap-3 compact:mt-3"
      style={{
        gridTemplateColumns: `repeat(${photos.length}, minmax(0, 1fr))`,
        gridTemplateRows: "minmax(0, 1fr)",
      }}
    >
      {photos.map((src, i) => (
        <img
          key={src}
          src={src}
          alt={`${title} screenshot ${i + 1} of ${photos.length}`}
          draggable={false}
          className="h-auto max-h-full w-full self-start rounded-md object-cover object-top ring-1 ring-white/10"
        />
      ))}
    </motion.div>
  );
}

/**
 * The photos beside the videos (thumbnail, title, length and date,
 * stacked); scrolls when it doesn't fit. (The description and tags sit
 * under the title, as for every entry.)
 */
function MediaBody({ item, photos }) {
  return (
    <motion.div variants={list} className={`mt-5 min-h-0 flex-1 pr-1 compact:mt-3 ${scroll}`}>
      {/* The slideshow has no height of its own beside the videos: it stretches
          to the video column's height, so both sides line up. */}
      <div className="grid gap-x-5 gap-y-4 sm:grid-cols-[1.1fr_1fr]">
        {photos.length > 0 && (
          <PhotoSlideshow
            photos={photos}
            title={item.title}
            paper={item.theme.paper}
            variants={rise}
            className="aspect-[16/10] sm:aspect-auto sm:h-full"
            fit={item.photoFit}
          />
        )}

        <motion.ul variants={list} className="grid content-between gap-4" aria-label="Videos">
          {item.videos.map((v) => (
            <motion.li key={v.href} variants={rise}>
              <VideoCard video={v} />
            </motion.li>
          ))}
        </motion.ul>
      </div>
    </motion.div>
  );
}

/** The tag pills. */
function Tags({ tags }) {
  if (!tags?.length) return null;
  return (
    <motion.ul variants={rise} className="mt-3 flex flex-wrap gap-1.5 compact:mt-2 compact:gap-1">
      {tags.map((tag) => (
        <li
          key={tag}
          className="rounded-full px-2.5 py-1 font-mono text-[11px] text-white/70 ring-1 ring-white/12 compact:px-2 compact:py-0.5 compact:text-[10px]"
        >
          {tag}
        </li>
      ))}
    </motion.ul>
  );
}

/** A video link: thumbnail beside its title, length and date. */
function VideoCard({ video: v }) {
  return (
    <a
      href={v.href}
      target="_blank"
      rel="noreferrer"
      className="group flex items-start gap-3 rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
    >
      <span className="relative w-[48%] shrink-0 overflow-hidden rounded-md ring-1 ring-white/10">
        <img
          src={v.thumb}
          alt=""
          draggable={false}
          className="aspect-video w-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        <span className="absolute inset-0 grid place-items-center bg-black/0 transition-colors duration-200 group-hover:bg-black/35">
          <Play
            size={22}
            className="fill-white text-white opacity-0 drop-shadow transition-opacity duration-200 group-hover:opacity-100"
          />
        </span>
      </span>
      <span className="min-w-0">
        <span className="line-clamp-3 text-sm leading-snug text-white compact:text-xs group-hover:underline group-hover:decoration-white/40 group-hover:underline-offset-2">
          {v.title}
        </span>
        <span className="mt-1.5 block font-mono text-[11px] text-white/45 compact:text-[10px]">
          {v.duration} · {v.date}
        </span>
      </span>
    </a>
  );
}

const rowLabel = "font-mono text-[11px] uppercase tracking-[0.2em] text-white/45";
// Thin dark scrollbar for the lists (they only scroll on short screens).
const scroll = "overflow-y-auto [scrollbar-color:rgba(255,255,255,.2)_transparent] [scrollbar-width:thin]";

/** A skill CD's tools: name + one-line note per row. */
function ToolList({ tools }) {
  return (
    <motion.ul
      variants={list}
      className={`mt-5 min-h-0 flex-1 border-t border-white/10 ${scroll}`}
    >
      {tools.map((t) => (
        <motion.li
          key={t.name}
          variants={rise}
          className="grid items-baseline gap-x-4 gap-y-0.5 border-b border-white/10 py-2.5 sm:grid-cols-[minmax(7rem,10rem)_1fr]"
        >
          <span className="text-sm text-white compact:text-xs">{t.name}</span>
          <span className="text-sm leading-snug text-white/60 compact:text-xs">{t.note}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
}

/**
 * The coursework CD: courses grouped (Software, Systems, …) in a two-column
 * grid, one row per course with its code on the right.
 */
function CourseList({ groups }) {
  return (
    <motion.div
      variants={list}
      className={`mt-5 grid min-h-0 flex-1 content-start gap-x-8 gap-y-4 sm:grid-cols-2 ${scroll}`}
    >
      {groups.map((g) => (
        <motion.section key={g.group} variants={rise}>
          <h3 className={`mb-1 ${rowLabel}`}>{g.group}</h3>
          <ul className="border-t border-white/10">
            {g.items.map((c) => (
              <li
                key={c.code}
                className="flex items-baseline justify-between gap-3 border-b border-white/10 py-1.5"
              >
                <span className="text-sm leading-snug text-white compact:text-xs">{c.name}</span>
                <span className="shrink-0 text-right font-mono text-[11px] text-white/45">{c.code}</span>
              </li>
            ))}
          </ul>
        </motion.section>
      ))}
    </motion.div>
  );
}
