# Progress log (portfolio-web-v2)

Use this file to resume work in a new session: "read PROGRESS.md and continue".

## Done
- [x] Project scaffold: Vite 8 + React 19 + Tailwind v4 + React Router 7 + Framer Motion + Lucide (same stack as v1). Builds and lints clean.
- [x] `src/data/shelf.js`: placeholder CD entries (projects + skills) with theme (paper, ink, font, mark) and tags.

- [x] Slider widened, then capped at ~6 cases per side (`MAX_REACH = 6.6` in CDSlider.jsx; fewer on narrow screens via `reachAt`).
- [x] **CD Slider v1 built and checked in the browser** (wheel, drag + fling, loop and click all work; no console errors).
  Files: `src/components/CDSlider/{CDSlider,CDCase,Mark}.jsx`, `math.js`; styles in `src/index.css`; test page `src/pages/Home.jsx`.
  Tuning knobs: spring `stiffness/damping` and tilt `-v * 3.2` in `CDSlider.jsx`; size curve `scaleAt` / spacing `xAt` in `math.js`;
  base rotation `d * 7` and fade `smoothstep(2.8, 6)` in `CDCase.jsx`; case depth `D = H * 0.85` (how much cover shows).
- [x] **Open a CD → detail view** (user sketch: shelf parts left/right, title + 2×2 photos in the gap).
  Click the centered case (or Enter) → `open` state + `openness` spring in `CDSlider.jsx`.
  Side cases slide out by `shift` and turn to face forward (so covers don't overlap the panel). The opened case moves into the LEFT stack as its innermost case (via `eff` offset in CDCase.jsx), slightly raised; clicking it again closes.
  Panel: `src/components/CDSlider/ProjectDetail.jsx` (kind·year, title in the case's font, description, tags, 2×2 photos).
  Close: × button, Esc, click outside the panel, or click a side case (closes and slides to it). Scrolling/dragging is locked while open.
  Data: each shelf entry now has `description` + `photos` (TEMP: placeholder text + picsum.photos images).
  Shared type styles moved to `src/components/CDSlider/fonts.js`.
- Dev server: `npm run dev -- --port 5191` (the preview pane's launch config kept starting another project, so it's started by hand).

## Ideas not done yet
- Arrow keys while open could switch to the next project without closing.
- Photo click → lightbox; "live / repo" links in the panel.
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
