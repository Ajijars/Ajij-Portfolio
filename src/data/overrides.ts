import rawOverrides from './overrides.json';
import type { ProfileConfig, SocialConfig } from './profile';
import type { ProjectCategory, ProjectRecord, ProjectStatus, ProjectThumbnailVariant } from './projects';
import type { SkillCategoryId, SkillItem } from './skills';
import type { AchievementCategory, AchievementFilterId, CredentialRecord, CredentialStatus } from './achievements';
import type { PriorQualificationEntry } from './education';

export interface ProfileOverride {
  name?: string;
  firstName?: string;
  lastName?: string;
  brandLogoText?: string;
  degree?: string;
  college?: string;
  collegeShort?: string;
  location?: string;
  headline?: string;
  subHeadline?: string;
  tagline?: string;
  heroDescription?: string;
  heroShowcaseBadge?: {
    top?: string;
    bottom?: string;
  };
  animatedRoles?: string[];
  professionalInterests?: string[];
  resumeUrl?: string | null;
  resumeFileName?: string;
  social?: Partial<SocialConfig>;
}

export interface AboutOverride {
  heroSubtitle?: string;
  introHeading?: string;
  introParagraphs?: string[];
  infoCards?: { id: string; value: string }[];
  closing?: {
    heading?: string;
    description?: string;
  };
}

export interface EducationOverride {
  heroSubtitle?: string;
  mainProfile?: {
    institution?: string;
    degree?: string;
    branch?: string;
    location?: string;
    academicLevel?: string;
    academicStatus?: string;
    academicYearReference?: string | null;
    endDate?: string | null;
    scoreLabel?: string | null;
    description?: string;
  };
  priorQualifications?: PriorQualificationEntry[];
  philosophy?: {
    heading?: string;
    description?: string;
  };
  closing?: {
    heading?: string;
    description?: string;
  };
}

export interface EditableProjectFields {
  title?: string;
  shortDescription?: string;
  category?: ProjectCategory;
  categories?: ProjectCategory[];
  technologies?: string[];
  status?: ProjectStatus;
  featuredOnHome?: boolean;
  spotlight?: boolean;
  thumbnailVariant?: ProjectThumbnailVariant;
  githubUrl?: string | null;
  liveUrl?: string | null;
  overview?: string;
  problemStatement?: string;
  proposedSolution?: string;
}

export interface CustomProjectInput {
  slug: string;
  title: string;
  shortDescription: string;
  category: ProjectCategory;
  categories?: ProjectCategory[];
  technologies: string[];
  status: ProjectStatus;
  featuredOnHome?: boolean;
  spotlight?: boolean;
  thumbnailVariant?: ProjectThumbnailVariant;
  githubUrl?: string | null;
  liveUrl?: string | null;
  overview?: string;
  problemStatement?: string;
  proposedSolution?: string;
  keyFeatures?: string[];
}

export interface PortfolioOverrides {
  updatedAt?: string;
  profile?: ProfileOverride;
  about?: AboutOverride;
  education?: EducationOverride;
  contactClosing?: {
    heading?: string;
    description?: string;
  };
  projects?: {
    overrides?: Record<string, EditableProjectFields>;
    custom?: CustomProjectInput[];
    hiddenSlugs?: string[];
  };
  skills?: {
    overrides?: Record<string, Partial<SkillItem>>;
    custom?: SkillItem[];
    hiddenIds?: string[];
  };
  achievements?: {
    overrides?: Record<string, Partial<CredentialRecord>>;
    custom?: CredentialRecord[];
    hiddenIds?: string[];
  };
}

export const portfolioOverrides = (rawOverrides || {}) as PortfolioOverrides;

export function applyProfileOverrides(base: ProfileConfig): ProfileConfig {
  const ov = portfolioOverrides.profile;
  if (!ov) return base;
  return {
    ...base,
    ...ov,
    heroShowcaseBadge: {
      top: ov.heroShowcaseBadge?.top || base.heroShowcaseBadge.top,
      bottom: ov.heroShowcaseBadge?.bottom || base.heroShowcaseBadge.bottom,
    },
    animatedRoles: ov.animatedRoles && ov.animatedRoles.length > 0 ? ov.animatedRoles : base.animatedRoles,
    professionalInterests:
      ov.professionalInterests && ov.professionalInterests.length > 0
        ? ov.professionalInterests
        : base.professionalInterests,
    social: {
      ...base.social,
      ...(ov.social || {}),
    },
  };
}

