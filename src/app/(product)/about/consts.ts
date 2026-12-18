// Career/education/publication data — migrated here from the old
// src/app/page.tsx home page, which is no longer reachable now that every
// cartridge on the boot screen routes straight to a sub-route.

import { companies, type CompanyKey } from "../projects/consts";

// Logo tiles reuse the Projects avatars (same fill, same artwork size) for
// companies that appear there, so a company looks the same on every page.
const avatarOf = (key: CompanyKey) => ({
  logo: companies[key].icon,
  logoBg: companies[key].iconBg,
  logoSize: companies[key].iconSize,
});

// Past employers without a Projects avatar. Their logos are drawn for a
// white background, so the tile is white and the artwork matches Endpoint's.
const WHITE_TILE = { logoBg: "#ffffff", logoSize: "24px" };

export const experience = [
  {
    company: "GitHub",
    role: "Senior Design Engineer",
    period: "Nov 2025 – Present",
    ...avatarOf("github"),
    current: true,
  },
  {
    company: "Smartsheet",
    role: "Senior Design Technologist II",
    period: "Feb 2024 – Oct 2025",
    ...avatarOf("smartsheet"),
  },
  {
    company: "Endpoint",
    role: "Senior Design Technologist",
    period: "May 2023 – Feb 2024",
    ...avatarOf("endpoint"),
    // The logo is a blue-grey badge. Filling the tile with its own color (as
    // sampled from the artwork) lets it read as a full tile, not a white one.
    logoBg: "#393e52",
  },
  {
    company: "Color",
    role: "Design Technologist",
    period: "Dec 2021 – Mar 2023",
    ...avatarOf("color-health"),
  },
  {
    company: "Linus Health",
    role: "UX Engineer",
    period: "May 2021 – Dec 2021",
    logo: "/linus.png",
    ...WHITE_TILE,
    // A tightly cropped "L" looks heavy at the tile's usual size, so it stays
    // small and centered with room around it.
    logoSize: "18px",
  },
  {
    company: "Charter Healthcare",
    role: "UX Engineer",
    period: "May 2020 – May 2021",
    logo: "/charter.png",
    ...WHITE_TILE,
  },
  {
    company: "TheraMind",
    role: "UX Engineer",
    period: "Dec 2019 – May 2020",
    logo: "/theramind.png",
    ...WHITE_TILE,
  },
];

export const otherExperience = [
  {
    company: "HappyMachines",
    role: "Experimental Design Engineer",
    period: "Jan 2026 – Present",
    ...avatarOf("happymachines"),
    logoAlt: "HappyMachines logo",
    current: true,
  },
];

export const education = [
  {
    program: "B.S. - Neuroscience",
    institution: "Westmont",
    note: "Dean's Scholarship",
    logo: "/westmont.png",
  },
  {
    program: "Social Entrepreneurship",
    institution: "Westmont",
    note: "C.S.E. Scholarship",
    logo: "/westmont.png",
  },
];

export const honors = [
  {
    title: "Hackathon: Merge Award Winner",
    org: "GitHub",
    date: "Dec 2025",
  },
  {
    title: "Hackathon: A11y & Inclusion Award Winner",
    org: "Color",
    date: "Aug 2022",
  },
];

export const publications = [
  {
    title: "The Need for INCLUSION.md",
    publisher: "Designsystem.news",
    date: "May 2026",
    tag: "Tech",
    link: "https://designsystems.news/#:~:text=The%20need%20for%20INCLUSION.md",
  },
  {
    title:
      "We Used UX Research After an Accessibility Audit. Here's What Happened.",
    publisher: "Human Centered",
    date: "Dec 2022",
    tag: "Tech",
    link: "https://medium.com/color-research-design/we-used-ux-research-after-an-accessibility-audit-heres-what-happened-e84ac05ae20a",
  },
  {
    title: "Making Tech Products More Accessible in 5 Simple Steps",
    publisher: "Human Centered",
    date: "May 2022",
    tag: "Tech",
    link: "https://medium.com/color-research-design/making-tech-products-accessible-in-5-simple-steps-4dd09c1ceff4",
  },
  {
    title:
      "The Role of the Insula in Classical and Dissociative PTSD: A Double Case Study",
    publisher: "Neurocase",
    date: "Apr 2022",
    tag: "Neuroscience",
    link: "https://pubmed.ncbi.nlm.nih.gov/35452340/",
  },
  {
    title:
      "Assessment of multiple salivary biomarkers during rTMS treatment for major depression",
    publisher: "Psychiatry Research",
    date: "June 2021",
    tag: "Neuroscience",
    link: "https://pubmed.ncbi.nlm.nih.gov/34144510/",
  },
  {
    title:
      "Treating dissociative PTSD presenting as a functional movement disorder with TMS",
    publisher: "Neurological Sciences",
    date: "May 2020",
    tag: "Neuroscience",
    link: "https://pubmed.ncbi.nlm.nih.gov/32358703/",
  },
];
