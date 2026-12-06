import { portfolioOverrides } from './overrides';

export type AcademicProgressionStatus = 'Completed Progression' | 'Current Level' | 'Upcoming';

export type LearningActivityCategory =
  | 'Completed Course'
  | 'Ongoing Course'
  | 'Self-Learning Topic';

export interface MainEducationProfile {
  student: string;
  institution: string;
  institutionShortMark: string;
  institutionLogoUrl: string | null;
  degree: string;
  branch: string;
  location: string;
  academicLevel: string;
  academicStatus: string;
  academicYearReference: string | null;
  startDate: string | null;
  endDate: string | null;
  scoreLabel: string | null;
  description: string;
  relevantLinks: { label: string; to: string }[];
}

export interface AcademicTimelineEntry {
  id: string;
  stage: string;
  program: string;
  status: AcademicProgressionStatus;
  startDate: string | null;
  endDate: string | null;
  description: string;
  focusNote: string;
}

export interface PriorQualificationEntry {
  id: string;
  title: string;
  institution: string;
  boardOrUniversity: string | null;
  startDate: string | null;
  endDate: string | null;
  status: string;
  score: string | null;
}

export interface AcademicInterestItem {
  id: string;
  title: string;
  icon:
    | 'gitFork'
    | 'database'
    | 'network'
    | 'brain'
    | 'cpu'
    | 'barChart'
    | 'code'
    | 'cloud';
}

export interface BeyondClassroomTopic {
  id: string;
  title: string;
  status: LearningActivityCategory;
  summary: string;
}

