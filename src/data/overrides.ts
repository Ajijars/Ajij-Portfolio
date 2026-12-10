import rawOverrides from './overrides.json';
import type { ProfileConfig, SocialConfig, AvatarPosition } from './profile';
import type { ProjectCategory, ProjectRecord, ProjectStatus, ProjectThumbnailVariant } from './projects';
import type { SkillCategoryId, SkillItem } from './skills';
import type { AchievementCategory, AchievementFilterId, CredentialRecord, CredentialStatus } from './achievements';
import type { AcademicProgressionStatus, PriorQualificationEntry } from './education';
import type { InternshipRecord, ProfessionalExperienceEntry } from './experience';

export function sanitizeHref(url: string | null | undefined): string | null {
  if (typeof url !== 'string') return null;
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return trimmed;
    }
  } catch {
    return null;
  }
  return null;
}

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
  avatarUrl?: string | null;
  avatarPosition?: AvatarPosition;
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
  whoIAmCards?: { id: string; title: string; description: string }[];
  personalInterests?: { title: string; subtitle: string }[];
  closing?: {
    heading?: string;
    description?: string;
  };
}

export interface EducationTimelineOverride {
  id: string;
  startDate?: string | null;
  endDate?: string | null;
  status?: AcademicProgressionStatus;
  description?: string;
  focusNote?: string;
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
  timelineEntries?: EducationTimelineOverride[];
  priorQualifications?: PriorQualificationEntry[];
  areasOfInterest?: string[];
  philosophy?: {
    heading?: string;
    description?: string;
  };
  closing?: {
    heading?: string;
    description?: string;
  };
}

export interface ExperienceOverride {
  heroSubtitle?: string;
  availabilityBadge?: string | null;
  professionalEmptyState?: {
    heading?: string;
    description?: string;
  };
  professionalExperiences?: ProfessionalExperienceEntry[];
  internshipRecords?: InternshipRecord[];
  closing?: {
    heading?: string;
    description?: string;
  };
}

export interface SiteSettingsOverride {
  homeTitle?: string;
  siteDescription?: string;
  footerTagline?: string;
  defaultTheme?: 'light' | 'dark';
  showAvailabilityBadge?: boolean;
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
  keyFeatures?: string[];
  architectureSummary?: string;
  challengesAndLearnings?: string[];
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
  architectureSummary?: string;
  challengesAndLearnings?: string[];
}

export interface PortfolioOverrides {
  updatedAt?: string;
  profile?: ProfileOverride;
  about?: AboutOverride;
  education?: EducationOverride;
  experience?: ExperienceOverride;
  siteSettings?: SiteSettingsOverride;
  contactClosing?: {
    heading?: string;
    description?: string;
  };
  projects?: {
    overrides?: Record<string, EditableProjectFields>;
    custom?: CustomProjectInput[];
    hiddenSlugs?: string[];
    order?: string[];
  };
  skills?: {
    overrides?: Record<string, Partial<SkillItem>>;
    custom?: SkillItem[];
    hiddenIds?: string[];
    order?: string[];
  };
  achievements?: {
    overrides?: Record<string, Partial<CredentialRecord>>;
    custom?: CredentialRecord[];
    hiddenIds?: string[];
    order?: string[];
  };
}

export const portfolioOverrides = (rawOverrides || {}) as PortfolioOverrides;

export function slugifyId(raw: string, fallbackPrefix = 'item'): string {
  const cleaned = raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (cleaned) return cleaned;
  return fallbackPrefix ? `${fallbackPrefix}-${Date.now()}` : '';
}

export function orderByList<T>(items: T[], orderIds: string[] | undefined, getKey: (item: T) => string): T[] {
  if (!orderIds || orderIds.length === 0) return items;
  const orderMap = new Map(orderIds.map((id, idx) => [id, idx]));
  return [...items].sort((a, b) => {
    const idxA = orderMap.has(getKey(a)) ? orderMap.get(getKey(a))! : Number.MAX_SAFE_INTEGER;
    const idxB = orderMap.has(getKey(b)) ? orderMap.get(getKey(b))! : Number.MAX_SAFE_INTEGER;
    return idxA - idxB;
  });
}

