// PLACEHOLDER content for the home page "main CD slider".
// Each entry is one CD (shown front-on) plus the content shown beside it.
//
// cover.font:    "hand" | "serif" | "grotesk" | "mono"
// cover.paper:   background of the printed insert (any CSS background)
// cover.ink:     text color on the insert
// cover.mark:    "wave" | "circle" | "star" | "dot" | "none"
// cover.pattern: "sun" | "rings" | "grid" | "stripes" | "none" (printed decoration)
//
// content (all optional except heading):
//   eyebrow, heading, tagline, body: [paragraphs],
//   facts:   [{ label, value }]
//   groups:  [{ label, items: [] }]          → chip groups
//   entries: [{ title, meta, note }]         → list rows
//
// link (optional): { to, label } → a ↗ arrow after the heading that opens
//   the section's own page (with the CD-into-the-shelf transition).

const LOREM =
  "Placeholder text. A sentence or two goes here once the real copy is written.";

export const sections = [
  {
    id: "hero",
    track: "01",
    label: "Hero",
    cover: {
      title: "phu.",
      font: "hand",
      paper: "linear-gradient(160deg,#f4f0e7,#e4dccb)",
      ink: "#2b5fb3",
      mark: "circle",
      pattern: "sun",
    },
    content: {
      eyebrow: "Hello, I'm",
      heading: "Phu",
      tagline: "Developer who likes to design things. (placeholder)",
      body: [LOREM],
      facts: [
        { label: "Now", value: "Placeholder" },
        { label: "Based in", value: "Placeholder" },
      ],
    },
  },
  {
    id: "about",
    track: "02",
    label: "About me",
    cover: {
      title: "About me",
      font: "serif",
      paper: "linear-gradient(170deg,#e9c46a 0%,#d98e3a 55%,#b4532a 100%)",
      ink: "#3a1a0a",
      mark: "star",
      pattern: "rings",
    },
    content: {
      heading: "About me",
      body: [LOREM, LOREM],
      facts: [
        { label: "Studying", value: "Placeholder" },
        { label: "Interests", value: "Placeholder" },
        { label: "Currently", value: "Placeholder" },
      ],
    },
  },
  {
    id: "skills",
    track: "03",
    label: "Skills",
    cover: {
      title: "Skills",
      font: "grotesk",
      paper: "linear-gradient(180deg,#22264d,#14162e)",
      ink: "#a9c4ff",
      mark: "dot",
      pattern: "grid",
    },
    content: {
      heading: "Skills",
      body: [LOREM],
      groups: [
        { label: "Frontend", items: ["React", "Vite", "Tailwind", "Framer Motion"] },
        { label: "Backend", items: ["Node", "Express", "Supabase", "MongoDB"] },
        { label: "Design", items: ["Figma", "Prototyping"] },
      ],
    },
  },
  {
    id: "work",
    track: "04",
    label: "Projects & Experience",
    link: { to: "/shelf", label: "Open Projects & Experience" },
    cover: {
      title: "Projects & Experience",
      font: "mono",
      paper: "linear-gradient(180deg,#9fb8d6 0%,#d7e2ee 50%,#1f2a3a 100%)",
      ink: "#0f1824",
      mark: "wave",
      pattern: "stripes",
    },
    content: {
      heading: "Projects & Experience",
      body: [LOREM],
      entries: [
        { title: "Daylight", meta: "2026", note: "Project · placeholder" },
        { title: "github wrapped", meta: "2025", note: "Project · placeholder" },
        { title: "Munchy", meta: "2025", note: "Project · placeholder" },
        { title: "Role title", meta: "2024", note: "Company · placeholder" },
      ],
    },
  },
  {
    id: "beyond",
    track: "05",
    label: "Beyond the code",
    cover: {
      title: "Beyond the code",
      font: "hand",
      paper: "linear-gradient(180deg,#7a9a63,#4f6d40)",
      ink: "#eef3d9",
      mark: "star",
      pattern: "none",
    },
    content: {
      heading: "Beyond the code",
      body: [LOREM, LOREM],
      groups: [{ label: "Off screen", items: ["Music", "CDs", "Games", "Photography"] }],
    },
  },
];
