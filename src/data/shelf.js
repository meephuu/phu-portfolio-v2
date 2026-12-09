// CD shelf entries: one CD case per project / experience, from the old
// portfolio (phu-anuntaworasakul.vercel.app/projects). The shelf shows them
// newest first (by the last year of a range); same-year entries keep the
// order they are listed in here.
//
// title:       full title (cover + detail panel)
// spine:       optional shorter title for the narrow spine (default: title)
// tagline:     short phrase saying what it is (home page list)
// kind:        "project" | "experience" (| "section", see below)
// theme.font:  "hand" | "serif" | "grotesk" | "mono" | a project's own font
//              (see FONTS in src/components/CDSlider/fonts.js, e.g. "climate")
// theme.paper: background of the printed insert (any CSS background)
// theme.ink:   text color on the insert
// theme.accent: optional color for the last word of the title
// theme.titleScale: optional size multiplier for the title on the spine + cover
// mark:        "wave" | "circle" | "star" | "dot" | "none"
// description: short text shown in the detail panel
// photos:      up to 4 image URLs for the detail grid
// links:       buttons under the × in the detail panel, [{ type, label, href }]
//              type: see LINK_TYPES in src/components/CDSlider/LinkButtons.jsx
// code:        optional label at the top of the spine (default "PJ" / "EX")
//
// TEMP: description and photos are placeholders until the real ones are added.
// The case colors are picked from each project's own look (its screenshots / brand).
//
// The first entry is the "Projects & Experience" CD from the home page. The
// page transition puts that case into the shelf, so it uses the same id
// ("work") and cover as its home section, and kind "section" (it can't be opened).

import { sections } from "./sections.js";
import togethrLogo from "../assets/logos/togethr.png";
import daylightLogo from "../assets/logos/daylight.png";
import munchyLogo from "../assets/logos/munchy.png";
import handheldLogo from "../assets/logos/handheld.png";
import githubWrappedLogo from "../assets/logos/github-wrapped.png";
import spCampaignLogo from "../assets/logos/sp-campaign.png";
import synesisLogo from "../assets/logos/synesis.png";
import wonderWillLogo from "../assets/logos/wonder-will.png";
import growthLogo from "../assets/logos/growth.png";
import feCampLogo from "../assets/logos/fe-camp.png";
import ultimateLiftLogo from "../assets/logos/ultimate-lift.png";
import cloudIrRemoteLogo from "../assets/logos/cloud-ir-remote.svg";
import socketChatLogo from "../assets/logos/socket-chat.svg";
import ronaldoLogo from "../assets/logos/ronaldo.png";
import fpgaVideoLogo from "../assets/logos/fpga-video.png";
import kusacLogo from "../assets/logos/kusac.png";
import tutoringSacLogo from "../assets/logos/tutoring-sac.png";

const work = sections.find((s) => s.id === "work");

const TEMP_DESC =
  "Placeholder description. One or two sentences about what this is, why it was made and what was interesting about building it.";

// Temporary stock photos until real screenshots exist.
const tempPhotos = (id) =>
  [1, 2, 3, 4].map((n) => `https://picsum.photos/seed/${id}-${n}/800/500`);

const project = (entry) => ({
  kind: "project",
  subtitle: "phu.",
  description: TEMP_DESC,
  photos: tempPhotos(entry.id),
  links: [],
  ...entry,
});

const sectionCD = {
  id: work.id,
  kind: "section",
  code: work.track,
  title: "Projects",
  subtitle: "& Experience",
  year: "phu.",
  mark: work.cover.mark,
  tags: ["Projects", "Experience", "Index"],
  theme: { font: work.cover.font, paper: work.cover.paper, ink: work.cover.ink },
};