export function applyProfileOverrides(
  base: ProfileConfig,
  overridesSource: PortfolioOverrides = portfolioOverrides,
): ProfileConfig {
  const ov = overridesSource.profile;
  if (!ov) return base;
  const safeAvatar =
    ov.avatarUrl !== undefined ? sanitizeHref(ov.avatarUrl) : base.avatarUrl;
  const safeResume =
    ov.resumeUrl !== undefined ? sanitizeHref(ov.resumeUrl) : base.resumeUrl;

  const pos = ov.avatarPosition
    ? {
        x: Math.min(100, Math.max(0, Number(ov.avatarPosition.x ?? base.avatarPosition.x))),
        y: Math.min(100, Math.max(0, Number(ov.avatarPosition.y ?? base.avatarPosition.y))),
        zoom: Math.min(2.5, Math.max(1, Number(ov.avatarPosition.zoom ?? base.avatarPosition.zoom))),
      }
    : base.avatarPosition;

  return {
    ...base,
    ...ov,
    avatarUrl: safeAvatar,
    avatarPosition: pos,
    resumeUrl: safeResume,
    heroShowcaseBadge: {
      top: ov.heroShowcaseBadge?.top || base.heroShowcaseBadge.top,
      bottom: ov.heroShowcaseBadge?.bottom || base.heroShowcaseBadge.bottom,
    },
    animatedRoles:
      ov.animatedRoles && ov.animatedRoles.length > 0 ? ov.animatedRoles : base.animatedRoles,
    professionalInterests:
      ov.professionalInterests && ov.professionalInterests.length > 0
        ? ov.professionalInterests
        : base.professionalInterests,
    social: {
      ...base.social,
      ...(ov.social || {}),
      github:
        ov.social?.github !== undefined ? sanitizeHref(ov.social.github) : base.social.github,
      linkedin:
        ov.social?.linkedin !== undefined
          ? sanitizeHref(ov.social.linkedin)
          : base.social.linkedin,
      youtube:
        ov.social?.youtube !== undefined ? sanitizeHref(ov.social.youtube) : base.social.youtube,
      hackerrank:
        ov.social?.hackerrank !== undefined
          ? sanitizeHref(ov.social.hackerrank)
          : base.social.hackerrank,
      unstop:
        ov.social?.unstop !== undefined ? sanitizeHref(ov.social.unstop) : base.social.unstop,
    },
  };
}

function createProjectRecordFromCustom(item: CustomProjectInput): ProjectRecord {
  const slug =
    item.slug
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/^-|-$/g, '') || `project-${Date.now()}`;
  const overview = item.overview || item.shortDescription;
  const problem =
    item.problemStatement || `${item.title} solves structured workflow and analysis friction.`;
  const solution = item.proposedSolution || item.shortDescription;
  const keyFeatures =
    item.keyFeatures && item.keyFeatures.length > 0
      ? item.keyFeatures
      : [`Built with ${item.technologies.join(', ') || item.category}`];
  const learnings =
    item.challengesAndLearnings && item.challengesAndLearnings.length > 0
      ? item.challengesAndLearnings
      : ['Iterated toward clean usability and reliable implementation.'];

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
    githubUrl: sanitizeHref(item.githubUrl),
    liveUrl: sanitizeHref(item.liveUrl),
    details: {
      overview,
      problemStatement: problem,
      proposedSolution: solution,
      keyFeatures,
      techStack: [{ layer: item.category, tools: item.technologies }],
      implementationDetails: item.architectureSummary || overview,
      challengesAndLearnings: learnings,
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
      features: keyFeatures.slice(0, 6).map((feat) => ({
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
        summary: item.architectureSummary || overview,
        placeholderNote: 'Managed via Portfolio Admin CMS.',
      },
      developmentProcess: [
        {
          stage: 'Implementation',
          status: item.status === 'Completed' ? 'Completed' : 'Concept Stage',
          summary: solution,
        },
      ],
      challengesAndLearnings: {
        challenges: learnings,
        solutions: [solution],
        keyLearnings: [`Hands-on engineering with ${item.technologies.join(', ') || item.category}.`],
      },
      relatedSlugs: [],
    },
  };
}

