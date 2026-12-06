export type JourneyCategory =
  | 'Education'
  | 'Learning'
  | 'Projects'
  | 'Achievements'
  | 'Competitions';

export interface JourneyMilestone {
  id: string;
  stepNumber: string;
  title: string;
  date: string | null;
  period: string | null;
  category: 'Education' | 'Learning' | 'Projects' | 'Achievement';
  filterCategories: JourneyCategory[];
  shortDescription: string;
  expandedDescription: string;
  technologies: string[];
  relatedProjects: { title: string; slug: string }[];
  relatedAchievements: string[];
  supportingImage: string | null;
  internalRoute: { label: string; to: string };
}

export interface FutureFocusArea {
  id: string;
  title: string;
  subtitle: string;
}

export const journeyFilterCategories: ('All' | JourneyCategory)[] = [
  'All',
  'Education',
  'Learning',
  'Projects',
  'Achievements',
  'Competitions',
];

export const journeyData = {
  heroBadge: 'Professional Journey',
  heroHeading: 'My Journey',
  heroSubtitle:
    'A continuous journey of learning, experimenting, building and growing in technology.',

  milestones: [
    {
      id: 'starting-computer-engineering',
      stepNumber: '01',
      title: 'Starting Computer Engineering',
      date: null,
      period: 'Academic Foundation',
      category: 'Education',
      filterCategories: ['Education'],
      shortDescription:
        'Beginning my B.Tech journey in Computer Engineering at Sanjivani College of Engineering, Kopargaon.',
      expandedDescription:
        'Stepping into undergraduate engineering at Sanjivani College of Engineering, Kopargaon, building core analytical thinking and discovering an interest in software, data, and emerging technologies.',
      technologies: [],
      relatedProjects: [],
      relatedAchievements: [],
      supportingImage: null,
      internalRoute: { label: 'Explore My Education', to: '/education' },
    },
    {
      id: 'building-programming-foundations',
      stepNumber: '02',
      title: 'Building Programming Foundations',
      date: null,
      period: 'Core Fundamentals',
      category: 'Learning',
      filterCategories: ['Learning'],
      shortDescription:
        'Exploring programming languages and developing an understanding of core computer science concepts.',
      expandedDescription:
        'Practicing structured logic, memory concepts, object-oriented design, and problem solving across multiple programming languages to establish a versatile engineering base.',
      technologies: ['C', 'C++', 'Python', 'Java'],
      relatedProjects: [],
      relatedAchievements: [],
      supportingImage: null,
      internalRoute: { label: 'View Programming Skills', to: '/skills' },
    },
    {
      id: 'exploring-web-development',
      stepNumber: '03',
      title: 'Exploring Web Development',
      date: null,
      period: 'Application Building',
      category: 'Learning',
      filterCategories: ['Learning'],
      shortDescription:
        'Learning frontend and backend development concepts while exploring how complete web applications are built.',
      expandedDescription:
        'Combining responsive interface design with component architectures, routing, and server-side integration to understand end-to-end web application workflows.',
      technologies: ['HTML', 'CSS', 'JavaScript', 'React', 'Node.js'],
      relatedProjects: [],
      relatedAchievements: [],
      supportingImage: null,
      internalRoute: { label: 'View Web Stack', to: '/skills' },
    },
    {
      id: 'exploring-data-analytics',
      stepNumber: '04',
      title: 'Exploring Data Analytics',
      date: null,
      period: 'Analytical Track',
      category: 'Learning',
      filterCategories: ['Learning'],
      shortDescription:
        'Developing an interest in working with data, building visualizations and extracting meaningful insights.',
      expandedDescription:
        'Studying how raw datasets are cleaned, queried, modeled, and translated into intuitive dashboards and visual narratives that inform better decisions.',
      technologies: ['Python', 'SQL', 'Power BI', 'Excel'],
      relatedProjects: [],
      relatedAchievements: [],
      supportingImage: null,
      internalRoute: { label: 'Explore Analytics Skills', to: '/skills' },
    },
    {
      id: 'turning-ideas-into-projects',
      stepNumber: '05',
      title: 'Turning Ideas into Projects',
      date: null,
      period: 'Concepts & Experiments',
      category: 'Projects',
      filterCategories: ['Projects'],
      shortDescription:
        'Exploring practical project development through application concepts, data dashboards and technology experiments.',
      expandedDescription:
        'Applying classroom concepts and self-learning to design practical project concepts spanning geolocation planning, campus mentorship platforms, and interactive movie data dashboards.',
      technologies: ['Python', 'Power BI', 'Web Development', 'Database'],
      relatedProjects: [
        { title: 'Travel Itinerary Planner', slug: 'travel-itinerary-planner' },
        { title: 'Mentor Connect App', slug: 'mentor-connect-app' },
        { title: 'Movie Analytics Dashboard', slug: 'movie-analytics-dashboard' },
      ],
      relatedAchievements: [],
      supportingImage: null,
      internalRoute: { label: 'Open Project Gallery', to: '/projects' },
    },
    {
      id: 'exploring-emerging-technologies',
      stepNumber: '06',
      title: 'Exploring Emerging Technologies',
      date: null,
      period: 'Current Focus',
      category: 'Learning',
      filterCategories: ['Learning'],
      shortDescription:
        'Expanding technical interests toward artificial intelligence, machine learning, cloud computing and IoT.',
      expandedDescription:
        'Actively broadening perspective across predictive modeling, generative AI workflows, cloud infrastructure basics, and sensor-driven IoT telemetry.',
      technologies: ['Machine Learning', 'Generative AI', 'AWS', 'Azure', 'IoT'],
      relatedProjects: [
        {
          title: 'Air Pollution Micro-Monitoring Network',
          slug: 'air-pollution-micro-monitoring-network',
        },
      ],
      relatedAchievements: [],
      supportingImage: null,
      internalRoute: { label: 'View Currently Exploring', to: '/about' },
    },
    {
      id: 'data-sprint-2026-milestone',
      stepNumber: '07',
      title: 'National Finalist – DATA SPRINT 2026',
      date: '2026',
      period: null,
      category: 'Achievement',
      filterCategories: ['Achievements', 'Competitions'],
      shortDescription: 'Recognized as a National Finalist in DATA SPRINT 2026.',
      expandedDescription:
        'Achieved National Finalist recognition at DATA SPRINT 2026 — a milestone encouraging further exploration in data analytics and practical problem solving.',
      technologies: ['Data Analytics'],
      relatedProjects: [],
      relatedAchievements: ['National Finalist – DATA SPRINT 2026'],
      supportingImage: null,
      internalRoute: { label: 'View Achievement Details', to: '/skills/achievements' },
    },
  ] as JourneyMilestone[],

  futureDirection: {
    heading: "What's Next?",
    description:
      'Continuing to strengthen my technical foundation, build practical projects and explore opportunities to contribute to meaningful technology solutions.',
    focusAreas: [
      {
        id: 'future-da',
        title: 'Advanced Data Analytics',
        subtitle: 'Goal: Deeper SQL, PySpark & interactive BI storytelling',
      },
      {
        id: 'future-ai',
        title: 'Artificial Intelligence',
        subtitle: 'Goal: Applied ML evaluation & grounded Generative AI systems',
      },
      {
        id: 'future-fs',
        title: 'Full-Stack Development',
        subtitle: 'Goal: End-to-end scalable web architectures',
      },
      {
        id: 'future-cloud',
        title: 'Cloud Computing',
        subtitle: 'Goal: AWS & Azure deployment and infrastructure workflows',
      },
      {
        id: 'future-projects',
        title: 'Real-World Projects',
        subtitle: 'Goal: Taking concept builds into deployed, measurable solutions',
      },
    ] as FutureFocusArea[],
  },

  closing: {
    heading: 'The Journey Continues.',
    description:
      'Every new concept, project and challenge is another opportunity to learn and grow.',
  },
};
