import { useEffect, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import Mark from "./Mark.jsx";
import ProjectDetail from "./ProjectDetail.jsx";
import TitleText from "./TitleText.jsx";
import { fontStyle } from "./fonts.js";
import { clamp, detailPanelWidth } from "./math.js";

const ease = [0.22, 1, 0.36, 1];

/**
 * "Show All" view of a shelf page. Two layouts (the user's sketches):
 * - "cases" (Skills): every CD as a front-facing case with its title,
 *   description and tags beside it, two per row (one on phones).
 * - "cards" (Projects): no CD case; an image on top with title, tagline and
 *   tags below, four per row (two on tablets, one on phones).
 * Clicking an entry opens the same detail panel as on the shelf.
 * The shelf's own "section" CD (the page's title spine) is left out.
 */
export default function ShelfGrid({ items, layout = "cases" }) {
  const cardsLayout = layout === "cards";
  const reduceMotion = useReducedMotion();
  const cards = items.filter((it) => it.kind !== "section");
  const [openId, setOpenId] = useState(null);
  const opened = cards.find((it) => it.id === openId);
  // Smaller covers on phones so the text keeps most of the row.
  const [narrow, setNarrow] = useState(() => window.innerWidth < 640);
  useEffect(() => {
    const onResize = () => setNarrow(window.innerWidth < 640);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  // Cards rise in one after another; going back they just fade.
  const list = {
    hidden: {},
    show: {
      transition: {
        staggerChildren: reduceMotion ? 0 : 0.05,
        delayChildren: 0.1,
      },
    },
  };
  const rise = reduceMotion
    ? { hidden: { opacity: 0 }, show: { opacity: 1 } }
    : {
        hidden: { opacity: 0, y: 22 },
        show: { opacity: 1, y: 0, transition: { duration: 0.5, ease } },
      };

  return (
    <motion.div
      className="absolute inset-0 overflow-y-auto [scrollbar-color:rgba(255,255,255,.2)_transparent] [scrollbar-width:thin]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.3 } }}
      exit={{ opacity: 0, transition: { duration: 0.25 } }}
    >
      {/* Fade at the top so entries scrolling up pass softly under the Home /
          Shelf buttons. Negative margin: it overlays the list, takes no room. */}
      <div
        aria-hidden
        className="pointer-events-none sticky top-0 z-10 -mb-28 h-28 bg-gradient-to-b from-[#050505] from-40% to-transparent"
      />
      <motion.ul
        variants={list}
        initial="hidden"
        animate="show"
        aria-label="All CDs"
        className={
          cardsLayout
            ? "mx-auto grid max-w-6xl gap-x-6 gap-y-10 px-5 pb-24 pt-24 sm:grid-cols-2 md:px-10 md:pt-28 lg:grid-cols-3 lg:gap-x-8 lg:gap-y-12"
            : "mx-auto grid max-w-5xl gap-x-12 gap-y-10 px-5 pb-20 pt-24 md:grid-cols-2 md:px-8 md:pt-28"
        }
      >
        {cards.map((item) => (
          <motion.li key={item.id} variants={rise}>
            {cardsLayout ? (
              <ImageCard item={item} onOpen={() => setOpenId(item.id)} />
            ) : (
              <Card
                item={item}
                size={narrow ? 112 : 168}
                onOpen={() => setOpenId(item.id)}
              />
            )}
          </motion.li>
        ))}
      </motion.ul>

      <AnimatePresence>
        {opened && (
          <DetailModal
            key={opened.id}
            item={opened}
            onClose={() => setOpenId(null)}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}

/**
 * "cards" entry (Projects): image on top, then title, tagline and tags.
 * The image is the project's first photo (TEMP stock photos for now, see
 * shelf.js); without one, its case colors and logo stand in. On hover the
 * second photo fades in under a dark fade with "View project".
 */
// Images and the fade overhang the box by 1px so no hairline of the box's
// background shows at the rounded edge while they fade.
const fill = "absolute -inset-px h-[calc(100%+2px)] w-[calc(100%+2px)]";

function ImageCard({ item, onOpen }) {
  const [loaded, setLoaded] = useState(false);
  const [photo, peek] = item.photos ?? [];
  // tall screenshots: show their top, not the middle
  const focus = item.photoFocus === "top" ? "object-top" : "";
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group block w-full rounded-lg text-left outline-none focus-visible:ring-1 focus-visible:ring-white/40 focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505]"
    >
      {/* isolate + translateZ: the rounded clip applies to the fading layers
          too, instead of each being drawn on its own */}
      <div
        className="relative isolate aspect-video overflow-hidden rounded-lg ring-1 ring-white/10 [transform:translateZ(0)]"
        // Behind a photo the box stays dark: a light case colour (e.g. Cloud IR
        // Remote's white) would show as a bright hairline at the rounded edge.
        style={{ background: photo ? "#0a0a0a" : item.theme.paper }}
      >
        {photo ? (
          <>
            <img
              src={photo}
              alt=""
              loading="lazy"
              draggable={false}
              onLoad={() => setLoaded(true)}
              className={`${fill} object-cover ${focus} transition-opacity duration-500 ease-out`}
              style={{ opacity: loaded ? 1 : 0 }}
            />
            {peek && (
              <img
                src={peek}
                alt=""
                loading="lazy"
                draggable={false}
                className={`${fill} object-cover ${focus} opacity-0 transition-opacity duration-500 ease-out group-hover:opacity-100`}
              />
            )}
          </>
        ) : (
          <div
            className="absolute inset-0 grid place-items-center"
            style={{ color: item.theme.ink }}
          >
            <Mark
              type={item.mark}
              logo={item.logo}
              icon={item.icon}
              size={48}
            />
          </div>
        )}
        <div
          aria-hidden
          className={`pointer-events-none ${fill} flex items-end bg-gradient-to-t from-black/75 via-black/20 to-transparent p-4 opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
        >
          <span className="translate-y-2 font-mono text-[11px] uppercase tracking-[0.2em] text-white transition-transform duration-300 ease-out group-hover:translate-y-0">
            View project →
          </span>
        </div>
      </div>
      {/* title with the CD's spine colour as a small bar in front (fixed height, beside the first line), and the
          year small on the right */}
      <div className="mt-4 flex items-start justify-between gap-3">
        <h3 className="flex gap-2.5 text-lg font-bold leading-tight text-white">
          <span
            aria-hidden
            className="mt-[6px] h-3 w-1.5 shrink-0 self-start rounded-[1px] ring-1 ring-white/20"
            style={{ background: item.theme.bar ?? item.theme.paper }}
          />
          {item.title}
        </h3>
        {item.year && (
          <span className="shrink-0 pt-1.5 font-mono text-[11px] text-white/45">
            {item.year}
          </span>
        )}
      </div>
      {(item.tagline ?? item.description) && (
        <p className="mt-1.5 text-sm leading-relaxed text-white/60">
          {item.tagline ?? item.description}
        </p>
      )}
      {item.tags?.length > 0 && (
        <ul className="mt-3.5 flex flex-wrap gap-1.5">
          {item.tags.map((tag) => (
            <li
              key={tag}
              className="rounded-full px-2 py-0.5 font-mono text-[10px] text-white/65 ring-1 ring-white/12"
            >
              {tag}
            </li>
          ))}
        </ul>
      )}
    </button>
  );
}

/** "cases" entry (Skills): the case, front on, with its text beside it. */
function Card({ item, size, onOpen }) {
  return (
    <button
      type="button"
      onClick={onOpen}
      className="group flex w-full items-start gap-5 rounded-lg p-2 text-left outline-none transition-colors hover:bg-white/[0.03] focus-visible:ring-1 focus-visible:ring-white/40"
    >
      <div className="shrink-0 transition-transform duration-300 ease-out group-hover:-translate-y-1">
        <Cover item={item} size={size} />
      </div>
      <div className="min-w-0 pt-1">
        <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.2em] text-white/45">
          {item.meta ?? `${item.kind} · ${item.year}`}
        </div>
        <h3 className="text-xl font-bold leading-tight text-white">
          {item.title}
        </h3>
        {item.description && (
          <p className="mt-1.5 text-sm leading-relaxed text-white/60">
            {item.description}
          </p>
        )}
        {item.tags?.length > 0 && (
          <ul className="mt-2.5 flex flex-wrap gap-1.5">
            {item.tags.map((tag) => (
              <li
                key={tag}
                className="rounded-full px-2 py-0.5 font-mono text-[10px] text-white/65 ring-1 ring-white/12"
              >
                {tag}
              </li>
            ))}
          </ul>
        )}
      </div>
    </button>
  );
}

/**
 * The case seen from the front: the printed insert (same art as the cover
 * face on the shelf, see CDCase) behind clear plastic, with the hinge edge
 * on the left.
 */
function Cover({ item, size }) {
  const { theme } = item;
  const font = fontStyle(theme.font);
  const hinge = Math.round(size * 0.07);

  return (
    <div
      className="case-plastic relative overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,.5)]"
      style={{ width: size, height: size, borderRadius: 4 }}
    >
      <div
        className="absolute overflow-hidden"
        style={{
          top: size * 0.035,
          bottom: size * 0.035,
          left: hinge,
          right: size * 0.035,
          background: theme.paper,
          color: theme.ink,
          borderRadius: 2,
        }}
      >
        <div className="paper-grain absolute inset-0" />
        <div className="relative flex h-full flex-col justify-between p-[8%]">
          <div
            style={{
              fontSize:
                size *
                (item.title.length > 20 ? 0.095 : 0.13) *
                (theme.titleScale ?? 1),
              lineHeight: 0.95,
              ...font.css,
            }}
          >
            <TitleText
              text={item.title}
              accent={theme.accent}
              parts={item.titleParts}
            />
          </div>
          <div className="flex items-end justify-between">
            <Mark
              type={item.mark}
              logo={item.logo}
              icon={item.icon}
              size={size * 0.15}
            />
            <span
              style={{
                fontFamily: "'JetBrains Mono', monospace",
                fontSize: size * 0.06,
                opacity: 0.8,
              }}
            >
              {item.year}
            </span>
          </div>
        </div>
      </div>
      {/* hinge strip + plastic gloss */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 border-r border-white/15 bg-black/25"
        style={{ width: hinge }}
      />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(125deg, rgba(255,255,255,.22) 0%, rgba(255,255,255,0) 38%, rgba(255,255,255,0) 75%, rgba(255,255,255,.08) 100%)",
        }}
      />
    </div>
  );
}

/** The shelf's detail panel, shown over the grid. Esc or a click outside closes it. */
function DetailModal({ item, onClose }) {
  const [size, setSize] = useState(() => ({
    vw: window.innerWidth,
    vh: window.innerHeight,
  }));
  useEffect(() => {
    const onResize = () =>
      setSize({ vw: window.innerWidth, vh: window.innerHeight });
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKey);
    };
  }, [onClose]);

  // Same panel size as on the shelf (CDSlider: panelW, case height H).
  const width = detailPanelWidth(size.vw);
  const height = Math.round(clamp(size.vh * 0.62, 300, 600));

  return (
    <motion.div
      // No backdrop blur: a full-screen blur, faded in, was very slow on iOS
      // and barely showed through 85% black.
      className="fixed inset-0 z-[5000] bg-black/85"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1, transition: { duration: 0.25 } }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      onPointerDown={onClose}
    >
      <ProjectDetail
        item={item}
        width={width}
        height={height}
        onClose={onClose}
      />
    </motion.div>
  );
}
