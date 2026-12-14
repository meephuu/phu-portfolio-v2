// PLACEHOLDER content for the home page "main CD slider".
// Each entry is one CD (shown front-on) plus the content shown beside it.
//
// cover.font:    "hand" | "serif" | "grotesk" | "mono"
// cover.paper:   background of the printed insert (any CSS background)
// cover.ink:     text color on the insert
// cover.mark:    "wave" | "circle" | "star" | "dot" | "none"
// cover.pattern: "sun" | "rings" | "grid" | "stripes" | "none" (printed decoration)
// cover.image:   optional finished artwork (square); replaces the printed type.
//                paper is still used as the track swatch beside the content.
// cover.fit:     optional "fill" stretches the whole image onto the insert
//                (a little wider than tall); default crops it to fill.
//
// content (all optional except heading):
//   eyebrow, heading, tagline, body: [paragraphs],
//   facts:   [{ label, value }]
//   groups:  [{ label, items: [] }]          → chip groups
//   entries: [{ title, meta, note }]         → list rows (entriesLabel: optional label above)
//   contacts: [{ type, label, href }]        → link pills (type as in LinkButtons' LINK_TYPES)
//
// link (optional): { to, label } → a ↗ arrow after the heading that opens
//   the section's own page (with the CD-into-the-shelf transition).
// sticker (optional, needs link): { corner: "tr" | "br", note } → a strip of
//   masking tape on the case: "OPEN ↗ · <count> <note>" (Sticker.jsx).

import introCover from "../assets/covers/intro.webp";
import aboutCover from "../assets/covers/about.webp";
import skillsCover from "../assets/covers/skills.webp";
import projectsCover from "../assets/covers/projects.webp";
import beyondCover from "../assets/covers/beyond.webp";

export const sections = [
  {
    id: "intro",
    track: "01",
    label: "Intro",
    cover: {
      image: introCover,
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
      tagline: "Phu Anuntaworasakul · Computer Engineering student",
      facts: [
        { label: "Now", value: "Open to software engineering internships" },
        { label: "Based in", value: "Bangkok, Thailand" },
      ],
    },
  },
  {
    id: "about",
    track: "02",
    label: "About me",
    cover: {
      image: aboutCover,
      title: "About me",
      font: "serif",
      paper: "linear-gradient(170deg,#fcb52a 0%,#fda44a 100%)",
      ink: "#3a1a0a",
      mark: "star",
      pattern: "rings",
    },
    content: {
      heading: "About me",
      body: [
        "From developing web applications to experimenting with new tools and technologies, I enjoy the process of taking an idea and turning it into something real. I'm naturally curious, enjoy learning by doing, and believe that every project is an opportunity to get better.",
      ],
      entriesLabel: "Education",
      entries: [
        { title: "Computer Engineering", note: "Chulalongkorn University", meta: "2024 – Present" },
        { title: "Kasetsart University Laboratory School", meta: "2012 – 2024" },
      ],
      contacts: [
        { type: "email", label: "phu.anuntaworasakul@gmail.com", href: "mailto:phu.anuntaworasakul@gmail.com" },
        { type: "github", label: "meephuu", href: "https://github.com/meephuu" },
        {
          type: "linkedin",
          label: "Phu Anuntaworasakul",
          href: "https://linkedin.com/in/phu-anuntaworasakul-7219873b3",
        },
        { type: "instagram", label: "meephuu_", href: "https://instagram.com/meephuu_" },
      ],
    },
  },
  {
    id: "skills",
    track: "03",
    label: "Skills",
    link: { to: "/skills", label: "Open Skills" },
    sticker: { corner: "tr", note: "volumes" },
    cover: {
      image: skillsCover,
      title: "Skills",
      font: "grotesk",
      paper: "linear-gradient(180deg,#1f45d6,#1638c4)",
      ink: "#ffffff",
      mark: "dot",
      pattern: "grid",
    },
    content: {
      heading: "Skills",
      body: [
        "A collection of my technical skills, tools, and knowledge gained through coursework and hands-on experience.",
      ],
      groups: [
        {
          label: "On the shelf",
          items: [
            "Web Development",
            "Database Management",
            "Core Programming",
            "DevOps & Tools",
            "AI-Assisted Development",
            "Languages",
            "Design & Multimedia",
          ],
        },
      ],
    },
  },
  {
    id: "work",
    track: "04",
    label: "Projects & Experience",
    link: { to: "/projects", label: "Open Projects & Experience" },
    sticker: { corner: "br", note: "projects" },
    cover: {
      image: projectsCover,
      fit: "fill",
      title: "Projects & Experience",
      font: "sixcaps",
      // the cover's red paper, with its black type
      paper: "linear-gradient(180deg,#ad2626 0%,#a22323 100%)",
      ink: "#0a0203",
      mark: "wave",
      pattern: "stripes",
    },
    content: {
      heading: "Projects & Experience",
      body: [
        "A collection of projects I’ve built through experimentation, learning, and hands-on experience.",
      ],
      // the list shows the first N cases of the shelf (src/data/shelf.js),
      // in the same order as the Projects page
      shelfPreview: 4,
    },
  },
  {
    id: "beyond",
    track: "05",
    label: "Beyond the code",
    cover: {
      image: beyondCover,
      title: "Beyond the code",
      font: "serif",
      paper: "linear-gradient(180deg,#7a9a63,#4f6d40)",
      ink: "#eef3d9",
      mark: "star",
      pattern: "none",
    },
    content: {
      heading: "Beyond the code",
      body: [
        "Outside of code, I'm usually making something or moving. I draw in Procreate and sketch UI ideas, and I lift at the gym and go for runs. Cooking, music and a few rounds of gaming fill in the rest.",
        "I don't think growth has to follow a straight path. Sometimes the best ideas come from things that have nothing to do with what you're working on.",
      ],
      groups: [
        {
          label: "Things I'm into",
          items: ["Gaming", "Music", "Gym", "Running", "Digital art", "Cooking"],
        },
      ],
    },
  },
];
