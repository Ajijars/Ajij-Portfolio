import { applyAchievementOverrides } from './overrides';

export type AchievementCategory =
  | 'Competitions & Hackathons'
  | 'Technical Certifications'
  | 'Data Science & Analytics'
  | 'AI & Machine Learning'
  | 'Cloud Computing'
  | 'Professional Development';

export type AchievementFilterId =
  | 'all'
  | 'achievements'
  | 'technical'
  | 'analytics'
  | 'ai-ml'
  | 'cloud'
  | 'professional';

export type CredentialStatus =
  | 'Completed'
  | 'In Progress'
  | 'Achievement'
  | 'Participation';

export interface CredentialRecord {
  id: string;
  title: string;
  type: 'Achievement' | 'Certification' | 'Milestone';
  recognition?: string;
  event?: string;
  issuer: string | null;
  issueDate: string | null;
  sortOrder?: number;
  description: string;
  category: AchievementCategory;
  filterTags: AchievementFilterId[];
  technologies: string[];
  certificateFilePath: string | null;
  certificateFileType?: 'image' | 'pdf' | null;
  certificateId: string | null;
  verificationUrl: string | null;
  status: CredentialStatus;
  featured?: boolean;
}

export interface CategoryOverview {
  id: AchievementFilterId;
  title: AchievementCategory;
  description: string;
}

export interface LearningMilestone {
  id: string;
  title: string;
  status: 'In Progress' | 'Achievement' | 'Participation';
  note: string;
}

export const achievementFilterTabs: {
  id: AchievementFilterId;
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'achievements', label: 'Achievements' },
  { id: 'technical', label: 'Technical Certifications' },
  { id: 'analytics', label: 'Data Analytics' },
  { id: 'ai-ml', label: 'AI / ML' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'professional', label: 'Professional Development' },
];

export const categoryOverviews: CategoryOverview[] = [
  {
    id: 'technical',
    title: 'Technical Certifications',
    description: 'Programming, software development, databases, and core technical courses.',
  },
  {
    id: 'analytics',
    title: 'Data Science & Analytics',
    description: 'Python, data analytics, data science, Power BI, and visual reporting.',
  },
  {
    id: 'ai-ml',
    title: 'AI & Machine Learning',
    description: 'Artificial intelligence, machine learning, and generative AI learning.',
  },
  {
    id: 'cloud',
    title: 'Cloud Computing',
    description: 'AWS, Microsoft Azure, and foundational cloud architecture coursework.',
  },
  {
    id: 'professional',
    title: 'Professional Development',
    description: 'Communication, collaboration, leadership, and engineering readiness.',
  },
  {
    id: 'achievements',
    title: 'Competitions & Hackathons',
    description: 'Hackathons, national-level sprints, finalist honors, and team competitions.',
  },
];

/**
 * Centralized editable store for verified achievements & certifications.
 * Upload real image/PDF certificates into `public/certificates/` and set
 * `certificateFilePath`, `certificateId`, and `verificationUrl` when ready.
 */
