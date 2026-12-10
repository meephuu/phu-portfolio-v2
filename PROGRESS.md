# Progress log (portfolio-web-v2)

Use this file to resume work in a new session: "read PROGRESS.md and continue".

## Done
- [x] Project scaffold: Vite 8 + React 19 + Tailwind v4 + React Router 7 + Framer Motion + Lucide (same stack as v1). Builds and lints clean.
- [x] `src/data/shelf.js`: placeholder CD entries (projects + skills) with theme (paper, ink, font, mark) and tags.

- [x] Slider widened, then capped at ~6 cases per side (`MAX_REACH = 6.6` in CDSlider.jsx; fewer on narrow screens via `reachAt`).
- [x] **CD Slider v1 built and checked in the browser** (wheel, drag + fling, loop and click all work; no console errors).
  Files: `src/components/CDSlider/{CDSlider,CDCase,Mark}.jsx`, `math.js`; styles in `src/index.css`; test page `src/pages/Home.jsx`.
  Tuning knobs: spring `stiffness/damping` in `CDSlider.jsx` (now stiff 500/60 with no velocity tilt: the user preferred the reduced-motion feel, 2026-11-27); size curve `scaleAt` / spacing `xAt` in `math.js`;
  base rotation `d * 7` and fade `smoothstep(2.8, 6)` in `CDCase.jsx`; case depth `D = H * 0.85` (how much cover shows).
