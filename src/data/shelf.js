// PLACEHOLDER content for testing the CD slider.
// Each entry is one CD case on the shelf (a project or a skill).
//
// theme.font:  "hand" | "serif" | "grotesk" | "mono"
// theme.paper: background of the printed insert (any CSS background)
// theme.ink:   text color on the insert
// mark:        "wave" | "circle" | "star" | "dot" | "none"
// description: short text shown in the detail panel
// photos:      up to 4 image URLs for the detail grid (temp: picsum placeholders)
// code:        optional label at the top of the spine (default "PJ" / "SK")
//
// The first entry is the "Projects & Experience" CD from the home page. The
// page transition puts that case into the shelf, so it uses the same id
// ("work") and cover as its home section, and kind "section" (it can't be opened).

import { sections } from "./sections.js";

const work = sections.find((s) => s.id === "work");

const TEMP_DESC =
  "Placeholder description. One or two sentences about what this is, why it was made and what was interesting about building it.";

// Temporary stock photos until real screenshots exist.
const tempPhotos = (id) =>
  [1, 2, 3, 4].map((n) => `https://picsum.photos/seed/${id}-${n}/800/500`);

export const shelf = [
  {
    id: work.id,
    kind: "section",
    code: work.track,
    title: "Projects",
    subtitle: "& Experience",
    year: "phu.",
    mark: work.cover.mark,
    tags: ["Projects", "Experience", "Index"],
    theme: { font: work.cover.font, paper: work.cover.paper, ink: work.cover.ink },
  },
  {
    id: "daylight",
    description: TEMP_DESC,
    photos: tempPhotos("daylight"),
    kind: "project",
    title: "Daylight",
    subtitle: "phu.",
    year: "2026",
    mark: "circle",
    tags: ["React", "Vite", "Tailwind"],
    theme: { font: "hand", paper: "linear-gradient(180deg,#f3efe6,#e9e3d4)", ink: "#2b5fb3" },
  },
  {
    id: "github-wrapped",
    description: TEMP_DESC,
    photos: tempPhotos("github-wrapped"),
    kind: "project",
    title: "github wrapped",
    subtitle: "phu.",
    year: "2025",
    mark: "dot",
    tags: ["Next.js", "GitHub API", "Framer"],
    theme: { font: "grotesk", paper: "#0b0b0c", ink: "#f4f4f4" },
  },
  {
    id: "munchy",
    description: TEMP_DESC,
    photos: tempPhotos("munchy"),
    kind: "project",
    title: "Munchy",
    subtitle: "phu.",
    year: "2025",
    mark: "star",
    tags: ["React Native", "Supabase"],
    theme: {
      font: "serif",
      paper: "linear-gradient(180deg,#e9c46a 0%,#d98e3a 60%,#b4532a 100%)",
      ink: "#3a1a0a",
    },
  },
  {
    id: "vision",
    description: TEMP_DESC,
    photos: tempPhotos("vision"),
    kind: "project",
    title: "vision",
    subtitle: "phu.",
    year: "2025",
    mark: "wave",
    tags: ["Python", "OpenCV"],
    theme: {
      font: "mono",
      paper: "linear-gradient(180deg,#9fb8d6 0%,#d7e2ee 45%,#1f2a3a 100%)",
      ink: "#0f1824",
    },
  },
  {
    id: "react",
    description: TEMP_DESC,
    photos: tempPhotos("react"),
    kind: "skill",
    title: "React",
    subtitle: "skill",
    year: "4 yrs",
    mark: "circle",
    tags: ["Hooks", "Router", "Motion"],
    theme: { font: "grotesk", paper: "linear-gradient(180deg,#22264d,#14162e)", ink: "#a9c4ff" },
  },
  {
    id: "warm-up-valo",
    description: TEMP_DESC,
    photos: tempPhotos("warm-up-valo"),
    kind: "project",
    title: "warm up",
    subtitle: "valo.",
    year: "2024",
    mark: "dot",
    tags: ["TypeScript", "Canvas"],
    theme: { font: "grotesk", paper: "#d8382f", ink: "#140606" },
  },
  {
    id: "pvz",
    description: TEMP_DESC,
    photos: tempPhotos("pvz"),
    kind: "project",
    title: "pvz",
    subtitle: "phu.",
    year: "2024",
    mark: "star",
    tags: ["Java", "Game loop"],
    theme: {
      font: "hand",
      paper: "linear-gradient(180deg,#7a9a63,#4f6d40)",
      ink: "#eef3d9",
    },
  },
  {
    id: "figma",
    description: TEMP_DESC,
    photos: tempPhotos("figma"),
    kind: "skill",
    title: "Figma",
    subtitle: "skill",
    year: "3 yrs",
    mark: "wave",
    tags: ["UI", "Prototyping"],
    theme: { font: "serif", paper: "linear-gradient(180deg,#f6f3ee,#ebe6dc)", ink: "#7a3b2e" },
  },
  {
    id: "webapp-prac",
    description: TEMP_DESC,
    photos: tempPhotos("webapp-prac"),
    kind: "project",
    title: "webapp prac",
    subtitle: "phu.",
    year: "2023",
    mark: "none",
    tags: ["Express", "MongoDB"],
    theme: {
      font: "mono",
      paper: "linear-gradient(180deg,#e7e4dc 0%,#cfcac0 100%)",
      ink: "#262320",
    },
  },
];
