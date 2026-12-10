import { applySkillOverrides } from './overrides';

export type SkillCategoryId =
  | 'programming'
  | 'frontend'
  | 'backend'
  | 'databases'
  | 'analytics'
  | 'ai-ml'
  | 'cloud-devops'
  | 'tools';

export type SkillFamiliarity =
  | 'Learning'
  | 'Familiar'
  | 'Practicing'
  | 'Working Knowledge';

export interface SkillCategoryMeta {
  id: SkillCategoryId;
  filterLabel: string;
  title: string;
  subtitle: string;
}

export interface SkillItem {
  id: string;
  name: string;
  shortLabel?: string;
  primaryCategory: SkillCategoryId;
  categories: SkillCategoryId[];
  iconKey: string;
  description: string;
  usage: string;
  familiarity?: SkillFamiliarity;
  learningStatus?: string;
  relatedProjectSlugs: string[];
}

export interface ExploringSkillTopic {
  id: string;
  name: string;
  domain: string;
  note: string;
}

export const skillCategories: SkillCategoryMeta[] = [
  {
    id: 'programming',
    filterLabel: 'Programming',
    title: 'Programming Languages',
    subtitle: 'Core languages for logic, problem solving, and system development.',
  },
  {
    id: 'frontend',
    filterLabel: 'Frontend',
    title: 'Frontend Development',
    subtitle: 'Building responsive, accessible, and interactive user interfaces.',
  },
  {
    id: 'backend',
    filterLabel: 'Backend',
    title: 'Backend Development',
    subtitle: 'Server-side logic, APIs, and application architecture.',
  },
  {
    id: 'databases',
    filterLabel: 'Databases',
    title: 'Databases',
    subtitle: 'Structured and document-based data persistence.',
  },
  {
    id: 'analytics',
    filterLabel: 'Data Analytics',
    title: 'Data Analytics',
    subtitle: 'Extracting patterns, transformations, and insights from data.',
  },
  {
    id: 'ai-ml',
    filterLabel: 'AI / ML',
    title: 'AI & Machine Learning',
    subtitle: 'Exploring intelligent modeling, data science, and generative AI.',
  },
  {
    id: 'cloud-devops',
    filterLabel: 'Cloud & DevOps',
    title: 'Cloud & DevOps',
    subtitle: 'Cloud platforms, container fundamentals, and version control.',
  },
  {
    id: 'tools',
    filterLabel: 'Tools',
    title: 'Development Tools',
    subtitle: 'Daily environments for coding, notebooks, and data modeling.',
  },
];