const projects = [
  project({
    id: "munchy",
    year: "2026",
    title: "Munchy",
    logo: munchyLogo,
    tagline: "Eating coach web app that reads nutrition from your dish",
    mark: "star",
    tags: [], // TEMP: add tags
    // Munchy's own site: dark green on cream, Climate Crisis
    theme: { font: "climate", paper: "#F7F2EA", ink: "#1D5C3A" },
  }),
  project({
    id: "togethr",
    year: "2026",
    title: "Togethr",
    logo: togethrLogo,
    tagline: "Travel companion matchmaking web app",
    mark: "circle",
    tags: ["React", "Node.js", "Tailwind CSS"],
    // Togethr logo: white + its very dark blue, Unbounded
    theme: { font: "unbounded", paper: "#FFFFFF", ink: "#22263F" },
    links: [{ type: "github", label: "GitHub", href: "https://github.com/meephuu/togethr-frontend" }],
  }),
  project({
    id: "daylight",
    year: "2026",
    title: "Daylight",
    logo: daylightLogo,
    tagline: "Personal productivity dashboard desktop app",
    mark: "circle",
    tags: ["React", "Tauri", "SQLite", "Tailwind CSS"],
    // Daylight's dusk gradient (navy → purple → peach), white Sora
    theme: {
      font: "sora",
      paper: "linear-gradient(180deg,#29387f 0%,#8b5b9e 57%,#f59e69 100%)",
      ink: "#FFFFFF",
    },
    links: [
      {
        type: "download",
        label: "Download Daylight",
        href: "https://drive.google.com/file/d/16PWpaoeupshJM53grcCLeZiONckO03Op/view?usp=drive_link",
      },
      { type: "github", label: "GitHub", href: "https://github.com/meephuu/daylight" },
    ],
  }),
  project({
    id: "fe-camp-lms",
    year: "2025–2026",
    kind: "experience",
    title: "LMS of FE Camp 19th",
    logo: feCampLogo,
    tagline: "Learning management system for Chulalongkorn Educational Camp",
    spine: "FE Camp LMS",
    mark: "star",
    tags: ["Next.js", "Tailwind CSS"],
    // vintage parchment + brown of the camp theme
    theme: { font: "serif", paper: "linear-gradient(180deg,#efe3c6,#d6bf94)", ink: "#5a3a22" },
    links: [
      {
        type: "video",
        label: "Site Walkthrough",
        href: "https://drive.google.com/drive/folders/1SGZW3u3MI4yDKhV9SErQKj2XuzefLeFP?usp=drive_link",
      },
    ],
  }),
  project({
    id: "handheld",
    year: "2026",
    title: "Handheld",
    logo: handheldLogo,
    mark: "circle",
    tags: [], // TEMP: add tags
    // Handheld's site: black with a faint grid, purple text, Schibsted Grotesk
    theme: {
      font: "schibsted",
      paper:
        "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px) 0 0 / 14px 14px, linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px) 0 0 / 14px 14px, #050505",
      ink: "#A48CFF",
    },
  }),
  project({
    id: "cloud-ir-remote",
    year: "2026",
    title: "Cloud IR Remote",
    logo: cloudIrRemoteLogo,
    tagline: "Cloud-controlled IR remote with room sensors",
    mark: "wave",
    tags: [], // TEMP: add tags
    // Cloud IR Remote dashboard: white page, near-black text, a strip of its
    // button blue at the bottom; Archivo
    theme: {
      font: "archivo",
      paper: "linear-gradient(#1F4FA8,#1F4FA8) bottom / 100% 4px no-repeat, #FFFFFF",
      ink: "#111318",
    },
  }),
  project({
    id: "ronaldo-in-the-box",
    year: "2025",
    title: "Ronaldo In The Box",
    logo: ronaldoLogo,
    tagline: "JavaFX Sokoban-style puzzle game",
    // the game's title screen: navy, top-to-bottom gradient; one tall condensed
    // font, with the logo's colors: white "RONALDO", red "IN THE", green "BOX"
    titleParts: [
      { text: "RONALDO" },
      { text: "IN THE", color: "#E3212D" },
      { text: "BOX", color: "#2EDB3A" },
    ],
    mark: "star",
    tags: ["Java", "JavaFX"],
    theme: {
      font: "gothic",
      titleScale: 0.62, // smaller title on the spine + cover
      paper: "linear-gradient(180deg,#1a5aa6 0%,#0c2c86 45%,#061446 100%)",
      ink: "#FFFFFF",
    },
    links: [
      { type: "youtube", label: "Gameplay Video", href: "https://youtu.be/sEx88Q-d9vc" },
      { type: "github", label: "GitHub", href: "https://github.com/meephuu/ronaldo-in-the-box" },
    ],
  }),
  project({
    id: "fpga-video",
    year: "2026",
    title: "Real-Time Video Capture and Processing System",
    logo: fpgaVideoLogo,
    tagline: "Basys 3 FPGA hardware design project",
    spine: "video capture",
    mark: "wave",
    tags: ["FPGA", "Verilog", "C++"],
    // the blue Basys 3 board
    theme: { font: "mono", paper: "linear-gradient(180deg,#2456b0,#112f6b)", ink: "#d4e3ff" },
    links: [
      {
        type: "github",
        label: "GitHub",
        href: "https://github.com/meephuu/hw-lab-final-project-video-processing",
      },
      {
        type: "document",
        label: "Document",
        href: "https://drive.google.com/file/d/1c85TRVgCU2akTLYd5ORzvQDj5gT3KI1I/view?usp=sharing",
      },
    ],
  }),
  project({
    id: "github-wrapped",
    year: "2026",
    title: "GitHub Wrapped",
    logo: githubWrappedLogo,
    tagline: "Your GitHub year in review, told as a story",
    mark: "dot",
    tags: [], // TEMP: add tags
    // GitHub Wrapped site: near-black, "GitHub" cream + "Wrapped" amber, Bricolage Grotesque
    theme: { font: "bricolage-xb", paper: "#04060A", ink: "#FBF1E1", accent: "#F9B12A" },
  }),
  project({
    id: "socket-chat",
    year: "2026",
    title: "Socket Chat",
    logo: socketChatLogo,
    tagline: "Real-time chat app over sockets",
    mark: "wave",
    tags: [], // TEMP: add tags
    // Socket Chat slides: pale blue-grey with a soft blue glow, dark grey text, Open Sauce Sans
    theme: {
      font: "opensauce",
      paper:
        "radial-gradient(120% 45% at 85% 12%, #9fc1e4 0%, rgba(159,193,228,0) 70%), linear-gradient(180deg,#d9dfe5,#cfd6dd)",
      ink: "#3E3E3E",
    },
  }),
  project({
    id: "growth",
    year: "2024",
    title: "Growth",
    logo: growthLogo,
    tagline: "Game-style task management web app",
    mark: "dot",
    tags: ["PHP", "JavaScript", "Bootstrap CSS"],
    // Growth app: its teal → mint gradient, white bold DM Sans
    theme: { font: "dmsans", paper: "linear-gradient(180deg,#2FCDB4,#3BFFB0)", ink: "#FFFFFF" },
    links: [
      { type: "site", label: "View Site", href: "https://growth.devcamp.studio/" },
      { type: "github", label: "GitHub", href: "https://github.com/meephuu/growth" },
    ],
  }),
  project({
    id: "wonder-will",
    year: "2025",
    title: "Wonder Will",
    logo: wonderWillLogo,
    tagline: "Waste incinerator company WordPress website",
    mark: "wave",
    tags: ["WordPress"],
    // Wonder Will site: its green on white, Racing Sans One
    theme: { font: "racing", paper: "#FFFFFF", ink: "#4E9A2C" },
    links: [{ type: "site", label: "View Site", href: "https://wonderwill.co.th/" }],
  }),
  project({
    id: "sp-campaign",
    year: "2026",
    kind: "experience",
    title: "S&P Marketing Campaign",
    logo: spCampaignLogo,
    tagline: "Business and marketing case competition",
    spine: "S&P campaign",
    mark: "circle",
    tags: ["Marketing", "Competition"],
    // the campaign deck: S&P red with dark halftone dots fading in at the
    // bottom, white text, last word in the deck's yellow; Poppins
    theme: {
      font: "poppins",
      paper:
        "linear-gradient(180deg,#D8141A 0%,#D8141A 62%,rgba(216,20,26,0) 100%), radial-gradient(circle, rgba(70,0,0,.55) 1.3px, transparent 1.7px) 0 0 / 6px 6px, #D8141A",
      ink: "#FFFFFF",
      accent: "#FFF07A",
    },
    links: [
      {
        type: "document",
        label: "Document",
        href: "https://drive.google.com/file/d/1Rc9KUHUmpjA8fpL_-eHWKVD4PT-F-1MX/view?usp=sharing",
      },
      {
        type: "tiktok",
        label: "TikTok",
        href: "https://www.tiktok.com/@jingruecakee?_r=1&_t=ZS-98DFezHQ0f4",
      },
    ],
  }),
  project({
    id: "synesis",
    year: "2025",
    title: "SYNESIS",
    logo: synesisLogo,
    tagline: "Recruitment agency WordPress website",
    mark: "none",
    tags: ["WordPress"],
    // Synesis site: white on its orange, DM Sans
    theme: { font: "dmsans", paper: "#F79A35", ink: "#FFFFFF" },
    links: [{ type: "site", label: "View Site", href: "https://synesis.co.th/" }],
  }),
  project({
    id: "kusac-it",
    year: "2022–2024",
    kind: "experience",
    title: "Head of IT & Multimedia (KUS Academic Club)",
    logo: kusacLogo,
    tagline: "Camp web app, video editing and graphic design",
    spine: "KUSAC IT & MEDIA",
    mark: "dot",
    tags: ["Graphic Design", "Video Editing"],
    // the KUSAC logo: its blue on white, geometric sans (Montserrat SemiBold)
    theme: { font: "montserrat", paper: "#FFFFFF", ink: "#2C5BEA" },
    // (the old site's 4 YouTube links were left out on request)
    links: [],
  }),
  project({
    id: "tutoring-sac",
    year: "2023",
    kind: "experience",
    title: "Tutoring with SAC Exam Preparation Event",
    logo: tutoringSacLogo,
    tagline: "Head organizer for KUS Academic Club",
    spine: "tutoring with SAC",
    mark: "star",
    tags: ["Event Organizer", "Media"],
    // navy "ติวสอบ" poster
    theme: { font: "hand", paper: "linear-gradient(180deg,#2b3a80,#161e4a)", ink: "#f4f1e8" },
    links: [
      {
        type: "youtube",
        label: "Promoting for the Exam Prep Tutoring with SAC",
        href: "https://youtu.be/RpxWBqGoR5k?si=Kns5asLYLXxGq4yv",
      },
      {
        type: "youtube",
        label: "Promoting for the 2nd Tutoring event with SAC",
        href: "https://youtu.be/6_zQaEySA4w?si=8hFRSbJgjP5j0biJ",
      },
      {
        type: "instagram",
        label: "Instagram",
        href: "https://www.instagram.com/kusac_tutor?igsh=Y2dpeDd1eW54dGRi",
      },
      {
        type: "drive",
        label: "Course Materials",
        href: "https://drive.google.com/drive/folders/12mRDNO2sLJIiIOlX1gJxaSlzlQNa1yC1?usp=sharing",
      },
    ],
  }),
  project({
    id: "ultimate-lift",
    year: "2025",
    title: "ULTIMATE LIFT",
    logo: ultimateLiftLogo,
    tagline: "Elevator distributor WordPress website",
    mark: "none",
    tags: ["WordPress"],
    // the Ultimate Lift logo: dark navy, white "ULTIMATE" + orange "LIFT",
    // wide squared caps (Michroma)
    theme: { font: "michroma", paper: "#141A3E", ink: "#FFFFFF", accent: "#F36B21" },
    links: [{ type: "site", label: "View Site", href: "https://ultimatelift.co.th/" }],
  }),
];

// "2022–2024" → 2024
const lastYear = (item) => Math.max(...(String(item.year).match(/\d{4}/g) ?? [0]).map(Number));

// Array sort is stable, so same-year entries keep their listed order.
export const shelf = [sectionCD, ...projects.sort((a, b) => lastYear(b) - lastYear(a))];
