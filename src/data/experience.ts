import { portfolioOverrides, sanitizeHref } from './overrides';

export type ExperienceType =
  | 'Internship'
  | 'Employment'
  | 'Freelance'
  | 'Volunteer'
  | 'Technical Program'
  | 'Professional Training';

export type ExperienceStatus =
  | 'Completed'
  | 'Ongoing'
  | 'Offer Received'
  | 'Application in Progress';

export interface ProfessionalExperienceEntry {
  id: string;
  organization: string;
  role: string;
  type: ExperienceType;
  startDate: string | null;
  endDate: string | null;
  status: 'Completed' | 'Ongoing';
  location: string | null;
  description: string;
  responsibilities: string[];
  technologies: string[];
  achievements: string[];
  supportingLinks: { label: string; url: string }[];
}

export interface InternshipRecord {
  id: string;
  company: string;
  role: string | null;
  duration: string | null;
  location: string | null;
  status: ExperienceStatus;
  contextNote: string;
  responsibilities: string[];
  skillsUsed: string[];
  learningOutcomes: string[];
  documentationUrl: string | null;
}

export interface TechnicalExposureArea {
  id: string;
  categoryLabel: string;
  title: string;
  technologies: string[];
  relatedProjectSlug: string | null;
  linkLabel: string;
  linkTo: string;
}

export interface GrowthTheme {
  id: string;
  title: string;
  note: string;
  icon: 'puzzle' | 'bookOpen' | 'users' | 'messageSquare' | 'refreshCw' | 'trendingUp';
}

export const baseExperienceData = {
  heroBadge: 'Experience',
  heroHeading: 'Experience',
  heroSubtitle:
    'Practical exposure, technical activities and experiences shaping my professional journey.',

  /**
   * Verified professional experience entries (Employment, Completed/Ongoing Internships,
   * Freelance, Volunteer, Technical Programs). Kept strictly empty until exact roles,
   * organizations, and verified dates are confirmed.
   */
  professionalExperiences: [] as ProfessionalExperienceEntry[],

  professionalEmptyState: {
    heading: 'Every professional journey starts with learning, building and gaining practical exposure.',
    description:
      'No completed employment or verified internship history is published yet. Explore my academic foundation, independent technical projects, and active skill building below.',
  },

  /**
   * Verified internship tracking records.
   * Applications and onboarding communications are explicitly labeled
   * "Application in Progress" and never represented as completed internships.
   */
  internshipRecords: [
    {
      id: 'jio-application',
      company: 'Jio',
      role: null,
      duration: null,
      location: null,
      status: 'Application in Progress',
      contextNote:
        'Internship application and onboarding-related communication. Listed transparently as an active process rather than completed experience.',
      responsibilities: [],
      skillsUsed: [],
      learningOutcomes: [],
      documentationUrl: null,
    },
    {
      id: 'bharat-academix-2026',
      company: 'Bharat Academix',
      role: null,
      duration: 'Summer Internship 2026 (Application)',
      location: null,
      status: 'Application in Progress',
      contextNote:
        'Summer Internship 2026 application submitted. Not verified as a completed or active internship.',
      responsibilities: [],
      skillsUsed: [],
      learningOutcomes: [],
      documentationUrl: null,
    },
    {
      id: 'aicte-applications',
      company: 'AICTE Internship Programs',
      role: null,
      duration: null,
      location: null,
      status: 'Application in Progress',
      contextNote:
        'Internship program applications tracked while pursuing B.Tech Computer Engineering.',
      responsibilities: [],
      skillsUsed: [],
      learningOutcomes: [],
      documentationUrl: null,
    },
  ] as InternshipRecord[],

  /**
   * Technical exposure derived from independent & academic project building
   * (kept strictly distinct from formal employment).
   */
  technicalExposureHeading: 'Practical Technical Exposure',
  technicalExposureSubtitle:
    'Hands-on project experience and technical exploration — distinct from formal employment.',
  technicalExposure: [
    {
      id: 'exp-data-analytics',
      categoryLabel: 'DATA ANALYTICS',
      title: 'Data Analytics & Visualization',
      technologies: ['Power BI', 'SQL', 'Python', 'Data Visualization'],
      relatedProjectSlug: 'movie-analytics-dashboard',
      linkLabel: 'View Movie Analytics Dashboard',
      linkTo: '/projects?project=movie-analytics-dashboard',
    },
    {
      id: 'exp-software-dev',
      categoryLabel: 'SOFTWARE DEVELOPMENT',
      title: 'Full-Stack & Application Concepts',
      technologies: ['React', 'JavaScript', 'Python', 'Database Integration'],
      relatedProjectSlug: 'mentor-connect-app',
      linkLabel: 'View Mentor Connect App',
      linkTo: '/projects?project=mentor-connect-app',
    },
    {
      id: 'exp-ai-ml',
      categoryLabel: 'AI AND MACHINE LEARNING',
      title: 'Intelligent Systems Exploration',
      technologies: ['Machine Learning', 'Generative AI', 'Data Science'],
      relatedProjectSlug: null,
      linkLabel: 'Explore AI/ML Skills',
      linkTo: '/skills',
    },
    {
      id: 'exp-iot',
      categoryLabel: 'IOT',
      title: 'Microcontroller & Telemetry Concepts',
      technologies: ['ESP8266', 'Sensors', 'ThingSpeak'],
      relatedProjectSlug: 'air-pollution-micro-monitoring-network',
      linkLabel: 'View Air Pollution Network',
      linkTo: '/projects?project=air-pollution-micro-monitoring-network',
    },
  ] as TechnicalExposureArea[],

  growthHeading: 'Growing Through Experience',
  growthSubtitle:
    'Core professional development habits I practice across projects, competitions, and collaborative study.',
  growthThemes: [
    {
      id: 'problem-solving',
      title: 'Problem Solving',
      note: 'Breaking ambiguous technical challenges into structured steps.',
      icon: 'puzzle',
    },
    {
      id: 'technical-learning',
      title: 'Technical Learning',
      note: 'Continuously exploring analytics, software, AI/ML, and cloud tooling.',
      icon: 'bookOpen',
    },
    {
      id: 'collaboration',
      title: 'Collaboration',
      note: 'Working alongside peers across projects and hackathon teams.',
      icon: 'users',
    },
    {
      id: 'communication',
      title: 'Communication',
      note: 'Explaining technical ideas, data findings, and architecture clearly.',
      icon: 'messageSquare',
    },
    {
      id: 'adaptability',
      title: 'Adaptability',
      note: 'Learning unfamiliar frameworks and problem domains systematically.',
      icon: 'refreshCw',
    },
    {
      id: 'continuous-improvement',
      title: 'Continuous Improvement',
      note: 'Testing, reviewing, and refining implementations over iterations.',
      icon: 'trendingUp',
    },
  ] as GrowthTheme[],

  /**
   * Optional configured availability notice (null by default so availability
   * for employment is not implied without confirmation).
   */
  availabilityBadge: null as string | null,

  closing: {
    heading: 'Open to New Opportunities',
    description:
      "I'm interested in meaningful opportunities where I can learn, contribute and develop practical technology solutions.",
  },
};