export const baseSkillsData: SkillItem[] = [
  // A. Programming Languages
  {
    id: 'c',
    name: 'C',
    primaryCategory: 'programming',
    categories: ['programming'],
    iconKey: 'c',
    description: 'Foundational procedural language for memory concepts and core algorithms.',
    usage: 'Academic coursework in data structures, pointers, and low-level problem solving.',
    relatedProjectSlugs: [],
  },
  {
    id: 'cpp',
    name: 'C++',
    primaryCategory: 'programming',
    categories: ['programming'],
    iconKey: 'cpp',
    description: 'Object-oriented and STL-powered language for structured problem solving.',
    usage: 'Practicing algorithmic logic, object-oriented design, and competitive fundamentals.',
    relatedProjectSlugs: [],
  },
  {
    id: 'python',
    name: 'Python',
    primaryCategory: 'programming',
    categories: ['programming', 'analytics', 'ai-ml'],
    iconKey: 'python',
    description: 'Versatile language powering scripting, data analytics, and AI/ML exploration.',
    usage: 'Used for ML systems, FastAPI/LangGraph AI workflows, data analysis, and geolocation scripts.',
    relatedProjectSlugs: [
      'vyapaar-insights',
      'eurekax-local-llm-assistant',
      'aqi-prediction-system',
      'travel-itinerary-planner',
    ],
  },
  {
    id: 'java',
    name: 'Java',
    primaryCategory: 'programming',
    categories: ['programming'],
    iconKey: 'java',
    description: 'Strongly typed object-oriented language for software engineering foundations.',
    usage: 'Coursework in OOP principles, modular classes, and application design.',
    relatedProjectSlugs: [],
  },
  {
    id: 'javascript',
    name: 'JavaScript',
    shortLabel: 'JS',
    primaryCategory: 'programming',
    categories: ['programming', 'frontend'],
    iconKey: 'javascript',
    description: 'Core web language enabling dynamic browser interfaces and full-stack logic.',
    usage: 'Powering interactive React UIs, DOM behavior, and Node.js backend concepts.',
    relatedProjectSlugs: ['mentor-connect-app', 'smart-queue-management-system', 'student-marketplace'],
  },
  {
    id: 'sql',
    name: 'SQL',
    primaryCategory: 'programming',
    categories: ['programming', 'analytics', 'databases'],
    iconKey: 'sql',
    description: 'Declarative query language for relational data retrieval, joins, and aggregation.',
    usage: 'Writing analytical queries, filtering structured datasets, and schema modeling.',
    relatedProjectSlugs: ['smart-queue-management-system', 'movie-analytics-dashboard'],
  },
  {
    id: 'php',
    name: 'PHP',
    primaryCategory: 'programming',
    categories: ['programming', 'backend'],
    iconKey: 'php',
    description: 'Server-side scripting language for traditional web applications and form workflows.',
    usage: 'Exploring server-rendered pages and relational database connectivity.',
    relatedProjectSlugs: [],
  },

  // B. Frontend Development
  {
    id: 'html',
    name: 'HTML',
    primaryCategory: 'frontend',
    categories: ['frontend'],
    iconKey: 'html',
    description: 'Semantic markup foundation structuring accessible web documents.',
    usage: 'Building semantic layouts, forms, and accessible page hierarchies.',
    relatedProjectSlugs: ['mentor-connect-app', 'student-marketplace'],
  },
  {
    id: 'css',
    name: 'CSS',
    primaryCategory: 'frontend',
    categories: ['frontend'],
    iconKey: 'css',
    description: 'Styling language for layout systems, glassmorphism, transitions, and responsiveness.',
    usage: 'Crafting responsive grids, custom variables, and refined component styling.',
    relatedProjectSlugs: ['mentor-connect-app', 'student-marketplace'],
  },
  {
    id: 'react',
    name: 'React',
    primaryCategory: 'frontend',
    categories: ['frontend'],
    iconKey: 'react',
    description: 'Component-driven UI library for stateful, modular single-page web applications.',
    usage: 'Building reusable UI components, routing flows, and interactive frontends.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant', 'mentor-connect-app', 'smart-queue-management-system', 'student-marketplace'],
  },
  {
    id: 'nextjs',
    name: 'Next.js',
    primaryCategory: 'frontend',
    categories: ['frontend'],
    iconKey: 'nextjs',
    description: 'React full-stack framework for structured routing, SSR, and streaming interfaces.',
    usage: 'Built the streaming AI chat, SQL editor, governance catalog, and admin UI for EurekaX.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant'],
  },
  {
    id: 'typescript',
    name: 'TypeScript',
    primaryCategory: 'programming',
    categories: ['programming', 'frontend'],
    iconKey: 'typescript',
    description: 'Statically typed JavaScript superset improving interface reliability across full-stack apps.',
    usage: 'Used across this portfolio and the Next.js frontend of EurekaX – Local LLM Assistant.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant'],
  },
  {
    id: 'responsive-design',
    name: 'Responsive Web Design',
    shortLabel: 'Responsive UI',
    primaryCategory: 'frontend',
    categories: ['frontend'],
    iconKey: 'responsive',
    description: 'Adaptive layout design across mobile, tablet, and desktop viewports.',
    usage: 'Designing mobile-first grids, fluid typography, and overflow-free navigation.',
    relatedProjectSlugs: ['mentor-connect-app', 'student-marketplace'],
  },

  // C. Backend Development
  {
    id: 'nodejs',
    name: 'Node.js',
    primaryCategory: 'backend',
    categories: ['backend'],
    iconKey: 'nodejs',
    description: 'JavaScript runtime for building lightweight backend APIs and tooling.',
    usage: 'Exploring server routing, middleware, and REST endpoint design.',
    relatedProjectSlugs: ['mentor-connect-app', 'smart-queue-management-system', 'student-marketplace'],
  },
  {
    id: 'fastapi',
    name: 'FastAPI',
    primaryCategory: 'backend',
    categories: ['backend', 'ai-ml'],
    iconKey: 'fastapi',
    description: 'High-performance Python API framework with typed schemas, JWT auth, and async streaming.',
    usage: 'Powered EurekaX backend with RBAC, audit logging, query sanitization, and rate limiting.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant'],
  },
  {
    id: 'dotnet',
    name: '.NET',
    primaryCategory: 'backend',
    categories: ['backend'],
    iconKey: 'dotnet',
    description: 'Structured application framework for enterprise and backend development.',
    usage: 'Exploring C#/.NET application patterns and structured API concepts.',
    relatedProjectSlugs: [],
  },
  {
    id: 'rest-apis',
    name: 'REST APIs',
    primaryCategory: 'backend',
    categories: ['backend'],
    iconKey: 'api',
    description: 'HTTP resource-oriented architecture for client-server data exchange.',
    usage: 'Designing JSON request/response contracts, status handling, and endpoint flows.',
    relatedProjectSlugs: ['air-pollution-micro-monitoring-network', 'mentor-connect-app'],
  },

  // D. Databases
  {
    id: 'mysql',
    name: 'MySQL',
    primaryCategory: 'databases',
    categories: ['databases'],
    iconKey: 'mysql',
    description: 'Open-source relational database management system for structured schemas.',
    usage: 'Modeling normalized tables, foreign keys, and transactional queries.',
    relatedProjectSlugs: ['smart-queue-management-system'],
  },
  {
    id: 'mongodb',
    name: 'MongoDB',
    primaryCategory: 'databases',
    categories: ['databases'],
    iconKey: 'mongodb',
    description: 'Document-oriented NoSQL database suited for flexible JSON-like records.',
    usage: 'HackerRank 5-Star skill applied in prototypes and sanitized query tooling in EurekaX.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant', 'student-marketplace'],
  },
  {
    id: 'qdrant',
    name: 'Qdrant',
    primaryCategory: 'databases',
    categories: ['databases', 'ai-ml'],
    iconKey: 'qdrant',
    description: 'High-performance vector similarity search engine for semantic embeddings and RAG.',
    usage: 'Indexed BGE document embeddings in the offline RAG pipeline of EurekaX.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant'],
  },
  {
    id: 'firebase',
    name: 'Firebase',
    primaryCategory: 'databases',
    categories: ['databases'],
    iconKey: 'firebase',
    description: 'Application platform offering real-time data sync, auth, and cloud storage.',
    usage: 'Prototyping authentication flows and real-time collaborative features.',
    relatedProjectSlugs: ['mentor-connect-app'],
  },

  // E. Data Analytics
  {
    id: 'power-bi',
    name: 'Power BI',
    primaryCategory: 'analytics',
    categories: ['analytics'],
    iconKey: 'powerbi',
    description: 'Business intelligence platform for interactive dashboards and data modeling.',
    usage: 'Designing visual KPI reports, slicers, and exploratory movie data dashboards.',
    learningStatus: 'Active Exploration',
    relatedProjectSlugs: ['movie-analytics-dashboard'],
  },
  {
    id: 'excel',
    name: 'Microsoft Excel',
    shortLabel: 'Excel',
    primaryCategory: 'analytics',
    categories: ['analytics'],
    iconKey: 'excel',
    description: 'Spreadsheet tool for tabular cleaning, pivot summaries, and quick analysis.',
    usage: 'Preparing structured datasets, formulas, and initial exploratory summaries.',
    relatedProjectSlugs: ['movie-analytics-dashboard'],
  },
  {
    id: 'python-data-analysis',
    name: 'Python for Data Analysis',
    shortLabel: 'Python Data',
    primaryCategory: 'analytics',
    categories: ['analytics'],
    iconKey: 'python-data',
    description: 'Applying Python scripting workflows to clean, transform, and analyze datasets.',
    usage: 'Building reproducible notebooks for exploratory analysis and insight extraction.',
    learningStatus: 'Active Exploration',
    relatedProjectSlugs: ['travel-itinerary-planner'],
  },
  {
    id: 'pandas',
    name: 'Pandas',
    primaryCategory: 'analytics',
    categories: ['analytics'],
    iconKey: 'pandas',
    description: 'DataFrame library for tabular manipulation, grouping, and missing-value handling.',
    usage: 'Wrangling CSV/tabular datasets, aggregations, and feature preparation.',
    relatedProjectSlugs: [],
  },
  {
    id: 'numpy',
    name: 'NumPy',
    primaryCategory: 'analytics',
    categories: ['analytics'],
    iconKey: 'numpy',
    description: 'Numerical array computing library underpinning Python data science stacks.',
    usage: 'Vectorized calculations, array transformations, and statistical foundations.',
    relatedProjectSlugs: [],
  },
  {
    id: 'pyspark',
    name: 'PySpark',
    primaryCategory: 'analytics',
    categories: ['analytics'],
    iconKey: 'pyspark',
    description: 'Python API for Apache Spark distributed data processing.',
    usage: 'Exploring scalable DataFrame transformations and distributed analytics concepts.',
    learningStatus: 'Exploring',
    relatedProjectSlugs: [],
  },

  // F. AI & Machine Learning
  {
    id: 'machine-learning',
    name: 'Machine Learning',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'ml',
    description: 'Supervised and unsupervised algorithms learning patterns from structured data.',
    usage: 'Studying regression, classification, validation splits, and model evaluation.',
    learningStatus: 'Active Exploration',
    relatedProjectSlugs: [],
  },
  {
    id: 'deep-learning',
    name: 'Deep Learning',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'dl',
    description: 'Multi-layer neural architectures for representation learning and complex inputs.',
    usage: 'Understanding neural network mechanics, activation layers, and training concepts.',
    relatedProjectSlugs: [],
  },
  {
    id: 'generative-ai',
    name: 'Generative AI',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'genai',
    description: 'Large language models and synthesis workflows for intelligent assistants.',
    usage: 'Exploring prompt design, grounded assistants, and context-aware user experiences.',
    learningStatus: 'Active Exploration',
    relatedProjectSlugs: [],
  },
  {
    id: 'data-science',
    name: 'Data Science',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml', 'analytics'],
    iconKey: 'datascience',
    description: 'End-to-end statistical inquiry combining data engineering, modeling, and storytelling.',
    usage: 'Connecting exploratory data analysis with hypothesis testing and decision insights.',
    relatedProjectSlugs: ['movie-analytics-dashboard'],
  },
  {
    id: 'langchain',
    name: 'LangChain',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'langchain',
    description: 'Framework for composing LLM prompts, tools, memory, and retrieval chains.',
    usage: 'Built the RAG retrieval pipeline pairing BGE embeddings and Qdrant in EurekaX.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant'],
  },
  {
    id: 'langgraph',
    name: 'LangGraph',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'langgraph',
    description: 'Stateful graph orchestration library for multi-step agentic LLM workflows.',
    usage: 'Orchestrated specialized multi-agent workflows in EurekaX – Local LLM Assistant.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant'],
  },
  {
    id: 'llms-rag',
    name: 'LLMs & RAG',
    shortLabel: 'LLMs / RAG',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'rag',
    description: 'Retrieval-Augmented Generation and local LLM orchestration with grounded context.',
    usage: 'Built offline document-search pipelines, prompt-injection guardrails, and streaming chat.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant', 'vyapaar-insights'],
  },
  {
    id: 'ollama',
    name: 'Ollama',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml', 'tools'],
    iconKey: 'ollama',
    description: 'Local LLM serving runtime for private, offline inference with open-weights models.',
    usage: 'Served Qwen3 8B completely offline inside EurekaX – Local LLM Assistant.',
    relatedProjectSlugs: ['eurekax-local-llm-assistant'],
  },

  // G. Cloud & DevOps
  {
    id: 'aws',
    name: 'AWS',
    primaryCategory: 'cloud-devops',
    categories: ['cloud-devops'],
    iconKey: 'aws',
    description: 'Amazon Web Services cloud computing platform for compute, storage, and data services.',
    usage: 'AWS Cloud Practitioner Essentials (Coursera) certified foundation across IAM, EC2, and S3.',
    relatedProjectSlugs: [],
  },
  {
    id: 'azure',
    name: 'Microsoft Azure',
    shortLabel: 'Azure',
    primaryCategory: 'cloud-devops',
    categories: ['cloud-devops'],
    iconKey: 'azure',
    description: 'Microsoft cloud ecosystem integrating well with analytics, .NET, and data tooling.',
    usage: 'Exploring cloud hosting, data concepts, and Microsoft developer integrations.',
    learningStatus: 'Exploring',
    relatedProjectSlugs: [],
  },
  {
    id: 'docker',
    name: 'Docker',
    primaryCategory: 'cloud-devops',
    categories: ['cloud-devops'],
    iconKey: 'docker',
    description: 'Containerization platform packaging applications and dependencies consistently.',
    usage: 'Learning container images, Dockerfiles, and reproducible local environments.',
    relatedProjectSlugs: [],
  },
  {
    id: 'git',
    name: 'Git',
    primaryCategory: 'cloud-devops',
    categories: ['cloud-devops'],
    iconKey: 'git',
    description: 'Distributed version control for tracking code history and collaborative branching.',
    usage: 'Daily commit workflows, branching, and clean change management.',
    relatedProjectSlugs: [],
  },
  {
    id: 'github',
    name: 'GitHub',
    primaryCategory: 'cloud-devops',
    categories: ['cloud-devops'],
    iconKey: 'github',
    description: 'Collaborative code hosting platform for repositories, pull requests, and documentation.',
    usage: 'Managing project source code, README documentation, and issue tracking.',
    relatedProjectSlugs: [],
  },

  // H. Development Tools
  {
    id: 'vscode',
    name: 'Visual Studio Code',
    shortLabel: 'VS Code',
    primaryCategory: 'tools',
    categories: ['tools'],
    iconKey: 'vscode',
    description: 'Primary extensible code editor for web, Python, and TypeScript workflows.',
    usage: 'Daily coding, debugging, linting, and integrated terminal workflows.',
    relatedProjectSlugs: [],
  },
  {
    id: 'jupyter',
    name: 'Jupyter Notebook',
    shortLabel: 'Jupyter',
    primaryCategory: 'tools',
    categories: ['tools'],
    iconKey: 'jupyter',
    description: 'Interactive computational notebook pairing live code cells with visualizations.',
    usage: 'Data exploration, step-by-step Python experiments, and ML prototyping.',
    relatedProjectSlugs: [],
  },
  {
    id: 'anaconda',
    name: 'Anaconda',
    primaryCategory: 'tools',
    categories: ['tools'],
    iconKey: 'anaconda',
    description: 'Python distribution and environment manager tailored for data science packages.',
    usage: 'Managing isolated conda environments for Pandas, NumPy, and notebook tools.',
    relatedProjectSlugs: [],
  },
  {
    id: 'mysql-workbench',
    name: 'MySQL Workbench',
    shortLabel: 'MySQL WB',
    primaryCategory: 'tools',
    categories: ['tools', 'databases'],
    iconKey: 'workbench',
    description: 'Visual database tool for ER modeling, SQL querying, and schema inspection.',
    usage: 'Designing ER diagrams and validating relational table structures.',
    relatedProjectSlugs: ['smart-queue-management-system'],
  },
  {
    id: 'power-bi-desktop',
    name: 'Power BI Desktop',
    shortLabel: 'Power BI Desktop',
    primaryCategory: 'tools',
    categories: ['tools', 'analytics'],
    iconKey: 'powerbi-desktop',
    description: 'Desktop authoring studio for Power Query transforms, DAX, and interactive reports.',
    usage: 'Authoring visual report pages and refining dashboard layouts.',
    relatedProjectSlugs: ['movie-analytics-dashboard'],
  },
  {
    id: 'scikit-learn',
    name: 'Scikit-learn',
    shortLabel: 'Scikit-learn',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml', 'analytics'],
    iconKey: 'scikit',
    description: 'Python machine learning toolkit for regression, preprocessing, scaling, and evaluation.',
    usage: 'Applied in AQI Prediction System and Vyapaar Insights forecasting pipelines.',
    relatedProjectSlugs: ['aqi-prediction-system', 'vyapaar-insights'],
  },
  {
    id: 'eda',
    name: 'Exploratory Data Analysis',
    shortLabel: 'EDA',
    primaryCategory: 'analytics',
    categories: ['analytics', 'ai-ml'],
    iconKey: 'eda',
    description: 'Statistical exploration, anomaly detection, and trend discovery on structured datasets.',
    usage: 'Used before feature engineering across analytics dashboards and ML models.',
    relatedProjectSlugs: ['vyapaar-insights', 'aqi-prediction-system'],
  },
  {
    id: 'tableau',
    name: 'Tableau',
    primaryCategory: 'analytics',
    categories: ['analytics'],
    iconKey: 'tableau',
    description: 'Visual analytics platform for interactive business dashboards and data interpretation.',
    usage: 'Designing clear visual aggregations and metric storytelling dashboards.',
    relatedProjectSlugs: [],
  },
];

