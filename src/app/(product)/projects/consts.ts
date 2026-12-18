// A square avatar: an image or an emoji on a colored tile. Shared by the
// showcase list, the case study list and the company filter.
export type ProjectIdentity = {
  icon?: string;
  emoji?: string;
  iconBg: string;
  iconSize?: string;
};

// Employers and clients that case studies are written about. The list shows
// these as avatars instead of repeating "@ Company" in every title.
// The order here is the order of the Company menu, top to bottom.
export const companies = {
  github: {
    name: "GitHub",
    icon: "/github.png",
    iconBg: "#000000",
    iconSize: "28px",
  },
  happymachines: {
    name: "HappyMachines",
    icon: "/happymachines.png",
    iconBg: "#f8f3e5",
    iconSize: "28px",
  },
  smartsheet: {
    name: "Smartsheet",
    // Square artwork with its own gradient, so it fills the tile.
    icon: "/smartsheet-mark.svg",
    iconBg: "#3948CD",
    iconSize: "28px",
  },
  "color-health": {
    name: "Color Health",
    icon: "/color.png",
    iconBg: "#ffffff",
    iconSize: "24px",
  },
  endpoint: {
    name: "Endpoint",
    icon: "/endpoint.png",
    iconBg: "#ffffff",
    iconSize: "24px",
  },
  tidal: {
    name: "TIDAL Acupuncture",
    shortName: "Tidal",
    icon: "/projects/tidal/mark.png",
    iconBg: "#082830",
    iconSize: "28px",
  },
} satisfies Record<
  string,
  ProjectIdentity & { name: string; shortName?: string }
>;

export type CompanyKey = keyof typeof companies;

// Short label for the filter chip and menu. The full name stays the
// attribution in articles and in the list's spoken text.
export const companyLabel = (key: CompanyKey): string => {
  const company: { name: string; shortName?: string } = companies[key];
  return company.shortName ?? company.name;
};

export type Project = {
  // Canonical title, including any "@ Company" suffix.
  title: string;
  // Shorter label the list shows on phones, where the full title wraps badly.
  // The post keeps its full title and the list still reads it to screen readers.
  mobileTitle?: string;
  category: string | string[];
  image: string;
  link: string;
  date: string;
  company: CompanyKey;
  hasPassword?: boolean;
  hiddenFromFeatured?: boolean;
  inProgress?: boolean;
  // A short label beside the title when the link isn't what the title alone
  // suggests, like a talk's write-up listed as a case study.
  tag?: string;
};