const expOv = portfolioOverrides.experience;
const siteSettings = portfolioOverrides.siteSettings;

export const experienceData = {
  ...baseExperienceData,
  heroSubtitle: expOv?.heroSubtitle || baseExperienceData.heroSubtitle,
  professionalExperiences: (
    expOv?.professionalExperiences && expOv.professionalExperiences.length > 0
      ? expOv.professionalExperiences
      : baseExperienceData.professionalExperiences
  ).map((item) => ({
    ...item,
    supportingLinks: (item.supportingLinks || [])
      .map((l) => ({ ...l, url: sanitizeHref(l.url) || '' }))
      .filter((l) => Boolean(l.url)),
  })),
  professionalEmptyState: {
    heading: expOv?.professionalEmptyState?.heading || baseExperienceData.professionalEmptyState.heading,
    description:
      expOv?.professionalEmptyState?.description || baseExperienceData.professionalEmptyState.description,
  },
  internshipRecords: (
    expOv?.internshipRecords && expOv.internshipRecords.length > 0
      ? expOv.internshipRecords
      : baseExperienceData.internshipRecords
  ).map((rec) => ({
    ...rec,
    documentationUrl: sanitizeHref(rec.documentationUrl),
  })),
  availabilityBadge:
    siteSettings?.showAvailabilityBadge === false
      ? null
      : expOv?.availabilityBadge !== undefined
        ? expOv.availabilityBadge
        : baseExperienceData.availabilityBadge,
  closing: {
    heading: expOv?.closing?.heading || baseExperienceData.closing.heading,
    description: expOv?.closing?.description || baseExperienceData.closing.description,
  },
};