export function createProjectRecordFromCustom(item: CustomProjectInput): ProjectRecord {
  const slug = item.slug
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-|-$/g, '') || `project-${Date.now()}`;
  const overview = item.overview || item.shortDescription;
  const problem = item.problemStatement || `${item.title} solves structured workflow and analysis friction.`;
  const solution = item.proposedSolution || item.shortDescription;
  const keyFeatures =
    item.keyFeatures && item.keyFeatures.length > 0
      ? item.keyFeatures
      : [`Built with ${item.technologies.join(', ') || item.category}`];

  return {
    id: slug,
    slug,
    title: item.title,
    shortDescription: item.shortDescription,
    category: item.category,
    categories: item.categories && item.categories.length > 0 ? item.categories : [item.category],
    technologies: item.technologies,
    status: item.status,
    featuredOnHome: Boolean(item.featuredOnHome),
    spotlight: Boolean(item.spotlight),
    thumbnailVariant: item.thumbnailVariant || 'vyapaar',
    screenshots: [],
    gallery: [],
    githubUrl: item.githubUrl || null,
    liveUrl: item.liveUrl || null,
    details: {
      overview,
      problemStatement: problem,
      proposedSolution: solution,
      keyFeatures,
      techStack: [{ layer: item.category, tools: item.technologies }],
      implementationDetails: overview,
      challengesAndLearnings: ['Iterated toward clean usability and reliable implementation.'],
    },
    caseStudy: {
      overview: {
        whatItIs: overview,
        whyCreated: problem,
        intendedUsers: 'Users seeking a practical, focused technical solution.',
        primaryObjective: solution,
      },
      problem: {
        existingChallenge: problem,
        userDifficulties: 'Manual workflows slow down exploration and clarity.',
        existingLimitations: 'Disjointed tools make iteration harder.',
        whyUseful: solution,
      },
      solution: {
        proposedApproach: solution,
        mainWorkflow: keyFeatures,
        implementedFeatures: keyFeatures,
        plannedFeatures: [],
        userExperience: 'Clean, focused interface centered on clarity and reliability.',
        expectedBenefits: ['Streamlined user workflows and clearer insights.'],
      },
      features: keyFeatures.slice(0, 3).map((feat) => ({
        title: feat.slice(0, 48),
        description: feat,
        icon: 'sparkles' as const,
      })),
      categorizedTechStack: [
        {
          category: 'Tools',
          items: item.technologies.map((tech) => ({ name: tech })),
        },
      ],
      architecture: {
        available: true,
        summary: overview,
        placeholderNote: 'Added via Portfolio Admin CMS.',
      },
      developmentProcess: [
        {
          stage: 'Implementation',
          status: item.status === 'Completed' ? 'Completed' : 'Concept Stage',
          summary: solution,
        },
      ],
      challengesAndLearnings: {
        challenges: ['Designing a clear architecture around user needs.'],
        solutions: [solution],
        keyLearnings: [`Hands-on engineering with ${item.technologies.join(', ') || item.category}.`],
      },
      relatedSlugs: [],
    },
  };
}

export function applyProjectOverrides(base: ProjectRecord[]): ProjectRecord[] {
  const section = portfolioOverrides.projects;
  if (!section) return base;
  const hidden = new Set(section.hiddenSlugs || []);
  const overridesMap = section.overrides || {};

  const updatedBase = base
    .filter((p) => !hidden.has(p.slug))
    .map((p) => {
      const patch = overridesMap[p.slug];
      if (!patch) return p;
      return {
        ...p,
        title: patch.title ?? p.title,
        shortDescription: patch.shortDescription ?? p.shortDescription,
        category: patch.category ?? p.category,
        categories: patch.categories ?? p.categories,
        technologies: patch.technologies ?? p.technologies,
        status: patch.status ?? p.status,
        featuredOnHome: patch.featuredOnHome ?? p.featuredOnHome,
        spotlight: patch.spotlight ?? p.spotlight,
        thumbnailVariant: patch.thumbnailVariant ?? p.thumbnailVariant,
        githubUrl: patch.githubUrl !== undefined ? patch.githubUrl : p.githubUrl,
        liveUrl: patch.liveUrl !== undefined ? patch.liveUrl : p.liveUrl,
        details: {
          ...p.details,
          overview: patch.overview ?? p.details.overview,
          problemStatement: patch.problemStatement ?? p.details.problemStatement,
          proposedSolution: patch.proposedSolution ?? p.details.proposedSolution,
        },
      };
    });

  const existingSlugs = new Set(updatedBase.map((p) => p.slug));
  const customRecords = (section.custom || [])
    .filter((c) => c && c.title && !hidden.has(c.slug) && !existingSlugs.has(c.slug))
    .map(createProjectRecordFromCustom);

  return [...customRecords, ...updatedBase];
}

export function applySkillOverrides(base: SkillItem[]): SkillItem[] {
  const section = portfolioOverrides.skills;
  if (!section) return base;
  const hidden = new Set(section.hiddenIds || []);
  const overridesMap = section.overrides || {};

  const merged = base
    .filter((s) => !hidden.has(s.id))
    .map((s) => {
      const patch = overridesMap[s.id];
      if (!patch) return s;
      const primaryCategory = (patch.primaryCategory || s.primaryCategory) as SkillCategoryId;
      return {
        ...s,
        ...patch,
        primaryCategory,
        categories: patch.categories && patch.categories.length > 0 ? patch.categories : s.categories,
      };
    });

  const existingIds = new Set(merged.map((s) => s.id));
  const custom = (section.custom || []).filter(
    (item) => item && item.id && item.name && !hidden.has(item.id) && !existingIds.has(item.id),
  );
  return [...merged, ...custom];
}

export function applyAchievementOverrides(base: CredentialRecord[]): CredentialRecord[] {
  const section = portfolioOverrides.achievements;
  if (!section) return base;
  const hidden = new Set(section.hiddenIds || []);
  const overridesMap = section.overrides || {};

  const merged = base
    .filter((a) => !hidden.has(a.id))
    .map((a) => {
      const patch = overridesMap[a.id];
      if (!patch) return a;
      return {
        ...a,
        ...patch,
        category: (patch.category || a.category) as AchievementCategory,
        filterTags: (patch.filterTags || a.filterTags) as AchievementFilterId[],
        status: (patch.status || a.status) as CredentialStatus,
      };
    });

  const existingIds = new Set(merged.map((a) => a.id));
  const custom = (section.custom || []).filter(
    (item) => item && item.id && item.title && !hidden.has(item.id) && !existingIds.has(item.id),
  );
  return [...custom, ...merged];
}
