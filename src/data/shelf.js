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
// theme.bar:   optional color for the small bar beside "PROJECT · year" in the
//              detail panel and beside the title on the Projects cards
//              (default: theme.paper)
// theme.titleScale: optional size multiplier for the title on the spine + cover
// mark:        "wave" | "circle" | "star" | "dot" | "none"
// description: short text shown in the detail panel
// photos:      image URLs for the detail slideshow (one big photo at a time)
// photoLayout: optional "row" to show all photos side by side instead
// videos:      optional [{ title, href, duration, date, thumb }]: the detail
//              panel then shows the description, and under it the photos
//              beside the videos (thumbnail cards, stacked)
// photoFit:    optional "cover" so the slideshow crops every photo to fill
//              the same frame instead of showing the whole photo with
//              blurred bars beside it
// photoFocus:  optional "top" so the Projects card shows the top of the first
//              photo instead of its middle (for tall screenshots)
// links:       buttons under the × in the detail panel, [{ type, label, href }]
//              type: see LINK_TYPES in src/components/CDSlider/linkTypes.jsx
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
import togethrHome from "../assets/projects/togethr/home.webp";
import togethrSearch from "../assets/projects/togethr/search.webp";
import togethrProvider from "../assets/projects/togethr/provider.webp";
import togethrTeam from "../assets/projects/togethr/team.webp";
import daylightLogo from "../assets/logos/daylight.png";
import daylightHome from "../assets/projects/daylight/home.webp";
import daylightMusic from "../assets/projects/daylight/music.webp";
import daylightCalendar from "../assets/projects/daylight/calendar.webp";
import daylightNotes from "../assets/projects/daylight/notes.webp";
import daylightTasks from "../assets/projects/daylight/tasks.webp";
import munchyLogo from "../assets/logos/munchy.png";
import handheldLogo from "../assets/logos/handheld.png";
import handheldHome from "../assets/projects/handheld/home.webp";
import handheldEnchanted from "../assets/projects/handheld/enchanted.webp";
import handheldAirDraw from "../assets/projects/handheld/air-draw.webp";
import cloudIrDashboard from "../assets/projects/cloud-ir-remote/dashboard.webp";
import cloudIrRealLife from "../assets/projects/cloud-ir-remote/real-life.webp";
import cloudIrWiring from "../assets/projects/cloud-ir-remote/wiring.webp";
import cloudIrDemoSetup from "../assets/projects/cloud-ir-remote/demo-setup.webp";
import munchyHome from "../assets/projects/munchy/home.webp";
import munchyBiteCheck from "../assets/projects/munchy/bite-check.webp";
import munchyGuest from "../assets/projects/munchy/guest.webp";
import munchyProgress from "../assets/projects/munchy/progress.webp";
import githubWrappedLogo from "../assets/logos/github-wrapped.png";
import githubWrappedHome from "../assets/projects/github-wrapped/home.webp";
import githubWrappedYear from "../assets/projects/github-wrapped/year.webp";
import githubWrappedRhythm from "../assets/projects/github-wrapped/rhythm.webp";
import spCampaignLogo from "../assets/logos/sp-campaign.png";
import spCampaignStrategy from "../assets/projects/sp-campaign/strategy.webp";
import spCampaignTiktok from "../assets/projects/sp-campaign/tiktok.webp";
import spCampaignCertificate from "../assets/projects/sp-campaign/certificate.webp";
import synesisLogo from "../assets/logos/synesis.png";
import synesisAbout from "../assets/projects/synesis/about.webp";
import synesisValues from "../assets/projects/synesis/values.webp";
import wonderWillLogo from "../assets/logos/wonder-will.png";
import wonderWillHome from "../assets/projects/wonder-will/home.webp";
import wonderWillModels from "../assets/projects/wonder-will/models.webp";
import wonderWillInstalls from "../assets/projects/wonder-will/installs.webp";
import growthLogo from "../assets/logos/growth.png";
import growthLanding from "../assets/projects/growth/landing.webp";
import growthBoard from "../assets/projects/growth/board.webp";
import growthLogin from "../assets/projects/growth/login.webp";
import feCampLogo from "../assets/logos/fe-camp.png";
import feCampLanding from "../assets/projects/fe-camp-lms/landing.webp";
import feCampClassroom from "../assets/projects/fe-camp-lms/classroom.webp";
import feCampSubject from "../assets/projects/fe-camp-lms/subject.webp";
import feCampAskVck from "../assets/projects/fe-camp-lms/ask-vck.webp";
import ultimateLiftLogo from "../assets/logos/ultimate-lift.png";
import ultimateLiftHome from "../assets/projects/ultimate-lift/home.webp";
import ultimateLiftDesigner from "../assets/projects/ultimate-lift/designer.webp";
import cloudIrRemoteLogo from "../assets/logos/cloud-ir-remote.svg";
import socketChatLogo from "../assets/logos/socket-chat.svg";
import socketChatChat from "../assets/projects/socket-chat/chat.webp";
import socketChatConnect from "../assets/projects/socket-chat/connect.webp";
import ronaldoLogo from "../assets/logos/ronaldo.png";
import ronaldoTitle from "../assets/projects/ronaldo-in-the-box/title.webp";
import ronaldoLevels from "../assets/projects/ronaldo-in-the-box/levels.webp";
import ronaldoGameplay from "../assets/projects/ronaldo-in-the-box/gameplay.webp";
import fpgaVideoLogo from "../assets/logos/fpga-video.png";
import fpgaVideoRig from "../assets/projects/fpga-video/rig.webp";
import fpgaVideoLiveFeed from "../assets/projects/fpga-video/live-feed.webp";
import fpgaVideoDiagram from "../assets/projects/fpga-video/diagram.webp";
import kusacLogo from "../assets/logos/kusac.png";
import kusacPresenting from "../assets/projects/kusac-it/presenting.webp";
import kusacClub from "../assets/projects/kusac-it/club.webp";
import kusacMediaDesk from "../assets/projects/kusac-it/media-desk.webp";
import kusacCamp from "../assets/projects/kusac-it/camp.webp";
import kusacFuncamp from "../assets/projects/kusac-it/funcamp.webp";
import kusacVideoFuncamp19 from "../assets/projects/kusac-it/video-funcamp-19.webp";
import kusacVideoFuncamp18 from "../assets/projects/kusac-it/video-funcamp-18.webp";
import tutoringSacLogo from "../assets/logos/tutoring-sac.png";
import tutoringTeaching from "../assets/projects/tutoring-sac/photo-1.webp";
import tutoringClass from "../assets/projects/tutoring-sac/photo-2.webp";
import tutoringSession1 from "../assets/projects/tutoring-sac/session-1.webp";
import tutoringSession2 from "../assets/projects/tutoring-sac/session-2.webp";
import tutoringVideoExamPrep from "../assets/projects/tutoring-sac/video-exam-prep.webp";
import tutoringVideo2ndEvent from "../assets/projects/tutoring-sac/video-2nd-event.webp";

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
  title: "Projects & Experience", // one size on the spine (a subtitle prints smaller)
  year: "phu.",
  mark: "none", // no icon on this spine
  tags: ["Projects", "Experience", "Index"],
  theme: { font: work.cover.font, paper: work.cover.paper, ink: work.cover.ink },
};

