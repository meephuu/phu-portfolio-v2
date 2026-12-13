import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import Home from "./Home.jsx";
import Shelf from "./Shelf.jsx";
import FlyingCD from "../components/PageTransition/FlyingCD.jsx";
import {
  DEFAULT_STYLE,
  STYLES,
  fadesOf,
  fly,
  panFor,
  place,
  runGap,
  useFlightValues,
} from "../components/PageTransition/flight.js";
import { sections } from "../data/sections.js";
import { shelf } from "../data/shelf.js";
import { skillShelf } from "../data/skills.js";

// The shelf pages. Each is reached from one home section, whose CD goes into
// that page's shelf (same id on both sides: `linkId`).
const PAGES = {
  shelf: { path: "/projects", linkId: "work", items: shelf, showAll: "cards" },
  // The skills shelf has ends instead of looping (the user's choice).
  skills: { path: "/skills", linkId: "skills", items: skillShelf, loop: false, showAll: "cases" },
};
for (const page of Object.values(PAGES)) {
  page.linkIndex = sections.findIndex((s) => s.id === page.linkId);
}
const pageOfLink = (id) => Object.keys(PAGES).find((k) => PAGES[k].linkId === id) ?? null;

// "Drawn but invisible". The browser skips drawing a layer at opacity 0, so
// the first frame it became visible had to draw every case face at once: a
// visible hitch in the middle of the flight. At 0.001 the page is drawn, but
// still rounds to fully transparent on screen.
const PRE = 0.001;
// How long the home slider has to rest on Projects before the shelf is built
// in the background, and how long after landing the old page is removed.
// Both happen while nothing is moving, so their cost doesn't show.
const PREWARM_DELAY = 600;
const TIDY_DELAY = 400;

// "home" or a key of PAGES
const viewOf = (pathname) =>
  Object.keys(PAGES).find((k) => pathname.startsWith(PAGES[k].path)) ?? "home";
// Wait for React to commit and the browser to lay out.
const nextFrames = () =>
  new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));

/**
 * Home ("/") and the shelf pages ("/projects", "/skills") with the CD transition
 * between them. Below, "the shelf" is whichever shelf page is involved and
 * "Projects" its linked home section.
 *
 * Home → shelf: the home page fades out while the Projects CD lifts off,
 * arcs right and turns to show its spine, lining up in front of the open
 * slot. After a short wind-up it's pushed straight into the slot; the
 * neighbours are nudged apart as it goes in and snap back with a bounce.
 * Shelf → home: the shelf rewinds to the Projects spine and the same flight
 * plays backwards (push to release, pops out, flies home).
 *
 * Driven by the URL, so the arrow link, the back button and the browser's
 * Back/Forward all animate. The other page is only mounted around a
 * transition: the shelf is built (drawn invisibly) once the home slider rests
 * on Projects, and the page you left is removed shortly after landing. If the CD isn't where the flight needs it (e.g. Forward while another
 * home section is centered) or reduced motion is on, the pages cross-fade.
 */
