import { applyProfileOverrides } from './overrides';

export interface SocialConfig {
  github: string | null;
  linkedin: string | null;
  youtube: string | null;
  email: string | null;
  hackerrank: string | null;
  unstop: string | null;
}

export interface AvatarPosition {
  x: number;
  y: number;
  zoom: number;
}

export interface ProfileConfig {
  name: string;
  firstName: string;
  lastName: string;
  brandLogoText: string;
  degree: string;
  college: string;
  collegeShort: string;
  location: string;
  headline: string;
  subHeadline: string;
  tagline: string;
  heroDescription: string;
  animatedRoles: string[];
  professionalInterests: string[];
  heroShowcaseBadge: {
    top: string;
    bottom: string;
  };
  /**
   * Drop your photograph in `public/assets/ajij-portrait.jpg` and set
   * `avatarUrl: '/assets/ajij-portrait.jpg'` when ready.
   * When `null`, the portfolio displays an abstract developer-themed composition.
   */
  avatarUrl: string | null;
  avatarPosition: AvatarPosition;
  /**
   * Drop your resume PDF in `public/assets/Ajij-Shaikh-Resume.pdf` and set
   * `resumeUrl: '/assets/Ajij-Shaikh-Resume.pdf'` when ready.
   */
  resumeUrl: string | null;
  resumeFileName: string;
  social: SocialConfig;
  expertiseStrip: {
    id: string;
    title: string;
    subtitle: string;
    icon: 'analytics' | 'fullstack' | 'ai' | 'cloud';
  }[];
  currentlyExploringHome: {
    title: string;
    focus: string;
    tag: string;
  }[];
}

export const baseProfile: ProfileConfig = {
  name: 'Ajij Shaikh',
  firstName: 'Ajij',
  lastName: 'Shaikh',
  brandLogoText: 'Ajij Shaikh',
  degree: 'B.Tech Computer Engineering',
  college: 'Sanjivani College of Engineering, Kopargaon',
  collegeShort: 'Sanjivani COE, Kopargaon',
  location: 'Maharashtra, India',
  headline: 'Aspiring Data Analyst & Technology Engineer',
  subHeadline: 'B.Tech Computer Engineering Student',
  tagline: 'Turning ideas into intelligent solutions through technology and innovation.',
  heroDescription:
    "I'm passionate about data analytics, artificial intelligence, and software development. I enjoy exploring emerging technologies and building practical solutions to real-world problems.",
  animatedRoles: [
    'Aspiring Data Analyst',
    'Software Developer',
    'Full-Stack Developer',
    'AI/ML Enthusiast',
    'Technology Explorer',
  ],
  heroShowcaseBadge: {
    top: 'Data',
    bottom: 'Science',
  },
  professionalInterests: [
    'Data Analytics',
    'Software Development',
    'Artificial Intelligence',
    'Machine Learning',
    'Full-Stack Development',
    'Cloud Computing',
    'Data Science',
  ],
  avatarUrl: null,
  avatarPosition: { x: 50, y: 20, zoom: 1 },
  resumeUrl: '/assets/Ajij-Shaikh-Resume.pdf',
  resumeFileName: 'Ajij-Shaikh-Resume.pdf',
  social: {
    github: 'https://github.com/Ajijars',
    linkedin: 'https://www.linkedin.com/in/ajij-shaikh',
    youtube: null,
    email: 'ajijshaikh2005@gmail.com',
    hackerrank: 'https://hackerrank.com/profile/Its_Ajij_Shaikh',
    unstop: 'https://unstop.com/u/ajijsha96447',
  },
  expertiseStrip: [
    {
      id: 'data-analytics',
      title: 'Data Analytics',
      subtitle: 'Turn raw data into clear insights',
      icon: 'analytics',
    },
    {
      id: 'full-stack',
      title: 'Full-Stack Development',
      subtitle: 'Build end-to-end web solutions',
      icon: 'fullstack',
    },
    {
      id: 'ai-ml',
      title: 'AI & Machine Learning',
      subtitle: 'Explore intelligent systems',
      icon: 'ai',
    },
    {
      id: 'cloud',
      title: 'Cloud Computing',
      subtitle: 'Understand scalable architecture',
      icon: 'cloud',
    },
  ],
  currentlyExploringHome: [
    {
      title: 'Data Science',
      focus: 'Statistical thinking, exploratory analysis & data storytelling',
      tag: 'Core Track',
    },
    {
      title: 'Machine Learning',
      focus: 'Predictive modeling, feature engineering & evaluation',
      tag: 'Intelligence',
    },
    {
      title: 'Generative AI',
      focus: 'LLM workflows, prompt architecture & context-aware assistants',
      tag: 'Emerging Tech',
    },
    {
      title: 'Cloud Technologies',
      focus: 'AWS & Azure fundamentals for scalable deployment',
      tag: 'Infrastructure',
    },
    {
      title: 'Advanced Data Analytics',
      focus: 'SQL query depth, Power BI modeling & Python pipelines',
      tag: 'Analytics',
    },
  ],
};

export const profile: ProfileConfig = applyProfileOverrides(baseProfile);
