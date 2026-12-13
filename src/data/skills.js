// Skills page shelf (route /skills): one CD per skill category from the old
// portfolio (phu-anuntaworasakul.vercel.app/skills), plus one for the
// relevant coursework. Same entry shape as src/data/shelf.js, plus:
//
// tools:   [{ name, note }]                     → the list in the detail panel
// courses: [{ group, items: [{ code, name }] }] → the coursework CD's list
// icon:    Lucide icon printed on the spine + cover in place of the mark
// meta:    the small line above the title in the detail panel
//          (default "kind · year")
//
// The cases are one matching series (the user's choice): same font, mark and
// layout, only the colors change. Colors: the user's palette (MP230, "Mindful
// Palettes" by Alex Cristache): see PALETTE and the gradients below, with
// text colors paired as in the palette card. `year` holds the volume number
// ("01"…), as skills have no year.
//
// The first entry is the "Skills" CD from the home page; the page transition
// puts that case into the shelf, so it shares the home section's id and cover.

import {
  Braces,
  CodeXml,
  Database,
  GitBranch,
  GraduationCap,
  Languages,
  Palette,
  Bot,
} from "lucide-react";
import { sections } from "./sections.js";

const home = sections.find((s) => s.id === "skills");

const sectionCD = {
  id: home.id,
  kind: "section",
  code: home.track,
  title: "Skills",
  year: "phu.",
  mark: "none", // no icon on this spine
  tags: ["Skills", "Tools", "Coursework"],
  theme: { font: home.cover.font, paper: home.cover.paper, ink: home.cover.ink },
};

const PALETTE = {
  white: "#FFFFFF",
  oxford: "#BDA07F", // Oxford Street
  night: "#292B31", // Night Sky
  ginseng: "#F3E9BD",
  coral: "#DD5544", // Coral Burst
  wreath: "#76856A",
};
const P = PALETTE;

// The palette card's three gradients, as plain top-to-bottom fades.
const GRADIENTS = {
  whiteGinseng: `linear-gradient(180deg, ${P.white} 0%, ${P.ginseng} 100%)`,
  nightWreath: `linear-gradient(180deg, ${P.night} 0%, ${P.wreath} 100%)`,
  coralOxford: `linear-gradient(180deg, ${P.coral} 0%, ${P.coral} 55%, ${P.oxford} 100%)`,
};

// Shelf order: Web, Database, Core, DevOps, AI, Languages, Design, Coursework.
// Colors alternate dark / light so no two greens (or the khaki-looking
// ginseng) end up side by side.
const series = (paper, ink) => ({ font: "grotesk", paper, ink });

