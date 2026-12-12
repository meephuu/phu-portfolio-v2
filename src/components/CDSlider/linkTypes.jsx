import { Clapperboard, Download, FileText, Globe, Link as LinkIcon, Mail } from "lucide-react";
import githubLogo from "../../assets/brand/github.svg";
import youtubeLogo from "../../assets/brand/youtube.svg";
import tiktokLogo from "../../assets/brand/tiktok.svg";
import instagramLogo from "../../assets/brand/instagram.svg";
import driveLogo from "../../assets/brand/googledrive.svg";
import linkedinLogo from "../../assets/brand/linkedin.svg";
import facebookLogo from "../../assets/brand/facebook.svg";

// Brand logos are from Simple Icons (simpleicons.org, CC0), one-color SVGs.
// They're drawn as a CSS mask so they take the button's icon color.
const brand = (src) =>
  function BrandIcon({ size }) {
    const mask = `url("${src}") center / contain no-repeat`;
    return (
      <span
        aria-hidden
        className="block"
        style={{ width: size, height: size, background: "currentColor", WebkitMask: mask, mask }}
      />
    );
  };

// One look per kind of link: circle color, icon color, icon.
export const LINK_TYPES = {
  github: { bg: "#1b2a4e", fg: "#ffffff", Icon: brand(githubLogo) },
  youtube: { bg: "#ff0033", fg: "#ffffff", Icon: brand(youtubeLogo) },
  tiktok: { bg: "#000000", fg: "#ffffff", Icon: brand(tiktokLogo), ring: true },
  instagram: {
    bg: "radial-gradient(circle at 30% 107%, #fdf497 0%, #fd5949 45%, #d6249f 60%, #285aeb 90%)",
    fg: "#ffffff",
    Icon: brand(instagramLogo),
  },
  linkedin: { bg: "#0a66c2", fg: "#ffffff", Icon: brand(linkedinLogo) },
  facebook: { bg: "#0866ff", fg: "#ffffff", Icon: brand(facebookLogo) },
  email: { bg: "#ea4335", fg: "#ffffff", Icon: Mail },
  drive: { bg: "#1fa463", fg: "#ffffff", Icon: brand(driveLogo) },
  site: { bg: "#0f8f6a", fg: "#ffffff", Icon: Globe },
  download: { bg: "#f97316", fg: "#ffffff", Icon: Download },
  document: { bg: "#ece6d8", fg: "#1f1b16", Icon: FileText },
  video: { bg: "#7c3aed", fg: "#ffffff", Icon: Clapperboard },
};
export const FALLBACK = { bg: "#3f3f46", fg: "#ffffff", Icon: LinkIcon };
