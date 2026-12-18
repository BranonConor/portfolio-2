"use client";

import {
  Flex,
  Text,
  Box,
  Link as ChakraLink,
  VisuallyHidden,
  visuallyHiddenStyle,
} from "@chakra-ui/react";
import { ExternalLinkIcon } from "@chakra-ui/icons";
import { PageWrapper } from "@/components/PageWrapper";
import { PageHeading } from "@/components/PageHeading";
import { RetroCard } from "@/components/RetroCard";
import { RetroFilterMenu } from "@/components/RetroFilterMenu";
import { RetroFilterPill } from "@/components/RetroFilterPill";
import { PROJECTS_CHIP_PADDING_X } from "@/components/retroChip";
import { ProjectAvatar } from "@/components/ProjectAvatar";
import { HappyMachinesFeature } from "@/components/HappyMachinesFeature";
import { SectionHeading } from "@/components/SectionHeading";
import { TopLevelListItem } from "@/components/TopLevelListItem";
import {
  brandingProjects,
  designSystemsProjects,
  a11yProjects,
  otherProjects,
  productProjects,
  aiProjects,
  showcaseItems,
  showcaseFeature,
  companies,
  companyLabel,
  type CompanyKey,
  type Project,
} from "./consts";
import { Fragment, useState } from "react";

const categories = [
  { key: "featured", label: "Featured" },
  { key: "AI", label: "AI" },
  { key: "Design Systems", label: "Design Systems" },
  { key: "Product", label: "Product" },
  { key: "A11y", label: "Accessibility" },
  { key: "Brand Design", label: "Brand Design" },
  { key: "Hackweek", label: "Hackweek" },
];

const MONTHS: Record<string, number> = {
  jan: 0,
  january: 0,
  feb: 1,
  february: 1,
  mar: 2,
  march: 2,
  apr: 3,
  april: 3,
  may: 4,
  jun: 5,
  june: 5,
  jul: 6,
  july: 6,
  aug: 7,
  august: 7,
  sep: 8,
  sept: 8,
  september: 8,
  oct: 9,
  october: 9,
  nov: 10,
  november: 10,
  dec: 11,
  december: 11,
};

// Safari/JSC's `new Date("December 2025")` returns Invalid Date, which breaks
// chronological sorting in mobile Safari. Parse "Month YYYY" / "Mon YYYY"
// strings manually for cross-browser consistency.
const parseProjectDate = (input: string): number => {
  const match = input.trim().match(/^([A-Za-z]+)\s+(\d{4})$/);
  if (match) {
    const month = MONTHS[match[1].toLowerCase()];
    const year = Number(match[2]);
    if (month !== undefined && !Number.isNaN(year)) {
      return new Date(year, month, 1).getTime();
    }
  }
  const fallback = new Date(input).getTime();
  return Number.isNaN(fallback) ? 0 : fallback;
};

const allProjects: Project[] = [
  ...aiProjects,
  ...designSystemsProjects,
  ...productProjects,
  ...a11yProjects,
  ...otherProjects,
  ...brandingProjects,
].sort((a, b) => parseProjectDate(b.date) - parseProjectDate(a.date));

// Menu order is the order companies are declared in consts.
const companyKeys = Object.keys(companies) as CompanyKey[];

const inCategory = (project: Project, filter: string) =>
  filter === "featured" ||
  (Array.isArray(project.category)
    ? project.category.includes(filter)
    : project.category === filter);

// "@ Company" is redundant next to the company's avatar, so the list drops it.
// The canonical title stays untouched in consts and on the post itself.
const listTitle = (project: Project) => {
  const suffix = ` @ ${companies[project.company].name}`;
  return project.title.endsWith(suffix)
    ? project.title.slice(0, -suffix.length)
    : project.title;
};