export const baseAchievementsData: CredentialRecord[] = [
  {
    id: 'data-sprint-2026',
    title: 'National Finalist – DATA SPRINT 2026',
    type: 'Achievement',
    recognition: 'National Finalist',
    event: 'DATA SPRINT 2026',
    issuer: null,
    issueDate: '2026',
    sortOrder: 2026,
    description: 'Recognized as a National Finalist in DATA SPRINT 2026.',
    category: 'Competitions & Hackathons',
    filterTags: ['achievements', 'analytics'],
    technologies: ['Data Analytics', 'Problem Solving'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: null,
    status: 'Achievement',
    featured: true,
  },
  {
    id: 'ibm-sql-data-science',
    title: 'Databases and SQL for Data Science with Python',
    type: 'Certification',
    recognition: 'Verified Certificate',
    event: 'Coursera Coursework',
    issuer: 'IBM (Coursera)',
    issueDate: null,
    sortOrder: 2026,
    description:
      'Completed IBM certification covering relational database design, SQL querying, joins, subqueries, and Python-database integration for data science.',
    category: 'Data Science & Analytics',
    filterTags: ['analytics', 'technical'],
    technologies: ['SQL', 'Python', 'Databases'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: 'https://coursera.org/share/b947498e019b8f6bd769c0d126d98141',
    status: 'Completed',
  },
  {
    id: 'aws-cloud-practitioner-essentials',
    title: 'AWS Cloud Practitioner Essentials',
    type: 'Certification',
    recognition: 'Verified Certificate',
    event: 'Coursera Coursework',
    issuer: 'Amazon Web Services (Coursera)',
    issueDate: null,
    sortOrder: 2026,
    description:
      'Completed AWS foundational cloud certification covering AWS core compute, storage, networking, IAM security, and cloud pricing concepts.',
    category: 'Cloud Computing',
    filterTags: ['cloud', 'technical'],
    technologies: ['AWS', 'Cloud Computing', 'IAM'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: 'https://coursera.org/share/ad1f1d21ba70c3c87982cbf5af897d4c',
    status: 'Completed',
  },
  {
    id: 'ucsc-c-programming',
    title: 'C for Everyone: Programming Fundamentals',
    type: 'Certification',
    recognition: 'Verified Certificate',
    event: 'Coursera Coursework',
    issuer: 'University of California, Santa Cruz (Coursera)',
    issueDate: null,
    sortOrder: 2025,
    description:
      'Completed foundational C programming coursework covering core syntax, memory fundamentals, control flow, and structured problem solving.',
    category: 'Technical Certifications',
    filterTags: ['technical'],
    technologies: ['C', 'Programming Fundamentals'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: 'https://lnkd.in/eccigv79',
    status: 'Completed',
  },
  {
    id: 'ibm-python-data-science',
    title: 'Python for Data Science, AI & Development',
    type: 'Certification',
    recognition: 'Verified Certificate',
    event: 'Coursera Coursework',
    issuer: 'IBM (Coursera)',
    issueDate: null,
    sortOrder: 2025,
    description:
      'Completed IBM Python certification covering data structures, Pandas/NumPy data analysis workflows, APIs, and AI/development basics.',
    category: 'Data Science & Analytics',
    filterTags: ['analytics', 'ai-ml', 'technical'],
    technologies: ['Python', 'Data Science', 'Pandas', 'AI Basics'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: 'https://lnkd.in/ef2fk-yt',
    status: 'Completed',
  },
  {
    id: 'hackerrank-5-star',
    title: 'HackerRank 5-Star Ratings in C++, Python, MongoDB & SQL',
    type: 'Achievement',
    recognition: '5-Star Rated (C++, Python, MongoDB & SQL)',
    event: 'Competitive, Language & Database Problem Solving',
    issuer: 'HackerRank',
    issueDate: null,
    sortOrder: 2026,
    description:
      'Earned 5-Star ratings in C++, Python, MongoDB, and SQL through sustained algorithmic and database problem solving on HackerRank.',
    category: 'Competitions & Hackathons',
    filterTags: ['achievements', 'technical', 'analytics'],
    technologies: ['C++', 'Python', 'MongoDB', 'SQL'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: 'https://hackerrank.com/profile/Its_Ajij_Shaikh',
    status: 'Achievement',
  },
  {
    id: 'hackathon-participation',
    title: 'Technical Hackathon Participation',
    type: 'Milestone',
    recognition: 'Participant',
    issuer: 'Unstop & Technical Communities',
    issueDate: null,
    description:
      'Participated in multiple hackathons focused on rapid prototyping and practical problem solving.',
    category: 'Competitions & Hackathons',
    filterTags: ['achievements'],
    technologies: ['Rapid Prototyping', 'Teamwork'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: 'https://unstop.com/u/ajijsha96447',
    status: 'Participation',
  },
  {
    id: 'project-leadership-collaboration',
    title: 'Real-World Project Collaboration & Leadership',
    type: 'Milestone',
    recognition: 'Team Contributor & Lead',
    issuer: null,
    issueDate: null,
    description:
      'Led and collaborated on real-world technology concepts spanning data analytics, web apps, and IoT.',
    category: 'Professional Development',
    filterTags: ['professional'],
    technologies: ['Collaboration', 'Project Execution'],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: null,
    status: 'Achievement',
  },
];

export const learningMilestones: LearningMilestone[] = [
  {
    id: 'lm-data-sprint',
    title: 'DATA SPRINT 2026 – National Finalist',
    status: 'Achievement',
    note: 'Verified national-level recognition in 2026',
  },
  {
    id: 'lm-hackathons',
    title: 'Hackathons & Collaborative Sprints',
    status: 'Participation',
    note: 'Hands-on team building under real problem constraints',
  },
  {
    id: 'lm-analytics',
    title: 'Data Analytics, Power BI, Tableau & Predictive ML',
    status: 'In Progress',
    note: 'Building on completed IBM Python & SQL certifications with Power BI and Tableau analytics',
  },
  {
    id: 'lm-ai-cloud',
    title: 'Local LLMs, Multi-Agent RAG & Cloud Architecture',
    status: 'In Progress',
    note: 'Building with Ollama, LangGraph, Qdrant, FastAPI, and AWS Cloud Practitioner foundations',
  },
];

export const achievementsData: CredentialRecord[] = applyAchievementOverrides(baseAchievementsData);