export default function Portfolio() {
  const location = useLocation();
  const navigate = useNavigate();
  const view = viewOf(location.pathname);
  const reduceMotion = useReducedMotion();

  // home: home page mounted; page: key of the mounted shelf page (or null)
  const [layers, setLayers] = useState({
    home: view === "home",
    page: view === "home" ? null : view,
  });
  const [homeIndex, setHomeIndex] = useState(0);
  const [homeActive, setHomeActive] = useState(0); // section centered on home
  const [hiddenId, setHiddenId] = useState(null); // home case hidden while the flyer stands in
  const [ghostId, setGhostId] = useState(null); // shelf spine hidden while the flyer stands in
  const [flight, setFlight] = useState(null);
  const [busy, setBusy] = useState(false);
  const [chrome, setChrome] = useState(view !== "home");

  const homeOpacity = useMotionValue(1);
  const shelfOpacity = useMotionValue(1);
  const mv = useFlightValues();
  // Camera pan ("pull" style): the pages are offset by pan × (panX, panY),
  // home moving away and the shelf moving in. panX/Y are 0 except during a
  // pull, so at rest both pages sit in place whatever `pan` is.
  const panX = useMotionValue(0);
  const panY = useMotionValue(0);
  const homeX = useTransform([mv.pan, panX], ([p, d]) => -p * d);
  const homeY = useTransform([mv.pan, panY], ([p, d]) => -p * d);
  const shelfX = useTransform([mv.pan, panX], ([p, d]) => (1 - p) * d);
  const shelfY = useTransform([mv.pan, panY], ([p, d]) => (1 - p) * d);
  // Measure both pages first (camera at rest), then start the pan. Both
  // layers keep will-change: transform, so going from no offset to an offset
  // and back doesn't make the browser redraw a whole page mid-flight.
  const startPan = (f, st) => {
    f.pan = panFor(st);
    panX.set(f.pan.x);
    panY.set(f.pan.y);
  };
  const stopPan = () => {
    panX.set(0);
    panY.set(0);
  };
  const homeRef = useRef(null);
  const shelfRef = useRef(null);

  const reduceRef = useRef(reduceMotion);
  // Project to open once the shelf is reached (a home-page project row puts
  // its id in the link state, see SectionContent.jsx).
  const openIdRef = useRef(null);
  useEffect(() => {
    reduceRef.current = reduceMotion;
  }, [reduceMotion]);

  // ── home → shelf ─────────────────────────────────────────
  const toShelf = async (key) => {
    const { linkId, linkIndex, items } = PAGES[key];
    // Scrolled so far down (phones: the page scrolls below the slider) that
    // much of the case is out of sight, the CD would take off from off screen
    // and seem to pop up in the air. Then glide back to the top first, so the
    // flight starts from the case in view. While at least 75% of it shows,
    // the page stays where it is.
    const seen = homeRef.current?.getCase(linkId);
    const shown = seen
      ? (Math.min(seen.cy + seen.H / 2, window.innerHeight) - Math.max(seen.cy - seen.H / 2, 0)) /
        seen.H
      : 1;
    // The glide and the flight overlap, so it reads as one motion: the page
    // is set up for the flight while it glides, and the CD takes off from
    // where the case is while the glide is still finishing (its slow tail
    // would read as a stop); the page settles underneath as it fades out.
    const scrolled = shown < 0.75 ? window.scrollY : 0;
    const gliding = scrolled > 0 && !reduceRef.current;
    let glideNearlyDone = null;
    if (gliding) {
      glideNearlyDone = new Promise((resolve) => {
        animate(scrolled, 0, {
          duration: Math.min(0.5, 0.25 + scrolled / 2000),
          ease: [0.45, 0, 0.25, 1],
          onUpdate: (v) => {
            window.scrollTo(0, v);
            if (v <= Math.max(8, scrolled * 0.2)) resolve();
          },
          onComplete: resolve,
        });
      });
    } else if (scrolled > 0) {
      window.scrollTo(0, 0);
    }
    shelfOpacity.set(PRE); // usually built already (see prewarm below)
    setChrome(false);
    setGhostId(linkId);
    setLayers({ home: true, page: key });
    await Promise.all([nextFrames(), glideNearlyDone]);
    const from = homeRef.current?.getCase(linkId);

    const shelfApi = shelfRef.current;
    shelfApi.jumpTo(linkId);
    const to = shelfApi.getSlot();

    if (!from || reduceRef.current) {
      setGhostId(null);
      await Promise.all([
        animate(homeOpacity, 0, { duration: 0.3 }),
        animate(shelfOpacity, 1, { duration: 0.4, delay: 0.15 }),
      ]);
    } else {
      const f = {
        home: from,
        shelf: to,
        cover: sections[linkIndex],
        spine: items.find((s) => s.id === linkId),
        total: sections.length,
      };
      const st = DEFAULT_STYLE;
      const fades = fadesOf(st);
      startPan(f, st);
      place(mv, f, "in", st);
      setFlight(f);
      setHiddenId(linkId);

      animate(homeOpacity, 0, { duration: fades.homeOut[0], delay: fades.homeOut[1], ease: "easeOut" });
      animate(shelfOpacity, 1, { duration: fades.shelfIn[0], delay: fades.shelfIn[1], ease: "easeOut" });
      runGap(shelfApi.gap, "in", st);
      await fly(mv, f, "in", st);
      stopPan();
    }

    // Swap the flyer for the real spine in the same commit, so nothing blinks.
    // The (now invisible) home page is removed a moment later (see tidy).
    setFlight(null);
    setGhostId(null);
    setHiddenId(null);
    setChrome(true);
    shelfApi.focus();

    // Came from a project row on the home page → slide to it and open it.
    const openId = openIdRef.current;
    openIdRef.current = null;
    if (openId) await shelfApi.openId(openId);
  };

  // ── shelf → home ─────────────────────────────────────────
  const toHome = async (key) => {
    const { linkId, linkIndex, items } = PAGES[key];
    const shelfApi = shelfRef.current;
    setChrome(false);
    // Build and draw the home page (invisibly) while the shelf rewinds to the
    // Projects spine, so the flight doesn't have to wait for it.
    homeOpacity.set(PRE);
    setHomeIndex(linkIndex);
    setHiddenId(linkId);
    setLayers({ home: true, page: key });
    if (shelfApi && !reduceRef.current) await shelfApi.focusId(linkId);
    await nextFrames();

    // Home always comes back scrolled to the top (on phones the page scrolls
    // below the slider), so the CD lands on the slider where it's measured.
    // Unseen: home is still invisible and the shelf is fixed to the screen.
    window.scrollTo(0, 0);
    const from = shelfApi?.getSlot();
    const to = homeRef.current?.getCase(linkId);

    if (!from || !to || reduceRef.current) {
      setHiddenId(null);
      await Promise.all([
        animate(shelfOpacity, PRE, { duration: 0.3 }),
        animate(homeOpacity, 1, { duration: 0.4, delay: 0.15 }),
      ]);
    } else {
      const f = {
        home: to,
        shelf: from,
        cover: sections[linkIndex],
        spine: items.find((s) => s.id === linkId),
        total: sections.length,
      };
      const st = DEFAULT_STYLE;
      const fades = fadesOf(st);
      startPan(f, st);
      place(mv, f, "out", st);
      setFlight(f);
      setGhostId(linkId);

      runGap(shelfApi.gap, "out", st);
      // Fade to PRE, not 0: at 0 the browser throws the shelf's drawing away
      // and has to redraw all of it when it's next shown.
      animate(shelfOpacity, PRE, { duration: fades.shelfOut[0], delay: fades.shelfOut[1], ease: "easeIn" });
      animate(homeOpacity, 1, { duration: fades.homeIn[0], delay: fades.homeIn[1], ease: "easeOut" });
      // Show the real home case just before landing, while the flyer (a touch
      // bigger, on top) still covers it and is barely moving. The browser has
      // to draw the case the first time it's shown; done on the landing frame
      // itself, that was a visible hitch.
      setTimeout(() => setHiddenId(null), STYLES[st].duration * (STYLES[st].reveal ?? 0.94) * 1000);
      await fly(mv, f, "out", st);
      stopPan();
    }

    // The shelf stays built (invisibly) while Projects is centered, ready
    // for the next trip; the prewarm effect removes it otherwise.
    setFlight(null);
    setGhostId(null);
    setHiddenId(null);
  };

  // ── Follow the URL ───────────────────────────────────────
  // One transition at a time; if the URL changed again meanwhile (e.g. Back
  // pressed mid-flight), the next one runs as soon as this one lands.
  const settled = useRef(view);
  const wanted = useRef(view);
  const running = useRef(false);
  const runRef = useRef(null);
  useEffect(() => {
    runRef.current = async () => {
      if (running.current) return;
      running.current = true;
      setBusy(true);
      while (settled.current !== wanted.current) {
        const from = settled.current;
        const next = wanted.current;
        // One shelf page to another (browser Back/Forward): go via home.
        if (from !== "home") {
          await toHome(from);
          settled.current = "home";
        } else {
          await toShelf(next);
          settled.current = next;
        }
      }
      running.current = false;
      setBusy(false);
      // Remove the page we left once things are still.
      setTimeout(() => {
        if (!running.current && settled.current !== "home") {
          setLayers((l) => (l.home ? { ...l, home: false } : l));
        }
      }, TIDY_DELAY);
    };
  });
  useEffect(() => {
    openIdRef.current = view !== "home" ? (location.state?.open ?? null) : null;
  }, [view, location.state]);
  useEffect(() => {
    wanted.current = view;
    if (settled.current !== view) runRef.current();
  }, [view]);

  // ── Prewarm the shelf ────────────────────────────────────
  // Once the home slider rests on a section with a shelf page (Projects,
  // Skills), build that page and draw it invisibly, so clicking the arrow /
  // case starts flying straight away instead of stalling while ~20 cases are
  // created and painted. When the user moves to another section it's removed
  // again.
  const prewarm =
    view === "home" && !reduceMotion ? pageOfLink(sections[homeActive]?.id) : null;
  useEffect(() => {
    if (busy || view !== "home") return;
    const id = setTimeout(() => {
      if (running.current) return;
      if (prewarm) shelfOpacity.set(PRE);
      setLayers((l) => (l.page === prewarm ? l : { ...l, page: prewarm }));
    }, PREWARM_DELAY);
    return () => clearTimeout(id);
  }, [prewarm, busy, view, shelfOpacity]);

  // Came from the home page's arrow → step back in history, so the browser's
  // Back/Forward stay in step. Opened /projects directly → push home instead.
  const goHome = () => {
    if (location.state?.fromHome) navigate(-1);
    else navigate("/");
  };

  return (
    <>
      {layers.home && (
        // Clipped so the camera pan moving the home page can never make the
        // page wider or taller mid-flight.
        <div className="overflow-clip">
          <motion.div
            style={{ opacity: homeOpacity, x: homeX, y: homeY, willChange: "transform" }}
            className={busy || view !== "home" ? "no-pointer" : undefined}
            inert={view !== "home" || undefined}
          >
            <Home
              ref={homeRef}
              initialIndex={homeIndex}
              hiddenId={hiddenId}
              onActiveChange={(item, index) => setHomeActive(index)}
            />
          </motion.div>
        </div>
      )}
      {layers.page && (
        <motion.div
          style={{ opacity: shelfOpacity, x: shelfX, y: shelfY, willChange: "transform" }}
          className={`fixed inset-0 z-10 ${busy || view !== layers.page ? "no-pointer" : ""}`}
          inert={view !== layers.page || undefined}
        >
          <Shelf
            key={layers.page}
            ref={shelfRef}
            items={PAGES[layers.page].items}
            loop={PAGES[layers.page].loop ?? true}
            showAll={PAGES[layers.page].showAll ?? false}
            ghostId={ghostId}
            chrome={chrome}
            onBack={goHome}
          />
        </motion.div>
      )}
      {flight && <FlyingCD mv={mv} flight={flight} />}
    </>
  );
}