export default function Projects() {
  const [currentFilter, setCurrentFilter] = useState("featured");
  const [company, setCompany] = useState<CompanyKey | "">("");

  // Featured hides some older work. Picking a company is a deliberate ask for
  // that company's work, so it shows everything for them, hidden or not.
  const filteredProjects = allProjects.filter(
    (project) =>
      inCategory(project, currentFilter) &&
      (company
        ? project.company === company
        : currentFilter !== "featured" || !project.hiddenFromFeatured),
  );

  const companyOptions = companyKeys.map((key) => ({
    value: key,
    label: companyLabel(key),
    count: allProjects.filter(
      (project) => project.company === key && inCategory(project, currentFilter),
    ).length,
    icon: <ProjectAvatar {...companies[key]} size={20} />,
  }));

  const categoryLabel =
    categories.find((cat) => cat.key === currentFilter)?.label ?? currentFilter;
  const companyName = company ? companyLabel(company) : "";
  const countText = `${filteredProjects.length} ${
    filteredProjects.length === 1 ? "case study" : "case studies"
  }`;

  return (
    <PageWrapper>
      <Flex
        flexDirection="column"
        width="100%"
        alignItems="flex-start"
        justifyContent="flex-start"
      >
        <RetroCard pb={5}>
          <Box p={5} pb={3} borderBottom="2px solid" borderBottomColor="brand.border">
            <PageHeading title="Projects" subtitle="Cool things I've worked on." />
          </Box>

          <SectionHeading title="Showcase" color="#da70d6" mx={5} mt={5} />
          <Box mx={5} mb={3}>
            <HappyMachinesFeature {...showcaseFeature} />
          </Box>
          <Flex
            flexDirection="column"
            gap={0}
            mx={5}
            sx={{
              "& > *:first-of-type::after": { display: "none" },
              "& > *:hover + *::after": { transform: "scaleX(0)" },
            }}
          >
            {showcaseItems.map((item) => (
              <ChakraLink
                key={item.title}
                href={item.link}
                isExternal
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                gap={3}
                position="relative"
                paddingY={2.5}
                paddingX={3}
                borderRadius="10px"
                border="2px solid transparent"
                _after={{
                  content: '""',
                  position: "absolute",
                  top: 0,
                  left: 2,
                  right: 2,
                  height: "2px",
                  bg: "brand.border",
                  transition: "0.15s ease all",
                  transformOrigin: "center",
                }}
                _hover={{
                  textDecoration: "none",
                  bg: "#da70d614",
                  borderColor: "#da70d655",
                  transform: ["none", "none", "translateX(3px)"],
                  zIndex: 1,
                  _after: { transform: "scaleX(0)" },
                }}
                transition="0.14s ease all"
              >
                <Flex alignItems="center" gap={2.5} flex={1} minWidth={0}>
                  <ProjectAvatar
                    icon={item.icon}
                    emoji={item.emoji}
                    iconBg={item.iconBg}
                    iconSize={item.iconSize}
                  />
                  <Box minWidth={0}>
                    <Flex alignItems="center" gap={2}>
                      <Text textStyle="listTitle">{item.title}</Text>
                      {item.tag && (
                        <Box
                          as="span"
                          fontSize="10px"
                          fontWeight="600"
                          letterSpacing="0.02em"
                          color="#22c55e"
                          bg="#22c55e15"
                          px={2}
                          py={0.5}
                          borderRadius="4px"
                          whiteSpace="nowrap"
                        >
                          {item.tag}
                        </Box>
                      )}
                    </Flex>
                    <Text textStyle="listMeta" mt={0.5}>
                      {item.description}
                    </Text>
                  </Box>
                </Flex>
                <ExternalLinkIcon boxSize={3} color="brand.textMuted" flexShrink={0} />
              </ChakraLink>
            ))}
          </Flex>
        </RetroCard>

        <RetroCard p={5} mt={4}>
          <SectionHeading title="Case Studies" color="#da70d6" />
          <Flex flexWrap="wrap" alignItems="center" gap={2} pt={1} pb={company ? 2 : 4}>
            {categories.map((cat) => (
              <Fragment key={cat.key}>
                <RetroFilterPill
                  label={cat.label}
                  color="#da70d6"
                  active={currentFilter === cat.key}
                  onClick={() => setCurrentFilter(cat.key)}
                  paddingX={PROJECTS_CHIP_PADDING_X}
                />
                {cat.key === "featured" && (
                  <RetroFilterMenu
                    label="Company"
                    allLabel="All companies"
                    options={companyOptions}
                    value={company}
                    onChange={(next) => setCompany(next as CompanyKey | "")}
                    color="#da70d6"
                    paddingX={PROJECTS_CHIP_PADDING_X}
                  />
                )}
              </Fragment>
            ))}
          </Flex>
          {company && (
            <Text
              textStyle="listMeta"
              role="status"
              pb={3}
            >
              {currentFilter === "featured"
                ? `Showing all ${countText} at ${companyName}`
                : `Showing ${countText} in ${categoryLabel} at ${companyName}`}
            </Text>
          )}

          <Flex
            flexDirection="column"
            width="100%"
            gap={0}
            sx={{
              "& > *:first-of-type::after": { display: "none" },
              "& > *:hover + *::after": { transform: "scaleX(0)" },
            }}
          >
            {filteredProjects.map((project) => {
              const owner = companies[project.company];
              const visibleTitle = listTitle(project);
              return (
                <TopLevelListItem
                  key={project.title}
                  href={project.link}
                  title={
                    <>
                      {project.mobileTitle ? (
                        <>
                          {/* Phones show the short label. The full title
                              stays in the link's name for screen readers. */}
                          <Box
                            as="span"
                            sx={{
                              "@media screen and (max-width: 29.99em)":
                                visuallyHiddenStyle,
                            }}
                          >
                            {visibleTitle}
                          </Box>
                          <Box
                            as="span"
                            aria-hidden="true"
                            display={["inline", "none"]}
                          >
                            {project.mobileTitle}
                          </Box>
                        </>
                      ) : (
                        visibleTitle
                      )}
                      {/* The avatar is hidden from screen readers, so the
                          company is always spoken as text. */}
                      <VisuallyHidden> @ {owner.name}</VisuallyHidden>
                      {/* In the title rather than the badges, which phones
                          hide, so the label shows at every width. */}
                      {project.tag && (
                        <Box
                          as="span"
                          ml={2}
                          px={2}
                          py={0.5}
                          fontSize="10px"
                          fontWeight="600"
                          letterSpacing="0.02em"
                          lineHeight="1.4"
                          color="brand.textMuted"
                          bg="#da70d61a"
                          border="1px solid"
                          borderColor="#da70d655"
                          borderRadius="4px"
                          whiteSpace="nowrap"
                          verticalAlign="middle"
                        >
                          {project.tag}
                        </Box>
                      )}
                    </>
                  }
                  accent="#da70d6"
                  leading={<ProjectAvatar {...owner} label={owner.name} />}
                  leadingSize={32}
                  // A no-break space keeps "Dec 2026" together so a long
                  // category list never leaves the year alone on a line.
                  meta={`${(Array.isArray(project.category)
                    ? project.category
                    : [project.category]
                  ).join(", ")} · ${project.date.replace(/ /g, "\u00a0")}`}
                  badges={
                    <>
                      {project.hasPassword && (
                        <Text fontSize="11px" opacity={0.5}>
                          🔒
                        </Text>
                      )}
                      {project.inProgress && (
                        <Text fontSize="10px" color="#b7791f">
                          IN PROG
                        </Text>
                      )}
                    </>
                  }
                />
              );
            })}
            {filteredProjects.length === 0 && (
              <Box py={4} px={3}>
                <Text textStyle="listMeta">
                  No {categoryLabel} case studies at {companyName} yet.{" "}
                  <Box
                    as="button"
                    type="button"
                    onClick={() => setCompany("")}
                    textDecoration="underline"
                    textUnderlineOffset="3px"
                    _hover={{ color: "brand.text" }}
                  >
                    Clear the company filter
                  </Box>
                </Text>
              </Box>
            )}
          </Flex>
        </RetroCard>
      </Flex>
    </PageWrapper>
  );
}
