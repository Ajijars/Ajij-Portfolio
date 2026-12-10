import { portfolioOverrides } from './overrides';

export interface AboutInfoCard {
  id: string;
  label: string;
  value: string;
  icon: 'graduation' | 'building' | 'mapPin' | 'target';
}

export interface DriveCard {
  id: string;
  title: string;
  description: string;
  icon: 'compass' | 'puzzle' | 'cpu' | 'rocket';
}

export interface InterestArea {
  id: string;
  categoryLabel: string;
  title: string;
  description: string;
  highlights: string[];
  icon: 'barChart' | 'brain' | 'code' | 'cloud';
}

export interface ApproachStep {
  number: string;
  title: string;
  description: string;
  detail: string;
  badge: string;
}

export interface ExploringItem {
  name: string;
  category: string;
  note: string;
}

export interface PersonalInterest {
  title: string;
  subtitle: string;
  icon: 'trophy' | 'compass' | 'bookOpen' | 'layers';
}

export const baseAboutData = {
  heroBadge: 'About Ajij Shaikh',
  heroHeading: 'About Me',
  heroSubtitle:
    'Ajij Shaikh — B.Tech Computer Engineering Student at Sanjivani College of Engineering, Kopargaon | Developer & AI/ML Enthusiast.',
  introHeading: "Hello, I'm Ajij.",
  introParagraphs: [
    "I'm Ajij Shaikh (Shaikh Ajij Rafik), a B.Tech Computer Engineering student at Sanjivani College of Engineering, Kopargaon (Expected 2028), focused on Software Development, Data Analytics, Artificial Intelligence, and Machine Learning.",
    'Alongside academic coursework in Data Structures & Algorithms, OOP, Database Management Systems, Computer Networks, and Software Engineering, I build practical systems using Python, SQL, TypeScript, React, FastAPI, LangGraph RAG, Power BI, and AWS cloud tools.',
    'I enjoy breaking down complex problems into structured architectures—from offline multi-agent LLM workspaces like EurekaX and predictive analytics platforms like Vyapaar Insights to data visualization dashboards.',
    'My goal is to grow as a versatile technology engineer building reliable, data-driven software solutions while connecting continuously with the developer community.',
  ],
  infoCards: [
    {
      id: 'education',
      label: 'Education',
      value: 'B.Tech Computer Engineering',
      icon: 'graduation',
    },
    {
      id: 'college',
      label: 'College',
      value: 'Sanjivani COE, Kopargaon',
      icon: 'building',
    },
    {
      id: 'location',
      label: 'Location',
      value: 'Maharashtra, India',
      icon: 'mapPin',
    },
    {
      id: 'goal',
      label: 'Career Goal',
      value: 'Data Analyst / Tech Engineer',
      icon: 'target',
    },
  ] as AboutInfoCard[],
  whoIAmHeading: 'More Than Just Code',
  whoIAmCards: [
    {
      id: 'curious-learner',
      title: 'Curious Learner',
      description: 'Always exploring new technologies and expanding my knowledge.',
      icon: 'compass',
    },
    {
      id: 'problem-solver',
      title: 'Problem Solver',
      description: 'Enjoy breaking complex problems into understandable solutions.',
      icon: 'puzzle',
    },
    {
      id: 'tech-enthusiast',
      title: 'Technology Enthusiast',
      description: 'Interested in data, AI, software engineering and emerging technologies.',
      icon: 'cpu',
    },
    {
      id: 'continuous-builder',
      title: 'Continuous Builder',
      description: 'Focused on turning concepts into practical projects.',
      icon: 'rocket',
    },
  ] as DriveCard[],
  excitesHeading: 'What Excites Me',
  interestAreas: [
    {
      id: 'data-analytics',
      categoryLabel: 'DATA ANALYTICS',
      title: 'Data Analytics',
      description: 'Transforming data into useful insights and meaningful decisions.',
      highlights: ['SQL & Querying', 'Power BI Dashboards', 'Python Analytics'],
      icon: 'barChart',
    },
    {
      id: 'artificial-intelligence',
      categoryLabel: 'ARTIFICIAL INTELLIGENCE',
      title: 'Artificial Intelligence',
      description: 'Exploring intelligent systems, machine learning and generative AI.',
      highlights: ['Machine Learning', 'Generative AI', 'Applied Models'],
      icon: 'brain',
    },
    {
      id: 'software-development',
      categoryLabel: 'SOFTWARE DEVELOPMENT',
      title: 'Software Development',
      description: 'Building applications and solving real-world problems.',
      highlights: ['Full-Stack Web', 'Clean Architecture', 'Problem Solving'],
      icon: 'code',
    },
    {
      id: 'cloud-computing',
      categoryLabel: 'CLOUD COMPUTING',
      title: 'Cloud Computing',
      description: 'Understanding scalable infrastructure and modern cloud technologies.',
      highlights: ['AWS & Azure', 'Scalable Systems', 'Modern Tooling'],
      icon: 'cloud',
    },
  ] as InterestArea[],
  approachHeading: 'How I Approach Technology',
  approachSteps: [
    {
      number: '01',
      title: 'Understand',
      description: 'Understand the problem and requirements.',
      detail: 'Identify constraints, user pain points, and the data or workflow at the core.',
      badge: 'Clarity First',
    },
    {
      number: '02',
      title: 'Explore',
      description: 'Research technologies and possible solutions.',
      detail: 'Compare frameworks, data models, and architecture trade-offs before committing.',
      badge: 'Research',
    },
    {
      number: '03',
      title: 'Build',
      description: 'Develop, experiment and implement.',
      detail: 'Write modular code, iterate through prototypes, and validate real behavior.',
      badge: 'Execution',
    },
    {
      number: '04',
      title: 'Improve',
      description: 'Test, optimize and continuously learn.',
      detail: 'Refine edge cases, responsiveness, performance, and carry lessons forward.',
      badge: 'Refinement',
    },
  ] as ApproachStep[],
  exploringHeading: 'Currently Exploring',
  currentlyExploring: [
    { name: 'Advanced SQL', category: 'Data', note: 'Window functions, CTEs & analytical querying' },
    { name: 'Python for Data Science', category: 'Analytics', note: 'Data manipulation with Pandas & NumPy' },
    { name: 'Power BI', category: 'BI', note: 'Interactive data modeling & visual storytelling' },
    { name: 'Machine Learning', category: 'AI/ML', note: 'Supervised workflows & model evaluation' },
    { name: 'Generative AI', category: 'AI/ML', note: 'Practical LLM integrations & assistants' },
    { name: 'PySpark', category: 'Big Data', note: 'Distributed data processing concepts' },
    { name: 'Cloud Technologies', category: 'Cloud', note: 'Core AWS & Azure infrastructure concepts' },
  ] as ExploringItem[],
  personalInterestsHeading: 'Outside the Editor',
  personalInterests: [
    {
      title: 'Cricket',
      subtitle: 'Strategy, teamwork & staying active',
      icon: 'trophy',
    },
    {
      title: 'Technology Exploration',
      subtitle: 'Tracking emerging developer ecosystems',
      icon: 'compass',
    },
    {
      title: 'Learning',
      subtitle: 'Expanding fundamentals & new languages',
      icon: 'bookOpen',
    },
    {
      title: 'Building Projects',
      subtitle: 'Turning rough ideas into working tools',
      icon: 'layers',
    },
  ] as PersonalInterest[],
  closing: {
    heading: 'Always Learning. Always Building.',
    description:
      'Every project, experiment and learning experience is another step toward becoming a better engineer.',
  },
};