export function applyProjectOverrides(
  base: ProjectRecord[],
  overridesSource: PortfolioOverrides = portfolioOverrides,
): ProjectRecord[] {
  const section = overridesSource.projects;
  if (!section) return base;
  const hidden = new Set(section.hiddenSlugs || []);
  const overridesMap = section.overrides || {};

  const updatedBase = base
    .filter((p) => !hidden.has(p.slug))
    .map((p) => {
      const patch = overridesMap[p.slug];
      if (!patch) return p;
      const nextKeyFeatures =
        patch.keyFeatures && patch.keyFeatures.length > 0
          ? patch.keyFeatures
          : p.details.keyFeatures;
      const nextChallenges =
        patch.challengesAndLearnings && patch.challengesAndLearnings.length > 0
          ? patch.challengesAndLearnings
          : p.details.challengesAndLearnings;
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
        githubUrl: patch.githubUrl !== undefined ? sanitizeHref(patch.githubUrl) : p.githubUrl,
        liveUrl: patch.liveUrl !== undefined ? sanitizeHref(patch.liveUrl) : p.liveUrl,
        details: {
          ...p.details,
          overview: patch.overview ?? p.details.overview,
          problemStatement: patch.problemStatement ?? p.details.problemStatement,
          proposedSolution: patch.proposedSolution ?? p.details.proposedSolution,
          keyFeatures: nextKeyFeatures,
          implementationDetails: patch.architectureSummary ?? p.details.implementationDetails,
          challengesAndLearnings: nextChallenges,
        },
        caseStudy: {
          ...p.caseStudy,
          overview: {
            ...p.caseStudy.overview,
            whatItIs: patch.overview ?? p.caseStudy.overview.whatItIs,
            whyCreated: patch.problemStatement ?? p.caseStudy.overview.whyCreated,
            primaryObjective: patch.proposedSolution ?? p.caseStudy.overview.primaryObjective,
          },
          architecture: {
            ...p.caseStudy.architecture,
            summary: patch.architectureSummary ?? p.caseStudy.architecture.summary,
          },
          relatedSlugs: p.caseStudy.relatedSlugs.filter((relSlug) => !hidden.has(relSlug)),
        },
      };
    });

  const existingSlugs = new Set(updatedBase.map((p) => p.slug));
  const customRecords = (section.custom || [])
    .filter((c) => c && c.title && !hidden.has(c.slug) && !existingSlugs.has(c.slug))
    .map(createProjectRecordFromCustom);

  return orderByList([...customRecords, ...updatedBase], section.order, (p) => p.slug);
}

export function applySkillOverrides(
  base: SkillItem[],
  overridesSource: PortfolioOverrides = portfolioOverrides,
): SkillItem[] {
  const section = overridesSource.skills;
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
        categories:
          patch.categories && patch.categories.length > 0 ? patch.categories : s.categories,
      };
    });

  const existingIds = new Set(merged.map((s) => s.id));
  const custom = (section.custom || []).filter(
    (item) => item && item.id && item.name && !hidden.has(item.id) && !existingIds.has(item.id),
  );
  return orderByList([...merged, ...custom], section.order, (s) => s.id);
}

export function applyAchievementOverrides(
  base: CredentialRecord[],
  overridesSource: PortfolioOverrides = portfolioOverrides,
): CredentialRecord[] {
  const section = overridesSource.achievements;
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
        verificationUrl:
          patch.verificationUrl !== undefined
            ? sanitizeHref(patch.verificationUrl)
            : a.verificationUrl,
        certificateFilePath:
          patch.certificateFilePath !== undefined
            ? sanitizeHref(patch.certificateFilePath)
            : a.certificateFilePath,
        category: (patch.category || a.category) as AchievementCategory,
        filterTags: (patch.filterTags || a.filterTags) as AchievementFilterId[],
        status: (patch.status || a.status) as CredentialStatus,
      };
    });

  const existingIds = new Set(merged.map((a) => a.id));
  const custom = (section.custom || [])
    .filter(
      (item) => item && item.id && item.title && !hidden.has(item.id) && !existingIds.has(item.id),
    )
    .map((item) => ({
      ...item,
      verificationUrl: sanitizeHref(item.verificationUrl),
      certificateFilePath: sanitizeHref(item.certificateFilePath),
    }));
  return orderByList([...custom, ...merged], section.order, (a) => a.id);
}