const projects = [
  project({
    id: "munchy",
    year: "2026",
    title: "Munchy",
    logo: munchyLogo,
    photos: [munchyHome, munchyBiteCheck, munchyGuest, munchyProgress],
    tagline: "Eating coach web app that reads nutrition from your dish",
    description:
      "Munchy is an eating coach web app: type any dish in Thai or English to get its calories and macros, then log meals, follow your week and see what fits next. An LLM only splits the text into ingredients; the numbers come from my own nutrition database, built from Thai and USDA food tables.",
    mark: "star",
    tags: ["Next.js", "TypeScript", "Supabase", "Python", "FastAPI"],
    links: [{ type: "github", label: "GitHub", href: "https://github.com/meephuu/munchy" }],
    // Munchy's own site: dark green on cream, Climate Crisis
    theme: { font: "climate", paper: "#F7F2EA", ink: "#1D5C3A", bar: "#1D5C3A" },
  }),
  project({
    id: "togethr",
    year: "2026",
    title: "Togethr",
    logo: togethrLogo,
    photos: [togethrHome, togethrSearch, togethrProvider, togethrTeam],
    tagline: "Travel companion matchmaking web app",
    description:
      "Togethr is a web app that matches travellers with local guides. Guides publish services and open time slots, travellers search and book them, and both sides are notified as each request is accepted or rejected. Built by a team of eight for a Software Engineering course.",
    mark: "circle",
    tags: ["React", "Node.js", "Express", "PostgreSQL", "Prisma", "Tailwind CSS"],
    // Togethr logo: white + its very dark blue, Unbounded; bar in the logo's bright blue
    theme: { font: "unbounded", paper: "#FFFFFF", ink: "#22263F", bar: "#155DFC" },
    links: [{ type: "github", label: "GitHub", href: "https://github.com/meephuu/togethr-frontend" }],
  }),
  project({
    id: "daylight",
    year: "2026",
    title: "Daylight",
    logo: daylightLogo,
    photos: [daylightHome, daylightMusic, daylightCalendar, daylightNotes, daylightTasks],
    tagline: "Personal productivity dashboard desktop app",
    description:
      "Daylight is a personal dashboard for Windows that brings tasks, calendar, notes, habits, training, expenses and a weekly review into one app. Behind it is a live sky that follows the real time of day, with glass panels on top, and all data stays offline on your computer.",
    mark: "circle",
    tags: ["React", "Next.js", "Tauri", "SQLite", "Tailwind CSS"],
    // Daylight's dusk gradient (navy → purple → peach), white Sora
    theme: {
      font: "sora",
      paper: "linear-gradient(180deg,#29387f 0%,#8b5b9e 57%,#f59e69 100%)",
      ink: "#FFFFFF",
    },
    links: [
      { type: "site", label: "Download Daylight", href: "https://daylight-personal-dashboard.vercel.app/" },
      { type: "github", label: "GitHub", href: "https://github.com/meephuu/daylight" },
    ],
  }),
  project({
    id: "fe-camp-lms",
    year: "2025–2026",
    kind: "experience",
    title: "LMS of FE Camp 19th",
    logo: feCampLogo,
    photos: [feCampSubject, feCampClassroom, feCampLanding, feCampAskVck],
    tagline: "Learning management system for Chulalongkorn Educational Camp",
    description:
      "An iPad-first learning management system for the 19th Chulalongkorn Educational Camp, used by over 300 campers for schedules, class materials and QR check-ins, with role-based tools for staff. As part of the camp's IT team, I built frontend pages in Next.js and Tailwind CSS on a Spring Boot backend.",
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
    photos: [handheldAirDraw, handheldEnchanted, handheldHome],
    tagline: "Browser games you play with hand gestures",
    description:
      "Handheld is a set of browser games you play with your hands through the camera, from slicing fruit to casting spells. Hand tracking runs on your device, so there is nothing to install and the video stays private.",
    mark: "circle",
    tags: ["JavaScript", "MediaPipe"],
    links: [
      { type: "site", label: "View Site", href: "https://meephuu.github.io/handheld/" },
      { type: "github", label: "GitHub", href: "https://github.com/meephuu/handheld" },
    ],
    // Handheld's site: black with a faint grid, purple text, Schibsted Grotesk
    theme: {
      font: "schibsted",
      paper:
        "linear-gradient(rgba(255,255,255,.07) 1px, transparent 1px) 0 0 / 14px 14px, linear-gradient(90deg, rgba(255,255,255,.07) 1px, transparent 1px) 0 0 / 14px 14px, #050505",
      ink: "#A48CFF",
      bar: "#A48CFF",
    },
  }),
  project({
    id: "cloud-ir-remote",
    year: "2026",
    title: "Cloud IR Remote",
    logo: cloudIrRemoteLogo,
    photos: [cloudIrDemoSetup, cloudIrWiring, cloudIrRealLife, cloudIrDashboard],
    tagline: "Cloud-controlled IR remote with room sensors",
    description:
      "Cloud IR Remote lets a website control any device that has an infrared remote. It learns a button from the real remote, replays it on demand, and turns the air-con on by itself when the room gets too warm, even without Wi-Fi. Built by a team of two for an embedded systems lab; I built the ESP32-S3 Wi-Fi bridge, the Firebase database and the React website.",
    mark: "wave",
    tags: ["React", "Firebase", "ESP32", "STM32", "C++"],
    links: [
      { type: "github", label: "GitHub", href: "https://github.com/meephuu/cloud-ir-remote" },
      {
        type: "document",
        label: "Project Report",
        href: "https://drive.google.com/file/d/1gNi2UDzLWwFmQ8qQYuYOaGaZI1LC7KNV/view?usp=sharing",
      },
    ],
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
    // from the old site: the title screen, a frame of its gameplay video and
    // the level select
    photos: [ronaldoTitle, ronaldoGameplay, ronaldoLevels],
    tagline: "JavaFX Sokoban-style puzzle game",
    description:
      "Ronaldo In The Box is a Sokoban-style puzzle game where you step into, out of and nest open-sided boxes to clear a path to the exit. I built it in Java and JavaFX, with object-oriented game pieces, collision handling, sound effects and an undo and restart system that keeps snapshots of the board.",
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
    // the RTL schematic, the board running a test pattern, the live camera
    // feed on the VGA monitor (both frames from the old site's videos)
    photos: [fpgaVideoDiagram, fpgaVideoRig, fpgaVideoLiveFeed],
    tagline: "Basys 3 FPGA hardware design project",
    description:
      "A video pipeline in hardware: a Basys 3 FPGA captures live video from an OV7670 camera and shows it on a 640×480, 60 Hz VGA display, with filters picked by the board's switches. Written in Verilog, it runs on three clocks joined by dual-port block RAM, so frames never tear. I built it end to end, from setting up the camera over SCCB to pixel capture, VGA timing and the filters.",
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
    // the home page and two story slides (in story order), cropped to the
    // page's centre column
    photos: [githubWrappedHome, githubWrappedYear, githubWrappedRhythm],
    photoLayout: "row",
    photoFocus: "top",
    tagline: "Your GitHub year in review, told as a story",
    description:
      "GitHub Wrapped turns anyone's year on GitHub into a tap-through story: contributions, longest streak, coding rhythm, top languages, favourite repos and a dev personality, ending on a summary card you can save as an image. Sign in with GitHub to include your private activity; the token stays in an encrypted cookie and nothing is stored in a database.",
    mark: "dot",
    tags: ["Next.js", "React", "TypeScript"],
    links: [
      { type: "site", label: "View Site", href: "https://gh-dev-wrapped.vercel.app/" },
      { type: "github", label: "GitHub", href: "https://github.com/meephuu/github-wrapped" },
    ],
    // GitHub Wrapped site: near-black, "GitHub" cream + "Wrapped" amber, Bricolage Grotesque
    theme: { font: "bricolage-xb", paper: "#04060A", ink: "#FBF1E1", accent: "#F9B12A", bar: "#F9B12A" },
  }),
  project({
    id: "socket-chat",
    year: "2026",
    title: "Socket Chat",
    logo: socketChatLogo,
    photos: [socketChatChat, socketChatConnect],
    tagline: "Real-time chat app over sockets",
    description:
      "Socket Chat is a desktop chat app built on plain TCP sockets, with private messages, group rooms, file sharing and AI tools for summaries, translation and mood. Built by a team of four for a Computer Network course.",
    mark: "wave",
    tags: ["Python", "Tkinter", "TCP Sockets", "Gemini API"],
    links: [
      { type: "github", label: "GitHub", href: "https://github.com/TanakritEuro/comnet-socket-chat" },
    ],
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
    photos: [growthBoard, growthLanding, growthLogin],
    tagline: "Game-style task management web app",
    description:
      "Growth turns a to-do list into a game: you move tasks across a To Do, In Progress and Completed board, and each finished task earns a seed to plant in your own little garden. I built it end to end as my high school senior project, with a drag-and-drop frontend in JavaScript and Bootstrap, and a PHP and MySQL backend for accounts and task tracking.",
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
    // the first two from the old site; the last captured from the live site
    photos: [wonderWillHome, wonderWillModels, wonderWillInstalls],
    tagline: "Waste incinerator company WordPress website",
    description:
      "A WordPress website for Wonder Will, a Thai company that makes incinerators that burn waste as their own fuel, with no electricity, gas or oil.",
    mark: "wave",
    tags: ["WordPress"],
    // Wonder Will site: its green on white, Racing Sans One
    theme: { font: "racing", paper: "#FFFFFF", ink: "#4E9A2C", bar: "#4E9A2C" },
    links: [{ type: "site", label: "View Site", href: "https://wonderwill.co.th/" }],
  }),
  project({
    id: "sp-campaign",
    year: "2026",
    kind: "experience",
    title: "S&P Marketing Campaign",
    logo: spCampaignLogo,
    // from the old site: a slide of the pitch deck, the certificate, the team's TikTok
    photos: [spCampaignStrategy, spCampaignCertificate, spCampaignTiktok],
    tagline: "Business and marketing case competition",
    description:
      "For S&P's \"Crack The Cake\" competition, our team pitched \"Everyday Cake\" to win over Gen Z: mini sizes, new packaging and healthier options in convenience stores, backed by a TikTok-led social media plan.",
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
    photos: [synesisAbout, synesisValues],
    tagline: "Recruitment agency WordPress website",
    description:
      "A WordPress website for Synesis Development, a staffing agency, that presents its values, services and corporate clients.",
    mark: "none",
    tags: ["WordPress"],
    // Synesis site: white on its orange, DM Sans
    theme: { font: "dmsans", paper: "#CC7622", ink: "#FFFFFF" },
    links: [{ type: "site", label: "View Site", href: "https://synesis.co.th/" }],
  }),
  project({
    id: "kusac-it",
    year: "2022–2024",
    kind: "experience",
    title: "Head of IT & Multimedia (KUS Academic Club)",
    logo: kusacLogo,
    photos: [kusacPresenting, kusacClub, kusacMediaDesk, kusacCamp, kusacFuncamp],
    photoFit: "cover",
    tagline: "Camp web app, video editing and graphic design",
    description:
      "KUSAC is a club that offers numerous activities, allowing me to develop myself in various ways. I was a part of this club from 10th grade up to 12th and held the position of Head of the IT/Multimedia Department. I took part in a wide range of club activities throughout the year, including organizing overnight camps, day camps, Science Day booths, selling food at the annual school fair, and arranging midterm tutoring sessions.",
    // shown instead of `description` on phones
    shortDescription:
      "Head of the IT/Multimedia Department from 10th to 12th grade, helping run camps, Science Day booths and tutoring sessions.",
    spine: "KUSAC IT & MEDIA",
    mark: "dot",
    tags: ["Graphic Design", "Video Editing"],
    // the KUSAC logo: its blue on white, geometric sans (Montserrat SemiBold)
    theme: { font: "montserrat", paper: "#FFFFFF", ink: "#2C5BEA" },
    // the two Funcamp videos from the old site, beside the slideshow
    videos: [
      {
        title: "KUSAC Funcamp 19 | Once upon a game",
        href: "https://youtu.be/jnW2UDJYv4E?si=Uml4nm0-3mDFZ6kL",
        duration: "9:36",
        date: "24 Feb 2024",
        thumb: kusacVideoFuncamp19,
      },
      {
        title: "KUSAC Funcamp 18 | Fast and Future",
        href: "https://youtu.be/sWwIu_uaoAs?si=5_W8vSJ81O4zo9wr",
        duration: "7:48",
        date: "24 Feb 2023",
        thumb: kusacVideoFuncamp18,
      },
    ],
    links: [
      {
        type: "facebook",
        label: "Facebook",
        href: "https://www.facebook.com/kusacacademicclub",
      },
      {
        type: "youtube",
        label: "My Works",
        href: "https://youtube.com/playlist?list=PLU4XO0hcoL8E&si=GUOEnfnaZqN8nN-I",
      },
    ],
  }),
  project({
    id: "tutoring-sac",
    year: "2023",
    kind: "experience",
    title: "Tutoring with SAC Exam Preparation Event",
    logo: tutoringSacLogo,
    photos: [tutoringTeaching, tutoringClass, tutoringSession1, tutoringSession2],
    photoFit: "cover",
    tagline: "Head organizer for KUS Academic Club",
    description:
      "“Tutoring with SAC” is a KUSAC event that helps 9th graders prepare for their Mathematics and Science exams. As Head Organizer (Vice President of Activities), I planned the schedule and curriculum and prepared the slides, practice problems and study materials. Sessions had live lab demos, take-home exercises and Kahoot! quizzes. I also taught the Science sessions and made the promo videos, for 35 students per subject.",
    // shown instead of `description` on phones
    shortDescription:
      "Head organizer of a KUSAC exam-prep event for 9th graders: I planned the curriculum, taught Science and made the promo videos.",
    spine: "tutoring with SAC",
    mark: "star",
    tags: ["Event Organizer", "Media"],
    // navy "ติวสอบ" poster
    theme: { font: "hand", paper: "linear-gradient(180deg,#2b3a80,#161e4a)", ink: "#f4f1e8" },
    // the old site's two promo videos, beside the slideshow
    videos: [
      {
        title: "Promoting for the Exam Prep Tutoring with SAC 📚",
        href: "https://youtu.be/RpxWBqGoR5k?si=Kns5asLYLXxGq4yv",
        duration: "4:35",
        date: "28 Jun 2024",
        thumb: tutoringVideoExamPrep,
      },
      {
        title: "Promoting for the 2nd Tutoring event with SAC 🛩️",
        href: "https://youtu.be/6_zQaEySA4w?si=8hFRSbJgjP5j0biJ",
        duration: "2:06",
        date: "29 Aug 2023",
        thumb: tutoringVideo2ndEvent,
      },
    ],
    links: [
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
    photos: [ultimateLiftHome, ultimateLiftDesigner],
    tagline: "Elevator distributor WordPress website",
    description:
      "A WordPress catalog website for Ultimate Lift, an elevator distributor. I took it over mid-build and finished it for launch: fixing the remaining issues, adding the final content and making it responsive.",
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