const aboutOv = portfolioOverrides.about;

export const aboutData = {
  ...baseAboutData,
  heroSubtitle: aboutOv?.heroSubtitle || baseAboutData.heroSubtitle,
  introHeading: aboutOv?.introHeading || baseAboutData.introHeading,
  introParagraphs:
    aboutOv?.introParagraphs && aboutOv.introParagraphs.length > 0
      ? aboutOv.introParagraphs
      : baseAboutData.introParagraphs,
  infoCards: baseAboutData.infoCards.map((card) => {
    const patch = aboutOv?.infoCards?.find((c) => c.id === card.id);
    return patch?.value ? { ...card, value: patch.value } : card;
  }),
  whoIAmCards: baseAboutData.whoIAmCards.map((card) => {
    const patch = aboutOv?.whoIAmCards?.find((c) => c.id === card.id);
    return patch
      ? {
          ...card,
          title: patch.title || card.title,
          description: patch.description || card.description,
        }
      : card;
  }),
  personalInterests: baseAboutData.personalInterests.map((item, idx) => {
    const patch = aboutOv?.personalInterests?.[idx];
    return patch
      ? {
          ...item,
          title: patch.title || item.title,
          subtitle: patch.subtitle || item.subtitle,
        }
      : item;
  }),
  closing: {
    heading: aboutOv?.closing?.heading || baseAboutData.closing.heading,
    description: aboutOv?.closing?.description || baseAboutData.closing.description,
  },
};