const categories = [
  {
    id: "web",
    icon: CodeXml,
    title: "Web Development",
    description: "Building responsive, full-stack web apps with modern frameworks.",
    theme: series(GRADIENTS.coralOxford, P.ginseng),
    tools: [
      { name: "Next.js", note: "Modern web apps with fast rendering and file-based routing." },
      { name: "React", note: "Interactive interfaces built from reusable components." },
      { name: "Node.js", note: "Server-side logic and APIs for web apps." },
      { name: "JavaScript", note: "The core language behind interactive web experiences." },
      { name: "Tailwind CSS", note: "Responsive, consistent styling with utility classes." },
      { name: "WordPress", note: "Building and customizing websites." },
    ],
  },
  {
    id: "database",
    icon: Database,
    title: "Database Management",
    spine: "Databases",
    description: "Designing databases that keep data consistent and quick to query.",
    theme: series(P.wreath, P.ginseng),
    tools: [
      { name: "MongoDB", note: "Storing flexible, document-based data with NoSQL." },
      { name: "PostgreSQL", note: "Relational databases and SQL queries for structured data." },
      { name: "DBMS Concepts", note: "Database design, relational models and normalization." },
      { name: "Prisma", note: "Defining data models and querying databases from web apps." },
    ],
  },
  {
    id: "core",
    icon: Braces,
    title: "Core Programming",
    description: "A solid base in data structures and algorithms for solving hard problems.",
    theme: series(P.white, P.coral),
    tools: [
      { name: "C / C++", note: "Algorithms and problem solving, plus operating systems coursework." },
      { name: "Java", note: "Object-oriented apps, including a JavaFX game, and some Spring Boot backend work." },
      { name: "Python", note: "Everyday scripts and numerical work with libraries like NumPy." },
      { name: "Algorithm Design", note: "Core algorithmic techniques and data structures, applied to solve problems efficiently." },
    ],
  },
  {
    id: "devops",
    icon: GitBranch,
    title: "DevOps & Tools",
    description: "Keeping development, teamwork and deployment running smoothly.",
    theme: series(P.night, P.oxford),
    tools: [
      { name: "Git / GitHub", note: "Version control and collaborating through repositories." },
      { name: "Vercel", note: "Deploying web apps and managing production builds." },
      { name: "Docker", note: "Running development services locally in containers." },
      { name: "Postman", note: "Testing and debugging REST APIs." },
    ],
  },
  {
    id: "ai",
    icon: Bot,
    title: "AI-Assisted Development",
    spine: "AI-Assisted Dev",
    description: "Using AI tools to write code, explore ideas, debug and move faster.",
    theme: series(P.ginseng, P.coral),
    tools: [
      { name: "Claude", note: "Using Claude Code to build web apps, generate code and debug." },
      { name: "Google Antigravity", note: "Experimenting with AI-assisted app building and coding workflows." },
    ],
  },
  {
    id: "languages",
    icon: Languages,
    title: "Languages",
    description: "Clear English for documentation and teamwork, and native Thai.",
    theme: series(GRADIENTS.nightWreath, P.ginseng),
    tools: [
      { name: "English", note: "Strong reading and listening; speaking still improving. Planning to take the TOEIC." },
      { name: "Thai", note: "Native." },
    ],
  },
  {
    id: "design",
    icon: Palette,
    title: "Design & Multimedia",
    spine: "Design & Media",
    description: "Mixing engineering with design: UI/UX and visual content.",
    theme: series(P.oxford, P.night),
    tools: [
      { name: "Figma", note: "Website UI and product concepts, with care for layout, usability and consistency." },
      { name: "Photoshop", note: "Creating and editing graphics for visual content." },
      { name: "DaVinci Resolve", note: "Editing club videos, with some basic animation and motion graphics." },
      { name: "Procreate", note: "Digital artwork and visual concepts in a range of styles." },
    ],
  },
];

const coursework = {
  id: "coursework",
  icon: GraduationCap,
  kind: "coursework",
  code: "CW",
  title: "Relevant Coursework",
  spine: "Coursework",
  description: "Computer Engineering courses at Chulalongkorn University that back up these skills.",
  theme: series(GRADIENTS.whiteGinseng, P.night),
  courses: [
    {
      group: "Software",
      items: [
        { code: "2110423", name: "Software Engineering" },
        { code: "2110211", name: "Introduction to Data Structures" },
        { code: "2110327", name: "Algorithm Design" },
        { code: "2110215", name: "Programming Methodology I" },
        { code: "2110221", name: "Computer Engineering Essentials" },
      ],
    },
    {
      group: "Systems",
      items: [
        { code: "2110313", name: "Operating Systems" },
        { code: "2110417", name: "Computer Networks" },
        { code: "2110322", name: "Database Systems" },
        { code: "2110318", name: "Distributed Systems Essentials" },
      ],
    },
    {
      group: "Hardware",
      items: [
        { code: "2110352", name: "Computer System Architectures" },
        { code: "2110366", name: "Embedded System Lab" },
        { code: "2110363", name: "Hardware Synthesis Lab" },
        { code: "2110251", name: "Digital Computer Logic" },
      ],
    },
    {
      group: "Math",
      items: [
        { code: "2110200", name: "Discrete Structures" },
        { code: "2110201, 2110203", name: "Computer Engineering Mathematics I, II" },
        { code: "2603284", name: "Statistics for Physical Science" },
      ],
    },
  ],
};

const vol = (i) => String(i + 1).padStart(2, "0");

export const skillShelf = [
  sectionCD,
  ...categories.map((c, i) => ({
    kind: "skill",
    subtitle: "phu.",
    year: vol(i),
    mark: "dot",
    meta: "skill",
    tags: c.tools.map((t) => t.name),
    ...c,
  })),
  {
    subtitle: "phu.",
    year: vol(categories.length),
    mark: "dot",
    meta: "coursework",
    tags: coursework.courses.map((g) => g.group),
    ...coursework,
  },
];
