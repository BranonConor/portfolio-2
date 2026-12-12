export const brandingProjects = [
  {
    title: "Branding & Digital @ TIDAL Acupuncture",
    category: "Brand Design",
    image: "/projects/tidal/cover.png",
    link: "/projects/posts/tidal",
    date: "December 2023",
    hiddenFromFeatured: true,
  },
];
export const designSystemsProjects = [
  {
    title: "Toolbar Component @ Smartsheet",
    category: "Design Systems",
    image: "/projects/toolbar/cover.png",
    link: "/projects/posts/toolbar",
    date: "December 2024",
    hasPassword: true,
    hiddenFromFeatured: true,
  },
  {
    title: "Rearchitecting Themes @ Smartsheet",
    category: "Design Systems",
    image: "/projects/theme-refactor/cover.png",
    link: "/projects/posts/theme-refactor",
    date: "June 2024",
    hasPassword: true,
  },
  {
    title: "Dynamic Token Layers @ Endpoint",
    category: "Design Systems",
    image: "/projects/dynamic-token-layers/cover.png",
    link: "/projects/posts/dynamic-token-layers",
    date: "June 2023",
    hiddenFromFeatured: true,
  },
  {
    title: "Color Palette Parity @ Color Health",
    category: "Design Systems",
    image: "/projects/color-palette-parity/cover.png",
    link: "/projects/posts/color-palette-parity",
    date: "Dec 2022",
  },
];
export const a11yProjects = [
  {
    title: "INCLUSION.md 💜 - Building Better w/ AI",
    category: ["Side Projects", "A11y"],
    image: "/projects/inclusion-md/cover.png",
    link: "/projects/posts/inclusion-md",
    date: "May 2026",
  },
  {
    title: "Focus/Keyboard Nav Utilities @ Smartsheet",
    category: "A11y",
    image: "/projects/focus-utility/cover.png",
    link: "/projects/posts/focus-utility",
    date: "Nov 2024",
    hiddenFromFeatured: true,
  },
  {
    title: "A11y Audit Program @ Color Health",
    category: "A11y",
    image: "/projects/a11y-kit/cover.png",
    link: "/projects/posts/a11y-kit",
    date: "June 2022",
  },
];
export const otherProjects = [
  {
    title: "Reimagining GitHub \u{1F4AD} @ GitHub",
    category: ["Hackweek", "Product"],
    image: "/projects/reimagining-github/cover.png",
    link: "/projects/posts/reimagining-github",
    date: "December 2025",
  },
  {
    title: "EZ Links @ Smartsheet",
    category: ["Hackweek", "Product"],
    image: "/projects/ez-links/cover.png",
    link: "/projects/posts/ez-links",
    date: "May 2024",
  },
  {
    title: "Design Review Figma Widget @ Color Health",
    category: "Hackweek",
    image: "/projects/fidget/cover.png",
    link: "/projects/posts/fidget",
    date: "August 2022",
    hiddenFromFeatured: true,
  },
];
export const sideProjects = [
  {
    title: "Building thesis.social 💫",
    category: ["Side Projects", "Product"],
    image: "/thesis.gif",
    link: "/projects/posts/thesis",
    date: "March 2026",
    hasPassword: true,
  },
];
export const productProjects = [
  {
    title: "Loading Screen Revamp @ Smartsheet",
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

export const showcaseItems = [
  {
    title: "AgentCorp",
    description: "A virtual office for AI coding agents",
    link: "https://github.com/BranonConor/agentcorp",
    icon: "/logos/github.svg",
    iconSize: "30px",
    iconBg: "#ffffff",
    tag: "GitHub",
  },
  {
    title: "Thesis",
    description: "AI-assisted knowledge network",
    link: "https://thesis.social",
    icon: "/thesis.png",
    iconBg: "#2b2b2b",
    tag: "Live",
  },
  {
    title: "INCLUSION.md",
    description: "Context for inclusive AI design",
    link: "https://github.com/BranonConor/inclusion.md",
    emoji: "💜",
    iconBg: "#000000",
    tag: "Live",
  },
  {
    title: "ListRocket",
    description: "Collaborative event planning app",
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