- [x] **Open a CD → detail view** (user sketch: shelf parts left/right, title + 2×2 photos in the gap).
  Click the centered case (or Enter) → `open` state + `openness` spring in `CDSlider.jsx`.
  Side cases slide out by `shift` and turn to face forward (so covers don't overlap the panel). The opened case moves into the LEFT stack as its innermost case (via `eff` offset in CDCase.jsx), slightly raised; clicking it again closes.
  Panel: `src/components/CDSlider/ProjectDetail.jsx` (kind·year, title in the case's font, description, tags, 2×2 photos).
  Close: × button, Esc, click outside the panel, or click a side case (closes and slides to it). Scrolling/dragging is locked while open.
  Data: each shelf entry now has `description` + `photos` (TEMP: placeholder text + picsum.photos images).
  Shared type styles moved to `src/components/CDSlider/fonts.js`.
- [x] **Main CD slider (home page)** from the user's sketch: CDs shown front-on, non-looping, content for the centered CD beside it.
  Desktop (>=768px): cases stack vertically, neighbours lean back (rotateX); case + content form one centered row, and the content is tipped back by the same angle as the centered case (`CENTER_LIFT`).
  Phone: cases slide left/right (rotateY), content below (no tilt). No dot/track indicator (removed on request).
  Files: `src/components/MainCDSlider/{MainCDSlider,CoverCase,CoverArt,SectionContent}.jsx`, `pose.js` (per-slot pose table); data `src/data/sections.js` (5 TEMP sections: Hero, About me, Skills, Projects & Experience, Beyond the code).
  Inputs: wheel/trackpad anywhere on the section: one notch or one swipe = one CD, momentum swallowed (constants at the top of the wheel effect in MainCDSlider.jsx); lets the page scroll on past the first/last CD, drag/swipe with a one-CD flick, arrow keys/Home/End, click a neighbour.
  Tuning: `SLOTS` table in pose.js (along / depth / scale / angle / shade / lift per slot from center; shade is used instead of opacity because opacity < 1 flattens the 3D case); case size `H` and thickness `T` in MainCDSlider.jsx.
- [x] **Home → Projects page transition** ("the Projects CD gets slotted into the shelf").
  Clicking the centered Projects case (or Enter on the slider) also opens the shelf (`onOpen` in MainCDSlider → Home.jsx); while centered it floats up a little on mouse hover, no bounce (2026-12-09, user asked to drop the springy hop; `hoverIndex` / `hoverLift`, `FLOAT` / `FLOAT_UP` / `FLOAT_DOWN` in MainCDSlider.jsx; only sections with a `link`).
  The Projects & Experience heading has a ↗ arrow (`link` in sections.js; `LinkedHeading` + `BlockArrow`, a sharp-cornered solid ↗ with the proportions of the user's sketch, in SectionContent.jsx) → `/shelf`.
  Forward: home fades, the Projects CD lifts off, arcs right and turns to show its spine (76°, so a sliver of cover shows), lining up in front of the open slot, bigger because it's closer.
  After a short wind-up it's pushed straight back into the slot (slight overshoot), a glint runs down the spine, and the neighbours (shelf `gap`) are nudged apart then snap back with a bouncy "click" (`CLICK_SPRING` in Portfolio.jsx).
  Back (← Home button or the browser's Back/Forward): the shelf rewinds to the Projects spine, which is pushed in to release, pops out toward you and flies back into the home stack (same path, reversed).
  Files: `src/pages/Portfolio.jsx` (orchestrator, follows the URL; both pages are mounted only during a transition), `src/pages/{Home,Shelf}.jsx` (layers),
  `src/components/PageTransition/{FlyingCD.jsx,flight.js}` (the flying 3D case + keyframes). Two styles live in `STYLES` in flight.js: `push` (default, above) and `drop` (first version: hovers above the slot, drops in from the top). Each has its own `duration`, `tracks()` keyframe table and gap timelines (`gapIn` / `gapOut`).
  Third style `pull` (2026-12-09, for comparison): the CD is pulled out of the home stack (right on desktop, down on phones since 2026-12-09; was up) and the "camera" pans after it, so the whole home page slides away (left / up) while the shelf slides in from the other side (right / below) (`pan` track + `panX/panY` in Portfolio.jsx move the page layers; `panFor()` in flight.js). The CD's tracks are continuous functions sampled into 60 linear steps (`curve()` in flight.js), so no axis stops mid-flight.
  **`pull` is now the default (2026-12-09, user's pick).** Insertion reworked on request ("not smooth"): the camera pan and lining up finish at `P_ALIGN` (0.62) so the slot is still, the CD is square on (`P_SQUARE`) while still well in front, then slides straight back with a long slow-down (`INSERT` ease), no overshoot; the neighbours close in around it over the last ~quarter (`gapIn`, no bouncy click spring). Fixed a size jump at the hand-off (all styles): framer `scale` doesn't scale z, so FlyingCD's turn compensation is `W/2·sin(ry)`, not `s·W/2·sin(ry)` (it left the CD ~4% small, then it popped to full size). Fixed a jump at the end of shelf → home on phones (2026-12-09): played backwards, every track must land at rest, so every `pull` curve now starts from rest (SWOOP_OUT starts flat, the pull-up hump is sin² and starts at 4%), the keep-on-screen floor is a softplus instead of Math.max (no kink), and the real home case is revealed at `reveal: 0.975` (per style, default 0.94) once the flyer fully covers it. Rule: the flyer is drawn on top of the shelf, so it must be square on before it nears the slot, or its cover shows through the neighbours. Styles can set their own page `fades`. Both page layers keep `will-change: transform`; the home layer sits in an `overflow-clip` wrapper so sliding down on phones can't make the page taller. Measured on a production build: worst frame 20ms (once), none on the way back.
  The style is `DEFAULT_STYLE` in flight.js (`pull`). The dev-only "push / drop / pull" switch was removed on request (2026-12-09); `push` and `drop` are still in `STYLES` if wanted again.
  Reduced motion (Windows "Animation effects" off) → plain cross-fade; the user chose to keep that.
  Shared art: `CaseFront.jsx` (home cover front) and `SpineFace.jsx` (shelf spine) are used by both the real cases and the flyer, so the hand-off doesn't show.
  The shelf's first entry is now the "Projects & Experience" spine (id `work`, kind `section`, can't be opened). `ShelfTest.jsx` was replaced by `Shelf.jsx`.
  No-hitch rules (2026-11-28, measured on the production build): a page that is about to be shown is mounted at opacity `PRE` (0.001, drawn but invisible), never 0. At 0 Chrome skips/discards its raster, and the first visible frame then had to draw ~60 faces at once (34–56ms hitch mid-flight, ~35ms at landing). The shelf is prewarmed (built at PRE) once the home slider rests on Projects for `PREWARM_DELAY`, and removed when the user moves on. The left page is removed `TIDY_DELAY` after landing. The hidden home case is shown again at 94% of the return flight, under the flyer.
  Falls back to a cross-fade with reduced motion, or if the Projects CD isn't the centered one (e.g. browser Forward from another section).
- [x] **Real projects on the shelf** (2026-12-09): `src/data/shelf.js` now holds the 12 projects / experiences from the old site plus 5 new ones (Munchy, Handheld, Cloud IR Remote, GitHub Wrapped, Socket Chat; 2026-12-10, colors from the user, tags + links still empty) (phu-anuntaworasakul.vercel.app/projects), real titles, tags and links; shown newest first by the last year of a range, same-year entries in listed order (stable sort at the bottom of shelf.js, 2026-12-10); the React / Figma skill CDs were removed. Real years per entry (2026-12-10; ranges like "2025–2026" are stacked on the spine in SpineFace.jsx). Still TEMP: description, photos (picsum). Case colors were picked from each project's own look (user's choice); the user may restyle the cases later.
  Long titles get a short `spine` name (spine only); the cover shrinks long titles; the detail title wraps to 2 lines and shrinks to fit (`em` char width per font in fonts.js). kind `experience` (code "EX") for FE Camp LMS, S&P, KUSAC IT, Tutoring with SAC. KUSAC IT has no links (its 4 YouTube links were removed on request).
  Links: `links: [{ type, label, href }]` → round colored buttons in a column under the ×, floating over the top-right corner so the photos run full width; the text block is kept at least as tall as the column (`railH` in ProjectDetail.jsx) (`src/components/CDSlider/LinkButtons.jsx`, colors/icons in `LINK_TYPES`): they start tucked behind the × and drop out one by one with a spring (fade only with reduced motion); label shows on hover/focus. Brand logos (GitHub, YouTube, TikTok, Instagram, Google Drive) are Simple Icons SVGs (CC0) in `src/assets/brand/`, drawn with CSS mask so they take the icon color; other types use Lucide (site, download, document, video).
- [x] **Font + About me** (2026-12-10): site font is Host Grotesk (Google Fonts in index.html, `--font-sans` in `@theme` in index.css; replaced Tailwind's system stack = Segoe UI). About me section has the real copy from the old site: bio, Education list (`entriesLabel` + `entries`) and contact pills (`contacts`, icons from `LINK_TYPES`, now in `src/components/CDSlider/linkTypes.jsx`, with new `email` + `linkedin` types). The old site's About LinkedIn link was broken (`/in/`); the footer's real URL is used. The old education card's profile photo isn't used.
- [x] **Hero copy** (2026-12-10): heading "Phu", tagline "Phu Anuntaworasakul · Computer Engineering student at Chulalongkorn University", Now = open to SWE internships, Based in = Bangkok. The user wanted the hero short (no paragraph). Tab title "Phu's Portfolio". Body text weight 300 site-wide (index.css).
- [x] **Skills page `/skills`** (2026-12-10): a second CD shelf, same design and the same `pull` transition as Projects, reached from the home Skills section (↗ arrow / click the centered case; `link` in sections.js). Data `src/data/skills.js`: the 7 categories from the old site's /skills (tool descriptions tidied, user's choice) + one "Relevant Coursework" CD (16 courses, grouped Software / Systems / Hardware / Math); first entry is the "Skills" section spine (id `skills`). Cases are one matching series (user's pick): grotesk font, dot mark, only the colors change; `year` holds the volume number 01–08. Opening a skill CD shows a tool list (`ToolList`), the coursework CD a two-column course grid (`CourseList`) in ProjectDetail.jsx; `meta` overrides the "kind · year" line. Home Skills section = one-line intro + category chips.
  The Skills shelf doesn't loop (2026-12-10, user's request): `loop` prop on CDSlider (→ CDCase offsets, `slotOffset`, `limit` clamps `goTo` to the ends), set per page in `PAGES` (`loop: false` for skills); each item appears once and you arrive at the left end on the Skills spine. Skill CDs show a Lucide category icon instead of the dot (`icon` on the entry → Mark.jsx).
  **Show all** (2026-12-10, both shelf pages, user's sketches; `showAll` in `PAGES` is the grid layout: Skills "cases", Projects "cards" = no CD case, image on top (first photo, TEMP picsum) + title + tagline (falls back to description) + tags, 4 per row / 2 tablet / 1 phone). Skills layout: a pill button top-right on the shelf page (`showAll` in `PAGES` → Shelf.jsx) swaps the shelf for a grid (`src/components/CDSlider/ShelfGrid.jsx`): each CD front-on (cover art like CDCase's front face) with meta, title, description and tags beside it, 2 columns (1 on phones, 96px covers). The shelf fades out but stays mounted (the page transition needs its handle); the grid cards rise in staggered. "Shelf" switches back. Clicking a card opens the shelf's ProjectDetail panel in a modal (Esc / click outside closes). Leaving the page from the grid (Home, browser Back) switches back to the shelf first (`prevChrome` check in Shelf.jsx), so the CD can fly.
  Portfolio.jsx now drives any number of shelf pages: `PAGES` (key → path, linkId, items); layers are `{ home, page }`; prewarm builds whichever page the centered home section links to; going from one shelf page straight to another (history) goes via home. Shelf.jsx takes `items` as a prop.
- Dev server: `npm run dev -- --port 5191` (the preview pane's launch config kept starting another project, so it's started by hand).

- [x] **Shelf scroll stutter fixed** (2026-11-27): each time a new case reached the center, CDSlider + Shelf state updates re-rendered all ~20 CDCases (rebuilding every useTransform), freezing 2 frames of 60–100ms. `CDCase` is now `memo`-ized (all its props are stable; movement is motion values). Worst frame 104ms → 14ms.
- [x] **Shelf covers drawn over neighbours while scrolling fixed** (2026-11-27): each case was its own 3D scene stacked by z-index, so when the scroll tilt leaned the cases, a swinging cover was painted over the cases in front of it. The cases now sit in one shared `preserve-3d` wrapper in CDSlider.jsx, so the browser depth-sorts them (covers always behind the spines in front). Edge fades and the detail panel stay outside it. (The user only saw this after turning Windows animations on: with reduced motion the tilt is 0.)

- [x] **Black spines next to the center after a page transition fixed** (2026-12-10). Repro: scroll a shelf page, go Home, open it again → the ±1/±2 spines were solid black (far ones too bright). Cause: framer-motion "diamond" — CDCase's `dim` took `eff` and `fade`, which are themselves derived from `pos`; on a `pos.jump` it was computed in the same frame before `fade` updated and the second update was dropped, and nothing moved afterwards to correct it. Rule now (comment at the top of CDCase): a transform with several inputs reads only source values (pos, openness, gap). Also `jumpTo` now picks the copy of the item nearest the current position (was: nearest to 0), so a shelf already resting on it doesn't teleport.

## TODO (fix later): sliders lag on phone + iPad
Both sliders (home `/` and `/shelf`) still feel laggy on the user's iPhone and iPad, even on the production build.
- **Already tried (2026-11-21), not enough on its own:** removed `mask-image` edge fades (now `.edge-fade` gradient strips), gave the darkening overlays (`Shade` in CoverCase.jsx, `FadeOverlay` in CDCase.jsx) `will-change: opacity`, changed the main slider sheen from animated `background-position` to a transformed band, removed every `mix-blend-mode` (gloss, sheen, paper grain), and replaced `opacity` fading on the 3D shelf cases with darkening overlays.
- **Next suspects:**
  - GPU memory: every 3D face is its own layer drawn at 2–3× pixel density. The shelf has 11+ cases × 3 big faces (the covers are `D = 0.85H` wide). Try rendering fewer cases on touch screens, skipping the cover faces on far cases, or making the cases smaller on mobile.
  - Too many layers: per-face overlays (sheen + Shade on 5 faces per main-slider case).
  - `paper-grain` SVG `feTurbulence` background: try a small pre-rendered PNG instead.
  - Profile on the device with Safari Web Inspector (Mac → Develop menu → the iPhone → Timelines / Layers) instead of guessing.
- **Testing on phone:** run `npm run build`, then `npx vite preview --host` (in PowerShell, `npm run preview -- --host` loses the flag), and open the `Network` URL on port 4173 from the phone.

## Ideas not done yet
- Arrow keys while open could switch to the next project without closing.
- Photo click → lightbox.
- Mobile layout for the open state (panel is nearly full width; side cases get pushed off-screen).

## Waiting on user feedback, then: rest of site design

## Original brief: "CD Slider" component
Goal (from user's refs: CD jewel-case spines on a shelf):
- Row of CD-case **spines**, scrollable, **infinite loop**.
- Center spine biggest; sides get **smaller and fade out** (arc, like the user's sketch).
- **3D**: each case is a box (spine face + front cover on the right side + back cover on the left side)
  inside a shared perspective, so you see a bit of the covers on the side spines and while scrolling.
- Scroll must feel **smooth**: spring-driven position (Framer `useSpring`), snap to the nearest case,
  plus a velocity-based tilt while moving.
- Inputs: mouse wheel / trackpad, drag (with momentum), arrow keys, click a side case to bring it to center.

Planned files:
- `src/components/CDSlider/CDSlider.jsx`: container, input handling, spring position.
- `src/components/CDSlider/CDCase.jsx`: one 3D case (spine, front cover, back cover), transforms from position.
- `src/pages/Home.jsx`: test page rendering `<CDSlider items={shelf} />` on black.
- `index.html`: Google Fonts (Caveat, Instrument Serif, Bricolage Grotesque, JetBrains Mono).
- `src/index.css`: paper grain utility.

## Next (after the slider works)
- User will describe the rest of the site design.
- Replace placeholder shelf data with real projects and skills.