export type SkillStage = 'Project & Coursework' | 'Active Exploration';

export type SkillStageFilter = 'all' | 'applied' | 'exploring';

export function getSkillStage(skill: SkillItem): SkillStage {
  return skill.learningStatus ? 'Active Exploration' : 'Project & Coursework';
}

export const currentlyExploringSkills: ExploringSkillTopic[] = [
  {
    id: 'adv-sql',
    name: 'Advanced SQL',
    domain: 'Data Analytics',
    note: 'CTEs, window functions, and analytical query patterns',
  },
  {
    id: 'py-ds',
    name: 'Python for Data Science',
    domain: 'Analytics & Modeling',
    note: 'Structured data cleaning, EDA, and visualization workflows',
  },
  {
    id: 'power-bi-exp',
    name: 'Power BI',
    domain: 'Business Intelligence',
    note: 'Data modeling, interactive slicers, and KPI storytelling',
  },
  {
    id: 'ml-exp',
    name: 'Machine Learning',
    domain: 'AI / ML',
    note: 'Supervised learning baselines and model evaluation',
  },
  {
    id: 'genai-exp',
    name: 'Generative AI',
    domain: 'AI Engineering',
    note: 'Grounded prompt pipelines and conversational interfaces',
  },
  {
    id: 'pyspark-exp',
    name: 'PySpark',
    domain: 'Distributed Data',
    note: 'Large-scale tabular transformation concepts',
  },
  {
    id: 'cloud-exp',
    name: 'Cloud Technologies',
    domain: 'AWS & Azure',
    note: 'Core cloud compute, storage, and deployment fundamentals',
  },
];

export const skillsData: SkillItem[] = applySkillOverrides(baseSkillsData);