export const baseEducationData = {
  heroBadge: 'Academic Journey',
  heroHeading: 'My Education',
  heroSubtitle:
    'My academic journey in computer engineering, technology and continuous learning.',

  mainProfile: {
    student: 'Ajij Shaikh',
    institution: 'Sanjivani College of Engineering',
    institutionShortMark: 'SCOE',
    institutionLogoUrl: null,
    degree: 'Bachelor of Technology (B.Tech)',
    branch: 'Computer Engineering',
    location: 'Kopargaon, Maharashtra, India',
    academicLevel: 'B.Tech Undergraduate',
    academicStatus: 'Pursuing',
    academicYearReference: 'Expected Graduation: 2028',
    startDate: null,
    endDate: 'Expected Graduation: 2028',
    scoreLabel: 'Academic Performance: Distinction with consistent improvement',
    description:
      'Pursuing undergraduate engineering studies in Computer Engineering with strong technical curiosity in Data Analytics, Artificial Intelligence, Machine Learning, LLMs, and Agentic Systems.',
    relevantLinks: [
      { label: 'Explore Technical Skills', to: '/skills' },
      { label: 'Achievements & Certifications', to: '/skills/achievements' },
    ],
  } as MainEducationProfile,

  /**
   * Optional prior qualifications (e.g., Diploma or HSC / SSC) can be added here
   * once verified dates, institution details, and grades are confirmed.
   */
  priorQualifications: [
    {
      id: 'hsc-12th',
      title: 'Higher Secondary Certificate (12th Grade)',
      institution: 'Higher Secondary Board',
      boardOrUniversity: null,
      startDate: null,
      endDate: null,
      status: 'Completed',
      score: 'Grade: A',
    },
    {
      id: 'ssc-10th',
      title: 'Secondary School Certificate (10th Grade)',
      institution: 'Secondary School Board',
      boardOrUniversity: null,
      startDate: null,
      endDate: null,
      status: 'Completed',
      score: 'Grade: A+',
    },
  ] as PriorQualificationEntry[],

  academicProgression: [
    {
      id: 'fy-btech',
      stage: 'First Year',
      program: 'B.Tech Computer Engineering',
      status: 'Completed Progression',
      startDate: null,
      endDate: null,
      description:
        'Built core engineering fundamentals, mathematical reasoning, and foundational programming logic.',
      focusNote: 'Engineering Foundations & Core Programming',
    },
    {
      id: 'sy-btech',
      stage: 'Second Year',
      program: 'B.Tech Computer Engineering',
      status: 'Completed Progression',
      startDate: null,
      endDate: null,
      description:
        'Deepened computer science fundamentals, structured problem-solving, and early software application exploration.',
      focusNote: 'Core Computer Science & Software Exploration',
    },
    {
      id: 'ty-btech',
      stage: 'Third Year',
      program: 'B.Tech Computer Engineering',
      status: 'Current Level',
      startDate: null,
      endDate: null,
      description:
        'Current academic stage focusing on applying engineering concepts to data analytics, AI/ML, full-stack web concepts, and cloud fundamentals.',
      focusNote: 'Current Stage • Applied Engineering & Independent Projects',
    },
  ] as AcademicTimelineEntry[],

  areasOfInterestHeading: 'Areas of Interest',
  areasOfInterestNote:
    'Academic and technical subjects I actively explore alongside my degree.',
  areasOfInterest: [
    { id: 'dsa', title: 'Data Structures and Algorithms', icon: 'gitFork' },
    { id: 'dbms', title: 'Database Management Systems', icon: 'database' },
    { id: 'cn', title: 'Computer Networks', icon: 'network' },
    { id: 'ai', title: 'Artificial Intelligence', icon: 'brain' },
    { id: 'ml', title: 'Machine Learning', icon: 'cpu' },
    { id: 'da', title: 'Data Analytics', icon: 'barChart' },
    { id: 'se', title: 'Software Engineering', icon: 'code' },
    { id: 'cc', title: 'Cloud Computing', icon: 'cloud' },
  ] as AcademicInterestItem[],

  beyondAcademicsHeading: 'Learning Beyond Academics',
  beyondAcademicsDescription:
    'Independent self-learning topics explored alongside formal coursework. Verified courses or certificates appear separately on the Achievements & Certifications page.',
  beyondAcademicsTopics: [
    {
      id: 'py-ds',
      title: 'Python for Data Science',
      status: 'Self-Learning Topic',
      summary: 'Exploring data wrangling, Pandas/NumPy workflows, and analytical scripts.',
    },
    {
      id: 'aws-fund',
      title: 'AWS Cloud Fundamentals',
      status: 'Self-Learning Topic',
      summary: 'Studying foundational cloud compute, storage, and IAM architecture concepts.',
    },
    {
      id: 'power-bi',
      title: 'Power BI',
      status: 'Self-Learning Topic',
      summary: 'Designing interactive visual dashboards and exploratory data reports.',
    },
    {
      id: 'sql',
      title: 'SQL',
      status: 'Self-Learning Topic',
      summary: 'Practicing relational schema queries, joins, and analytical aggregations.',
    },
    {
      id: 'ai-ml',
      title: 'AI and Machine Learning',
      status: 'Self-Learning Topic',
      summary: 'Exploring supervised models, generative AI tools, and agentic concepts.',
    },
    {
      id: 'fullstack',
      title: 'Full-Stack Development',
      status: 'Self-Learning Topic',
      summary: 'Building responsive React interfaces paired with backend APIs and databases.',
    },
  ] as BeyondClassroomTopic[],

  philosophy: {
    heading: 'Learning by Understanding and Building',
    description:
      'I believe strong engineering skills come from understanding fundamentals, experimenting with technologies and applying knowledge to real-world problems.',
  },

  closing: {
    heading: 'Education Is a Continuous Journey.',
    description:
      'Every new concept and practical experience contributes to my growth as an engineer.',
  },
};

const eduOv = portfolioOverrides.education;

export const educationData = {
  ...baseEducationData,
  heroSubtitle: eduOv?.heroSubtitle || baseEducationData.heroSubtitle,
  mainProfile: {
    ...baseEducationData.mainProfile,
    ...(eduOv?.mainProfile || {}),
  },
  academicProgression: baseEducationData.academicProgression.map((entry) => {
    const patch = eduOv?.timelineEntries?.find((t) => t.id === entry.id);
    return patch ? { ...entry, ...patch } : entry;
  }),
  areasOfInterest:
    eduOv?.areasOfInterest && eduOv.areasOfInterest.length > 0
      ? eduOv.areasOfInterest.map((title, idx) => ({
          id: `custom-interest-${idx}`,
          title,
          icon: baseEducationData.areasOfInterest[idx % baseEducationData.areasOfInterest.length].icon,
        }))
      : baseEducationData.areasOfInterest,
  priorQualifications:
    eduOv?.priorQualifications && eduOv.priorQualifications.length > 0
      ? eduOv.priorQualifications
      : baseEducationData.priorQualifications,
  philosophy: {
    heading: eduOv?.philosophy?.heading || baseEducationData.philosophy.heading,
    description: eduOv?.philosophy?.description || baseEducationData.philosophy.description,
  },
  closing: {
    heading: eduOv?.closing?.heading || baseEducationData.closing.heading,
    description: eduOv?.closing?.description || baseEducationData.closing.description,
  },
};