export const brandingProjects: Project[] = [
  {
    title: "Branding & Digital @ TIDAL Acupuncture",
    company: "tidal",
    category: "Brand Design",
    image: "/projects/tidal/cover.png",
    link: "/projects/posts/tidal",
    date: "December 2023",
    hiddenFromFeatured: true,
  },
];
export const designSystemsProjects: Project[] = [
  {
    title: "Primer Timeline Cleanup @ GitHub",
    company: "github",
    category: "Design Systems",
    image: "/projects/primer-timeline-connector/cover.png",
    link: "/projects/posts/primer-timeline-connector",
    // The post's note names a target release. Update it when the pull request
    // ships.
    date: "Dec 2026",
  },
  {
    title: "Security Alerts Standardization @ GitHub",
    company: "github",
    category: ["Design Systems", "Product"],
    image: "/engagements/shipping-relentlessly/lightning-talk.webp",
    // The write-up of my LGTM talk, so it's tagged as one rather than passed
    // off as a separate article.
    link: "/engagements/posts/shipping-relentlessly",
    tag: "LGTM talk",
    date: "Dec 2026",
  },
  {
    title: "Toolbar Component @ Smartsheet",
    company: "smartsheet",
    category: "Design Systems",
    image: "/projects/toolbar/cover.png",
    link: "/projects/posts/toolbar",
    date: "December 2024",
    hasPassword: true,
    hiddenFromFeatured: true,
  },
  {
    title: "Rearchitecting Themes @ Smartsheet",
    company: "smartsheet",
    category: "Design Systems",
    image: "/projects/theme-refactor/cover.png",
    link: "/projects/posts/theme-refactor",
    date: "June 2024",
    hasPassword: true,
  },
  {
    title: "Dynamic Token Layers @ Endpoint",
    company: "endpoint",
    category: "Design Systems",
    image: "/projects/dynamic-token-layers/cover.png",
    link: "/projects/posts/dynamic-token-layers",
    date: "June 2023",
    hiddenFromFeatured: true,
  },
  {
    title: "Color Palette Parity @ Color Health",
    company: "color-health",
    category: "Design Systems",
    image: "/projects/color-palette-parity/cover.png",
    link: "/projects/posts/color-palette-parity",
    date: "Dec 2022",
  },
];
export const a11yProjects: Project[] = [
  {
    title: "Context for better agentic design",
    mobileTitle: "INCLUSION.md",
    company: "happymachines",
    category: ["AI", "A11y"],
    image: "/projects/inclusion-md/cover.png",
    link: "/projects/posts/inclusion-md",
    date: "May 2026",
  },
  {
    title: "Focus/Keyboard Nav Utilities @ Smartsheet",
    company: "smartsheet",
    category: "A11y",
    image: "/projects/focus-utility/cover.png",
    link: "/projects/posts/focus-utility",
    date: "Nov 2024",
    hiddenFromFeatured: true,
  },
  {
    title: "A11y Audit Program @ Color Health",
    company: "color-health",
    category: "A11y",
    image: "/projects/a11y-kit/cover.png",
    link: "/projects/posts/a11y-kit",
    date: "June 2022",
  },
];
export const otherProjects: Project[] = [
  {
    title: "Reimagining GitHub \u{1F4AD} @ GitHub",
    company: "github",
    category: ["Hackweek", "Product"],
    image: "/projects/reimagining-github/cover.png",
    link: "/projects/posts/reimagining-github",
    date: "Dec 2026",
  },
  {
    title: "EZ Links @ Smartsheet",
    company: "smartsheet",
    category: ["Hackweek", "Product"],
    image: "/projects/ez-links/cover.png",
    link: "/projects/posts/ez-links",
    date: "May 2024",
  },
  {
    title: "Design Review Figma Widget @ Color Health",
    company: "color-health",
    category: "Hackweek",
    image: "/projects/fidget/cover.png",
    link: "/projects/posts/fidget",
    date: "August 2022",
    hiddenFromFeatured: true,
  },
];
export const aiProjects: Project[] = [
  {
    title: "Building thesis.social 💫",
    company: "happymachines",
    category: ["AI", "Product"],
    image: "/thesis.gif",
    link: "/projects/posts/thesis",
    date: "March 2026",
    hasPassword: true,
  },
];
export const productProjects: Project[] = [
  {
    title: "Loading Screen Revamp @ Smartsheet",
    company: "smartsheet",
    category: "Product",
    image: "/projects/loading-screen/cover.png",
    link: "/projects/posts/loading-screen",
    date: "March 2025",
  },
];

// Small side-project/course "showcase" — migrated here from the old
// src/app/page.tsx home page (no longer reachable) since it's projects-
// focused (open-source repos, apps, courses) rather than About-page content.
const UDEMY_ICON_BG = "#ffffff";

type ShowcaseItem = ProjectIdentity & {
  title: string;
  description: string;
  link: string;
  tag: string;
};

// The one big feature above the showcase rows: the AI × design lab that now
// holds the experimental agentic projects (AgentCorp, Thesis, INCLUSION.md).
export const showcaseFeature = {
  name: "HappyMachines",
  pitch: "experiments from my ai x design lab",
  cta: "happymachines.xyz",
  href: "https://happymachines.xyz/",
};

export const showcaseItems: ShowcaseItem[] = [
  {
    title: "ListRocket",
    description: "Gift exchange app",
    link: "https://listrocket.app",
    icon: "/listrocket-glass-rocket.png",
    iconSize: "26px",
    iconBg: "#0b0b0b",
    tag: "Live",
  },
  {
    title: "Scramb",
    description: "Global daily word puzzle game",
    link: "https://www.scramb.io/",
    icon: "/scramb-egg.svg",
    iconSize: "20px",
    iconBg: "#f9cb80",
    tag: "Live",
  },
  {
    title: "HTML/CSS Bootcamp",
    description: "Udemy course w/ Colt Steele",
    link: "https://www.udemy.com/course/html-and-css-bootcamp",
    icon: "/udemy.png",
    iconBg: UDEMY_ICON_BG,
    tag: "Live",
  },
  {
    title: "Typescript Course",
    description: "Udemy course w/ Colt Steele",
    link: "https://www.udemy.com/course/learn-typescript",
    icon: "/udemy.png",
    iconBg: UDEMY_ICON_BG,
    tag: "Live",
  },
];
