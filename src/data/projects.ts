import { applyProjectOverrides } from './overrides';

export type ProjectCategory =
  | 'Web Development'
  | 'Data Analytics'
  | 'Python'
  | 'AI / ML'
  | 'IoT'
  | 'Cloud';

export type ProjectStatus =
  | 'Completed'
  | 'In Progress'
  | 'Prototype'
  | 'Concept'
  | 'Planned'
  | 'Archived'
  | 'Project';

export type ProjectThumbnailVariant =
  | 'vyapaar'
  | 'eurekax'
  | 'aqi'
  | 'travel'
  | 'mentor'
  | 'movie'
  | 'queue'
  | 'pollution'
  | 'marketplace';

export type CaseStudyFeatureIcon =
  | 'map'
  | 'compass'
  | 'users'
  | 'barChart'
  | 'clock'
  | 'cpu'
  | 'shield'
  | 'layers'
  | 'search'
  | 'sparkles';

export interface ProjectGalleryItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  kind?: 'Screenshot' | 'Dashboard Preview' | 'Architecture Diagram' | 'UI Preview';
}

export interface ProjectStackGroup {
  category:
    | 'Programming Languages'
    | 'Frontend'
    | 'Backend'
    | 'Database'
    | 'Frameworks & Libraries'
    | 'Cloud & Deployment'
    | 'Tools'
    | 'Data & BI'
    | 'Hardware & IoT';
  items: { name: string; iconKey?: string }[];
}

export interface ProjectDetails {
  overview: string;
  problemStatement: string;
  proposedSolution: string;
  keyFeatures: string[];
  techStack: { layer: string; tools: string[] }[];
  implementationDetails: string;
  challengesAndLearnings: string[];
}

export interface ProjectCaseStudyData {
  overview: {
    whatItIs: string;
    whyCreated: string;
    intendedUsers: string;
    primaryObjective: string;
  };
  problem: {
    existingChallenge: string;
    userDifficulties: string;
    existingLimitations: string;
    whyUseful: string;
  };
  solution: {
    proposedApproach: string;
    mainWorkflow: string[];
    implementedFeatures: string[];
    plannedFeatures: string[];
    userExperience: string;
    expectedBenefits: string[];
  };
  features: {
    title: string;
    description: string;
    icon: CaseStudyFeatureIcon;
  }[];
  categorizedTechStack: ProjectStackGroup[];
  architecture: {
    available: boolean;
    summary: string;
    nodes?: { label: string; role: string }[];
    placeholderNote?: string;
  };
  developmentProcess: {
    stage: string;
    status: 'Completed' | 'Concept Stage' | 'Planned';
    summary: string;
  }[];
  challengesAndLearnings: {
    challenges: string[];
    solutions: string[];
    keyLearnings: string[];
  };
  relatedSlugs: string[];
}

export interface ProjectRecord {
  id: string;
  slug: string;
  aliases?: string[];
  title: string;
  shortDescription: string;
  category: ProjectCategory;
  categories: ProjectCategory[];
  technologies: string[];
  status: ProjectStatus;
  featuredOnHome: boolean;
  spotlight?: boolean;
  thumbnailVariant: ProjectThumbnailVariant;
  screenshots: string[];
  gallery: ProjectGalleryItem[];
  githubUrl: string | null;
  liveUrl: string | null;
  details: ProjectDetails;
  caseStudy: ProjectCaseStudyData;
}

export const projectFilterCategories: ('All' | ProjectCategory)[] = [
  'All',
  'Web Development',
  'Data Analytics',
  'Python',
  'AI / ML',
  'IoT',
];

export const baseProjectsData: ProjectRecord[] = [
  {
    id: 'vyapaar-insights',
    slug: 'vyapaar-insights',
    title: 'Vyapaar Insights',
    shortDescription:
      'An AI-powered system for trend prediction, churn prediction, and business forecasting featuring predictive analytics and an integrated AI assistant.',
    category: 'AI / ML',
    categories: ['AI / ML', 'Data Analytics', 'Python'],
    technologies: ['Python', 'Machine Learning', 'Data Analysis'],
    status: 'Completed',
    featuredOnHome: true,
    thumbnailVariant: 'vyapaar',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: 'https://vyapar-project-production.up.railway.app/',
    details: {
      overview:
        'An AI-powered system built for trend prediction, churn prediction, and business forecasting, combining predictive analytics with interactive data visualization and an integrated AI assistant.',
      problemStatement:
        'Small and growing businesses need accessible forecasting and churn signals without manually stitching spreadsheets or opaque analytical reports.',
      proposedSolution:
        'Combine feature engineering, predictive modeling, interactive metric visuals, and an integrated AI insight assistant in one unified web workspace.',
      keyFeatures: [
        'Trend prediction and business forecasting pipelines',
        'Customer churn risk modeling and segmentation signals',
        'Integrated AI assistant for interactive insight generation and decision support',
      ],
      techStack: [
        { layer: 'Core Language', tools: ['Python'] },
        { layer: 'ML & Analytics', tools: ['Machine Learning', 'Data Analysis'] },
      ],
      implementationDetails:
        'Built end-to-end with feature engineering workflows, predictive regression/classification routines, and cloud deployment on Railway.',
      challengesAndLearnings: [
        'Connecting machine learning predictions cleanly with human-readable AI summaries',
        'Designing reliable preprocessing steps for varied business datasets',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'An AI-powered business forecasting, churn prediction, and trend analytics application.',
        whyCreated:
          'To translate predictive ML models and complex data tables into clear, actionable business insights.',
        intendedUsers: 'Business analysts, founders, and decision-makers.',
        primaryObjective: 'Deliver trend forecasting, churn estimation, and AI-guided analytics in a deployed interface.',
      },
      problem: {
        existingChallenge:
          'Raw operational data often hides emerging customer churn and seasonal demand shifts.',
        userDifficulties:
          'Non-technical decision-makers struggle to extract forward-looking trends directly from raw spreadsheets.',
        existingLimitations:
          'Static dashboards report past numbers without pairing predictive forecasts with conversational exploration.',
        whyUseful:
          'Combines predictive ML insights, visualizations, and AI-assisted explanation in one live application.',
      },
      solution: {
        proposedApproach:
          'Apply feature engineering, predictive analytics pipelines, visual charting, and an AI assistant layer.',
        mainWorkflow: [
          'Ingest and preprocess historical business data',
          'Run trend forecasting and churn prediction models',
          'Inspect charts alongside AI-generated insight summaries',
        ],
        implementedFeatures: [
          'Trend prediction & business forecasting',
          'Churn prediction analytics',
          'Integrated AI assistant & interactive visualization',
        ],
        plannedFeatures: [],
        userExperience: 'Clean dashboard layout pairing charts with instant AI interpretation.',
        expectedBenefits: ['Faster business decision-making powered by predictive insights'],
      },
      features: [
        {
          title: 'Trend & Demand Forecasting',
          description: 'Predictive analytics modeling future performance trajectories.',
          icon: 'barChart',
        },
        {
          title: 'Churn Prediction',
          description: 'Identify retention risk indicators through engineered data features.',
          icon: 'users',
        },
        {
          title: 'Integrated AI Assistant',
          description: 'Natural-language insight generation supporting decision workflows.',
          icon: 'sparkles',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Programming Languages',
          items: [{ name: 'Python', iconKey: 'python' }],
        },
        {
          category: 'Data & BI',
          items: [
            { name: 'Machine Learning', iconKey: 'ml' },
            { name: 'Data Analysis', iconKey: 'python-data' },
          ],
        },
      ],
      architecture: {
        available: true,
        summary: 'Data Ingestion -> Feature Engineering -> Predictive ML Models -> Visualization & AI Assistant',
        nodes: [
          { label: 'Dataset Input', role: 'Business records & features' },
          { label: 'ML Pipeline', role: 'Trend & churn prediction models' },
          { label: 'AI & Visuals', role: 'Insight generation & web UI' },
        ],
      },
      developmentProcess: [
        {
          stage: 'Feature Engineering & Modeling',
          status: 'Completed',
          summary: 'Developed predictive pipelines and optimization workflows.',
        },
        {
          stage: 'AI Integration & Deployment',
          status: 'Completed',
          summary: 'Integrated conversational insights and deployed live on Railway.',
        },
      ],
      challengesAndLearnings: {
        challenges: ['Aligning model accuracy with fast, clear visual explanations.'],
        solutions: ['Paired structured visual summaries with concise AI-driven commentary.'],
        keyLearnings: ['End-to-end deployment bridges the gap between notebooks and usable AI tools.'],
      },
      relatedSlugs: ['eurekax-local-llm-assistant', 'aqi-prediction-system'],
    },
  },
  {
    id: 'eurekax-local-llm-assistant',
    slug: 'eurekax-local-llm-assistant',
    title: 'EurekaX – Local LLM Assistant',
    shortDescription:
      'A fully offline, enterprise-grade AI assistant combining local LLM inference (Ollama, Qwen3 8B), a RAG pipeline (LangChain, BGE embeddings, Qdrant), and a LangGraph multi-agent system.',
    category: 'AI / ML',
    categories: ['AI / ML', 'Python', 'Web Development'],
    technologies: ['Python', 'FastAPI', 'Next.js', 'LangGraph', 'Qdrant', 'Ollama'],
    status: 'Completed',
    featuredOnHome: true,
    thumbnailVariant: 'eurekax',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'A fully offline, enterprise-grade AI assistant integrating local model serving via Ollama (Qwen3 8B), semantic document retrieval with LangChain, BGE embeddings, and Qdrant vector storage, plus a LangGraph multi-agent system backed by FastAPI and Next.js.',
      problemStatement:
        'Teams working with internal documents and databases need AI assistance with strict offline privacy, access controls, query safety, and prompt-injection protection.',
      proposedSolution:
        'Combine an offline Qwen3 8B + Qdrant RAG pipeline and specialized LangGraph agents behind a hardened FastAPI API (JWT auth, RBAC, audit logging, SQL/MongoDB sanitization, rate limiting) and a Next.js streaming workspace.',
      keyFeatures: [
        'Offline local LLM execution (Ollama + Qwen3 8B) paired with LangChain + BGE embeddings + Qdrant RAG',
        'LangGraph multi-agent orchestration with specialized domain agents',
        'FastAPI security layer with JWT authentication, RBAC, audit logging, SQL/MongoDB query sanitization, prompt-injection guardrails, and rate limiting',
        'Next.js (React, TypeScript) frontend featuring streaming chat, SQL editor, data-governance catalog, and admin views',
      ],
      techStack: [
        { layer: 'AI & Orchestration', tools: ['Ollama', 'Qwen3 8B', 'LangChain', 'LangGraph', 'Qdrant', 'BGE Embeddings'] },
        { layer: 'Backend Security API', tools: ['Python', 'FastAPI', 'JWT', 'RBAC'] },
        { layer: 'Frontend Workspace', tools: ['Next.js', 'React', 'TypeScript'] },
      ],
      implementationDetails:
        'Architected offline retrieval-augmented generation and stateful LangGraph multi-agent flows served via FastAPI with strict input sanitization, audit logs, and streaming Next.js UI panels.',
      challengesAndLearnings: [
        'Securing AI database queries against injection while keeping streaming responses fast',
        'Coordinating multiple specialized LangGraph agents with deterministic access-control rules',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'A fully offline, enterprise-oriented local LLM assistant combining RAG document search, specialized multi-agent workflows, secure FastAPI governance, and a Next.js workspace.',
        whyCreated:
          'To enable private, controllable AI querying across documents and structured databases without sending sensitive data to external cloud APIs.',
        intendedUsers: 'Engineering and data teams requiring offline AI workflows with RBAC, governance, and query guardrails.',
        primaryObjective: 'Deliver offline RAG + multi-agent reasoning paired with enterprise-style authentication, sanitization, and auditability.',
      },
      problem: {
        existingChallenge:
          'Cloud LLM wrappers expose sensitive internal data and lack granular permissions or query sanitization checks.',
        userDifficulties:
          'Developers struggle to combine local LLMs cleanly with structured SQL/MongoDB governance, prompt-injection checks, and responsive streaming interfaces.',
        existingLimitations:
          'Single-prompt scripts lack multi-agent specialization, role-based access control, and persistent audit logs.',
        whyUseful:
          'Unifies offline Qdrant vector search, LangGraph routing, hardened FastAPI security middleware, and Next.js governance tools.',
      },
      solution: {
        proposedApproach:
          'Pair local Ollama Qwen3 8B inference and BGE + Qdrant vector indexing with LangGraph agents behind FastAPI RBAC & sanitization guards.',
        mainWorkflow: [
          'Authenticate user via JWT and enforce role-based access permissions',
          'Scan prompts with injection guardrails and route tasks via LangGraph agents',
          'Retrieve grounded chunks from Qdrant (BGE embeddings) or sanitized SQL/MongoDB queries',
          'Stream grounded answers to Next.js chat, SQL editor, and governance catalog panels',
        ],
        implementedFeatures: [
          'Offline RAG pipeline (LangChain, BGE embeddings, Qdrant vector DB) with Ollama Qwen3 8B',
          'LangGraph multi-agent system with specialized agents',
          'FastAPI backend with JWT auth, RBAC, audit logging, SQL/MongoDB query sanitization, prompt-injection guardrails, and rate limiting',
          'Next.js (React, TypeScript) UI with streaming chat, SQL editor, data-governance catalog, and admin pages',
        ],
        plannedFeatures: [],
        userExperience: 'Responsive Next.js streaming workspace integrating chat, SQL tooling, governance visibility, and role-aware admin controls.',
        expectedBenefits: [
          '100% offline data privacy with traceable audit logs and safeguarded database access',
        ],
      },
      features: [
        {
          title: 'Offline RAG & Local LLM',
          description: 'Combines Ollama (Qwen3 8B), LangChain, BGE embeddings, and Qdrant vector retrieval.',
          icon: 'sparkles',
        },
        {
          title: 'LangGraph Multi-Agent Routing',
          description: 'Coordinates specialized reasoning agents over document and database tasks.',
          icon: 'layers',
        },
        {
          title: 'Hardened FastAPI Governance',
          description: 'JWT auth, RBAC, audit logs, SQL/MongoDB sanitization, prompt-injection guardrails, and rate limiting.',
          icon: 'shield',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Frameworks & Libraries',
          items: [
            { name: 'LangGraph', iconKey: 'langgraph' },
            { name: 'LangChain', iconKey: 'langchain' },
            { name: 'FastAPI', iconKey: 'fastapi' },
          ],
        },
        {
          category: 'Frontend',
          items: [
            { name: 'Next.js', iconKey: 'nextjs' },
            { name: 'React', iconKey: 'react' },
            { name: 'TypeScript', iconKey: 'typescript' },
          ],
        },
        {
          category: 'Data & BI',
          items: [
            { name: 'Qdrant', iconKey: 'qdrant' },
            { name: 'Ollama', iconKey: 'ollama' },
          ],
        },
      ],
      architecture: {
        available: true,
        summary: 'Next.js Streaming UI -> FastAPI Security & RBAC -> LangGraph Agents -> Qdrant RAG + Ollama (Qwen3 8B)',
        nodes: [
          { label: 'Next.js Frontend', role: 'Streaming chat, SQL editor & governance catalog' },
          { label: 'FastAPI Guardrails', role: 'JWT, RBAC, sanitization, audit logs & rate limits' },
          { label: 'LangGraph & Ollama', role: 'Multi-agent routing with Qdrant RAG + Qwen3 8B' },
        ],
      },
      developmentProcess: [
        {
          stage: 'Local RAG & Agent Architecture',
          status: 'Completed',
          summary: 'Integrated Ollama Qwen3 8B, BGE embeddings, Qdrant, and LangGraph specialized agents.',
        },
        {
          stage: 'Backend Guardrails & Next.js UI',
          status: 'Completed',
          summary: 'Built FastAPI RBAC/audit security layer and Next.js streaming workspace.',
        },
      ],
      challengesAndLearnings: {
        challenges: ['Preventing prompt injection and unsafe database queries inside autonomous multi-agent loops.'],
        solutions: ['Added FastAPI query sanitization, prompt guardrails, RBAC enforcement, and audit logging.'],
        keyLearnings: ['Enterprise AI requires strong security boundaries around vector retrieval and SQL/NoSQL execution.'],
      },
      relatedSlugs: ['vyapaar-insights', 'aqi-prediction-system'],
    },
  },
  {
    id: 'aqi-prediction-system',
    slug: 'aqi-prediction-system',
    title: 'AQI Prediction System',
    shortDescription:
      'A machine learning system for time-series forecasting and air pollution trend prediction using preprocessing, feature scaling, and regression models.',
    category: 'AI / ML',
    categories: ['AI / ML', 'Data Analytics', 'Python'],
    technologies: ['Python', 'Scikit-learn'],
    status: 'Completed',
    featuredOnHome: true,
    thumbnailVariant: 'aqi',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'A machine learning model built for time-series forecasting and pollution trend prediction, leveraging Scikit-learn preprocessing, feature scaling, and regression evaluation.',
      problemStatement:
        'Environmental air quality readings fluctuate significantly across time, making raw measurements hard to anticipate ahead of pollution spikes.',
      proposedSolution:
        'Clean historical pollutant time-series records, scale numerical features consistently, and train Scikit-learn regression models to forecast future AQI trends.',
      keyFeatures: [
        'Data cleaning and temporal preprocessing for pollutant datasets',
        'Standardized feature scaling pipelines with Scikit-learn',
        'Regression-based time-series AQI forecasting and error analysis',
      ],
      techStack: [
        { layer: 'Core Language', tools: ['Python'] },
        { layer: 'ML Framework', tools: ['Scikit-learn'] },
      ],
      implementationDetails:
        'Structured regression modeling workflow comparing scaling transformations and model performance metrics on air quality data.',
      challengesAndLearnings: [
        'Handling skewed environmental feature distributions through proper scaling',
        'Structuring reproducible train/test splits for time-ordered readings',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'A supervised machine learning pipeline forecasting Air Quality Index trends from environmental readings.',
        whyCreated:
          'To apply preprocessing, scaling, and regression modeling to environmental public-health data.',
        intendedUsers: 'Researchers, environmental analysts, and ML learners.',
        primaryObjective: 'Predict pollution trend trajectories reliably from historical data.',
      },
      problem: {
        existingChallenge: 'Reactive monitoring only reveals poor air quality after exposure occurs.',
        userDifficulties: 'Unscaled multi-pollutant measurements degrade linear and distance-based predictors.',
        existingLimitations: 'Requires disciplined preprocessing to prevent data leakage across time windows.',
        whyUseful: 'Complements localized sensor monitoring with forward-looking trend estimates.',
      },
      solution: {
        proposedApproach:
          'Construct an end-to-end Python & Scikit-learn preprocessing + regression pipeline.',
        mainWorkflow: [
          'Preprocess missing and noisy environmental observations',
          'Apply feature scaling transformations',
          'Train and evaluate regression models on historical AQI trends',
        ],
        implementedFeatures: [
          'Time-series data preprocessing',
          'Feature scaling pipeline',
          'Regression forecasting model evaluation',
        ],
        plannedFeatures: [],
        userExperience: 'Clear model pipeline output tracking predicted pollution levels.',
        expectedBenefits: ['Earlier visibility into elevated air pollution trends'],
      },
      features: [
        {
          title: 'Preprocessing Pipeline',
          description: 'Handles missing environmental values and temporal alignment cleanly.',
          icon: 'layers',
        },
        {
          title: 'Feature Scaling',
          description: 'Normalizes multi-pollutant scales for stable regression weights.',
          icon: 'cpu',
        },
        {
          title: 'Regression Forecasting',
          description: 'Predicts upcoming AQI trajectories using Scikit-learn estimators.',
          icon: 'barChart',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Programming Languages',
          items: [{ name: 'Python', iconKey: 'python' }],
        },
        {
          category: 'Frameworks & Libraries',
          items: [{ name: 'Scikit-learn', iconKey: 'scikit' }],
        },
      ],
      architecture: {
        available: true,
        summary: 'Raw Pollutant Dataset -> Cleaning & Feature Scaling -> Scikit-learn Regression -> AQI Forecast',
        nodes: [
          { label: 'Pollutant Series', role: 'Historical air quality observations' },
          { label: 'Preprocessing', role: 'Cleaning & Scikit-learn scaling' },
          { label: 'Regressor', role: 'Trend prediction & error evaluation' },
        ],
      },
      developmentProcess: [
        {
          stage: 'Data Preparation & Scaling',
          status: 'Completed',
          summary: 'Applied preprocessing and feature scaling workflows.',
        },
        {
          stage: 'Regression Modeling',
          status: 'Completed',
          summary: 'Trained and refined Scikit-learn models for trend prediction.',
        },
      ],
      challengesAndLearnings: {
        challenges: ['Balancing feature scaling sensitivity across diverse air quality attributes.'],
        solutions: ['Integrated standardized Scikit-learn transformations inside the evaluation flow.'],
        keyLearnings: ['Preprocessing quality drives regression stability in time-series tasks.'],
      },
      relatedSlugs: ['air-pollution-micro-monitoring-network', 'vyapaar-insights'],
    },
  },
  {
    id: 'movie-analytics-dashboard',
    slug: 'movie-analytics-dashboard',
    title: 'Movie Analytics Dashboard',
    shortDescription:
      'An interactive Power BI dashboard concept for exploring movie-related data and presenting meaningful insights through visual analytics.',
    category: 'Data Analytics',
    categories: ['Data Analytics'],
    technologies: ['Power BI', 'Data Analytics', 'Data Visualization'],
    status: 'Concept',
    featuredOnHome: true,
    spotlight: true,
    thumbnailVariant: 'movie',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'An interactive Power BI dashboard concept designed to explore movie-related datasets, uncover genre and release trends, and surface clear visual comparisons across ratings and attributes.',
      problemStatement:
        'Raw film metadata spanning genres, release years, ratings, and regional patterns is difficult to interpret directly in tabular spreadsheets.',
      proposedSolution:
        'Structure a clean analytical data model in Power BI paired with interactive slicers, dynamic visual hierarchies, and intuitive comparison charts for quick exploration.',
      keyFeatures: [
        'Multi-dimensional filtering by genre, release timeframe, and category',
        'Interactive visual cards highlighting key rating and distribution breakdowns',
        'Clean dashboard layout optimized for decision-makers and data storytelling',
      ],
      techStack: [
        { layer: 'BI & Visualization', tools: ['Power BI', 'Data Visualization'] },
        { layer: 'Analysis', tools: ['Data Analytics'] },
      ],
      implementationDetails:
        'Structured around a modular Power BI report layout prioritizing visual hierarchy, consistent color semantics, and responsive drill-down exploration.',
      challengesAndLearnings: [
        'Balancing visual density with readability across multi-chart analytical views',
        'Designing clean category hierarchies and intuitive filter interactions',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'An interactive Power BI dashboard concept focused on exploring movie-related datasets visually.',
        whyCreated:
          'Created to practice turning raw entertainment tabular records into clean, scannable analytical dashboards.',
        intendedUsers:
          'Students, film enthusiasts, and analysts seeking quick genre, release-period, and rating breakdowns.',
        primaryObjective:
          'Present movie dataset patterns clearly through structured charts and interactive filtering.',
      },
      problem: {
        existingChallenge:
          'Large movie spreadsheets contain overlapping genres, years, and attributes that are slow to inspect manually.',
        userDifficulties:
          'Scanning raw rows makes it hard to spot distribution trends or compare categories side by side.',
        existingLimitations:
          'Static tables lack interactive cross-filtering and visual hierarchy.',
        whyUseful:
          'A unified dashboard lets viewers slice attributes dynamically and read trends at a glance.',
      },
      solution: {
        proposedApproach:
          'Organize movie metadata inside a clean Power BI report canvas with KPI summary cards, distribution bars, and slicer controls.',
        mainWorkflow: [
          'Load and clean tabular movie attributes',
          'Structure genre and release-year relationships',
          'Explore distributions with interactive chart slicers',
        ],
        implementedFeatures: [],
        plannedFeatures: [
          'Interactive multi-dimensional filtering by genre and release window',
          'Visual KPI cards and comparative bar/donut charts',
          'Consistent emerald-toned analytical visual hierarchy',
        ],
        userExperience:
          'Clean dashboard layout minimizing visual clutter so key insights stand out immediately.',
        expectedBenefits: [
          'Faster exploratory filtering across movie attributes',
          'Clearer visual storytelling compared to raw CSV tables',
        ],
      },
      features: [
        {
          title: 'Multi-Attribute Slicers',
          description: 'Filter views interactively by genre, timeframe, and movie category.',
          icon: 'search',
        },
        {
          title: 'Visual KPI Breakdown',
          description: 'Surface summary figures and category comparisons in structured cards.',
          icon: 'barChart',
        },
        {
          title: 'Focused Report Canvas',
          description: 'Prioritize spacing and readable labels over overcrowded charts.',
          icon: 'layers',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Data & BI',
          items: [
            { name: 'Power BI', iconKey: 'powerbi' },
            { name: 'Data Analytics', iconKey: 'datascience' },
            { name: 'Data Visualization', iconKey: 'powerbi-desktop' },
          ],
        },
      ],
      architecture: {
        available: false,
        summary:
          'Conceptual BI reporting flow from structured movie dataset preparation to interactive Power BI visual layers.',
        placeholderNote:
          'Detailed data-source schema and published PBIX architecture diagram can be attached once finalized.',
      },
      developmentProcess: [
        {
          stage: 'Problem Identification',
          status: 'Completed',
          summary: 'Identified friction in exploring multi-attribute movie tables manually.',
        },
        {
          stage: 'Research and Planning',
          status: 'Concept Stage',
          summary: 'Mapped useful chart groupings, slicers, and analytical dimensions.',
        },
        {
          stage: 'Design',
          status: 'Concept Stage',
          summary: 'Planned KPI card placement and dashboard visual hierarchy.',
        },
      ],
      challengesAndLearnings: {
        challenges: [
          'Keeping multi-chart dashboards readable without crowding labels or legends.',
        ],
        solutions: [
          'Grouping related metrics into focused zones paired with global slicers.',
        ],
        keyLearnings: [
          'Good dashboard design relies as much on visual restraint and clear hierarchy as on chart variety.',
        ],
      },
      relatedSlugs: ['travel-itinerary-planner', 'mentor-connect-app'],
    },
  },
  {
    id: 'travel-itinerary-planner',
    slug: 'travel-itinerary-planner',
    title: 'Travel Itinerary Planner',
    shortDescription:
      'A Python-based travel planning concept designed to help organize travel destinations and itinerary information.',
    category: 'Python',
    categories: ['Python'],
    technologies: ['Python', 'Geopy'],
    status: 'Concept',
    featuredOnHome: true,
    thumbnailVariant: 'travel',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'A Python-based travel planning concept built around geolocation lookup and structured destination sequencing to simplify itinerary organization.',
      problemStatement:
        'Planning multi-stop travel routes manually often leads to scattered notes and suboptimal stop ordering without coordinate awareness.',
      proposedSolution:
        'Leverage Python and Geopy geocoding utilities to resolve destination coordinates, calculate relative distances, and organize day-by-day travel plans cleanly.',
      keyFeatures: [
        'Destination coordinate resolution using Geopy',
        'Structured itinerary organization across multiple stops',
        'Modular Python foundation adaptable to route optimization logic',
      ],
      techStack: [
        { layer: 'Core Language', tools: ['Python'] },
        { layer: 'Geolocation', tools: ['Geopy'] },
      ],
      implementationDetails:
        'Designed around lightweight Python scripts exploring coordinate lookup, distance computation, and clean itinerary data structures.',
      challengesAndLearnings: [
        'Handling varied location query strings cleanly with geocoding services',
        'Structuring travel segments so distance and schedule logic remain decoupled',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'A Python-based travel planning concept focused on organizing destinations using geolocation coordinates.',
        whyCreated:
          'Explored as a practical way to apply Python scripting and Geopy coordinate utilities to trip planning.',
        intendedUsers:
          'Travelers and students looking to organize multi-stop trip destinations systematically.',
        primaryObjective:
          'Streamline destination lookup and structured itinerary planning using Python.',
      },
      problem: {
        existingChallenge:
          'Managing multi-destination trip lists manually often leaves route ordering disconnected from geography.',
        userDifficulties:
          'Estimating relative spacing between stops across scattered notes takes repetitive lookups.',
        existingLimitations:
          'Plain text itineraries lack programmatic coordinate awareness and distance checks.',
        whyUseful:
          'Resolving coordinates programmatically helps structure stops in a practical sequence.',
      },
      solution: {
        proposedApproach:
          'Use Python paired with the Geopy library to resolve destination locations and organize itinerary entries.',
        mainWorkflow: [
          'Accept destination names from the user',
          'Resolve latitude and longitude coordinates via Geopy',
          'Compute relative distances and assemble ordered itinerary steps',
        ],
        implementedFeatures: [],
        plannedFeatures: [
          'Geocoding destination names with Geopy',
          'Distance calculation between consecutive travel stops',
          'Structured multi-day itinerary output',
        ],
        userExperience:
          'Focused Python workflow turning destination names into structured, location-aware plans.',
        expectedBenefits: [
          'Clearer stop sequencing based on real geographic proximity',
          'Modular Python scripts extensible with UI or mapping layers later',
        ],
      },
      features: [
        {
          title: 'Geolocation Lookup',
          description: 'Resolve place names into geographic coordinates using Geopy.',
          icon: 'map',
        },
        {
          title: 'Structured Stop Ordering',
          description: 'Organize destinations logically into sequential itinerary segments.',
          icon: 'compass',
        },
        {
          title: 'Modular Python Core',
          description: 'Keep location resolution decoupled for future frontends or map integrations.',
          icon: 'layers',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Programming Languages',
          items: [{ name: 'Python', iconKey: 'python' }],
        },
        {
          category: 'Frameworks & Libraries',
          items: [{ name: 'Geopy', iconKey: 'python-data' }],
        },
      ],
      architecture: {
        available: true,
        summary:
          'Lightweight Python input → Geopy geocoding & distance computation → structured itinerary output flow.',
        nodes: [
          { label: 'Destination Input', role: 'User-entered place names & trip stops' },
          { label: 'Python + Geopy', role: 'Coordinate resolution & relative distance math' },
          { label: 'Itinerary Builder', role: 'Ordered destination schedule structure' },
        ],
      },
      developmentProcess: [
        {
          stage: 'Problem Identification',
          status: 'Completed',
          summary: 'Recognized friction in sequencing multi-stop itineraries without distance context.',
        },
        {
          stage: 'Research and Planning',
          status: 'Concept Stage',
          summary: 'Explored Geopy geocoders and geodesic distance utilities in Python.',
        },
        {
          stage: 'Requirements',
          status: 'Concept Stage',
          summary: 'Defined input location formats and fallback handling for unresolved queries.',
        },
      ],
      challengesAndLearnings: {
        challenges: [
          'Dealing with ambiguous place names and geocoder lookup edge cases.',
        ],
        solutions: [
          'Normalizing location strings and separating lookup validation from itinerary ordering.',
        ],
        keyLearnings: [
          'Practical experience combining external Python geolocation libraries with clean data structures.',
        ],
      },
      relatedSlugs: ['movie-analytics-dashboard', 'smart-queue-management-system'],
    },
  },
  {
    id: 'mentor-connect-app',
    slug: 'mentor-connect-app',
    aliases: ['mentor-connect'],
    title: 'Mentor Connect App',
    shortDescription:
      'A platform concept that connects students with seniors and alumni to encourage mentorship, guidance and knowledge sharing.',
    category: 'Web Development',
    categories: ['Web Development'],
    technologies: ['Web Development', 'Database', 'Application Development'],
    status: 'Concept',
    featuredOnHome: true,
    thumbnailVariant: 'mentor',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'A mentorship platform concept focused on bridging junior students, seniors, and alumni within an academic community for structured career and technical guidance.',
      problemStatement:
        'Students often lack an organized channel to discover relevant seniors or alumni aligned with their technical interests and academic goals.',
      proposedSolution:
        'Design a web application workflow featuring profile discovery, topic-based mentor matching, and structured communication between students and alumni.',
      keyFeatures: [
        'Student and alumni profile discovery organized by interest areas',
        'Structured mentorship request and guidance workflow',
        'Database-backed user and interaction modeling',
      ],
      techStack: [
        { layer: 'Frontend & Web', tools: ['Web Development', 'Application Development'] },
        { layer: 'Persistence', tools: ['Database'] },
      ],
      implementationDetails:
        'Planned with clear separation between student/mentor roles, searchable skill tags, and scalable relational or document data storage.',
      challengesAndLearnings: [
        'Designing an approachable onboarding flow for both students and busy alumni',
        'Modeling mentor discovery around shared academic and career tracks',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'A web application concept connecting junior students with experienced seniors and college alumni.',
        whyCreated:
          'Conceived to make academic, career, and technical mentorship more accessible within campus communities.',
        intendedUsers:
          'Undergraduate students seeking guidance and alumni or seniors willing to mentor.',
        primaryObjective:
          'Provide an organized discovery and mentorship communication workflow.',
      },
      problem: {
        existingChallenge:
          'Finding seniors or alumni with matching technical interests often depends on informal word of mouth.',
        userDifficulties:
          'Students hesitate to reach out cold without knowing who is open to mentoring or which topics they cover.',
        existingLimitations:
          'General social networks are noisy and lack campus-specific mentorship structure.',
        whyUseful:
          'A focused campus directory clarifies mentor availability, interests, and guidance topics.',
      },
      solution: {
        proposedApproach:
          'Create role-aware student and mentor profiles supported by topic filtering and structured mentorship requests.',
        mainWorkflow: [
          'Create student or mentor profile with interests',
          'Browse or filter mentors by technical domain',
          'Send a structured guidance request',
        ],
        implementedFeatures: [],
        plannedFeatures: [
          'Student and mentor role-based profiles',
          'Topic and skill tag discovery',
          'Database-backed mentorship request workflow',
        ],
        userExperience:
          'Approachable profile cards and lightweight request forms encouraging respectful, focused outreach.',
        expectedBenefits: [
          'Stronger knowledge sharing across student cohorts and alumni',
          'Clearer expectations for mentorship conversations',
        ],
      },
      features: [
        {
          title: 'Mentor Discovery',
          description: 'Browse seniors and alumni organized by domains and interests.',
          icon: 'users',
        },
        {
          title: 'Structured Guidance Requests',
          description: 'Initiate mentorship conversations around specific questions or goals.',
          icon: 'sparkles',
        },
        {
          title: 'Database Profile Model',
          description: 'Persist user roles, domain tags, and connection statuses cleanly.',
          icon: 'layers',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Frontend',
          items: [{ name: 'Web Development', iconKey: 'react' }],
        },
        {
          category: 'Database',
          items: [{ name: 'Database', iconKey: 'sql' }],
        },
        {
          category: 'Tools',
          items: [{ name: 'Application Development', iconKey: 'vscode' }],
        },
      ],
      architecture: {
        available: false,
        summary:
          'Conceptual client-server mentorship workflow backed by persistent user and request records.',
        placeholderNote:
          'Exact frontend framework, authentication provider, and database schema diagram remain configurable.',
      },
      developmentProcess: [
        {
          stage: 'Problem Identification',
          status: 'Completed',
          summary: 'Identified gap in structured campus senior/alumni mentorship discovery.',
        },
        {
          stage: 'Research and Planning',
          status: 'Concept Stage',
          summary: 'Outlined student/mentor user journeys and core data entities.',
        },
        {
          stage: 'Design',
          status: 'Concept Stage',
          summary: 'Conceptualized clean profile cards and request states.',
        },
      ],
      challengesAndLearnings: {
        challenges: [
          'Balancing low-friction student access with respectful boundaries for alumni time.',
        ],
        solutions: [
          'Designing structured topic-scoped request prompts instead of open-ended chat spam.',
        ],
        keyLearnings: [
          'User workflow design matters just as much as technical stack choices in community apps.',
        ],
      },
      relatedSlugs: ['student-marketplace', 'smart-queue-management-system'],
    },
  },
  {
    id: 'smart-queue-management-system',
    slug: 'smart-queue-management-system',
    title: 'Smart Queue Management System',
    shortDescription:
      'A proposed system to improve queue organization and reduce waiting-time friction in service environments.',
    category: 'Web Development',
    categories: ['Web Development'],
    technologies: ['Software Development', 'Database', 'Application Development'],
    status: 'Concept',
    featuredOnHome: false,
    thumbnailVariant: 'queue',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'A proposed queue organization system aimed at streamlining token issuance, queue visibility, and counter coordination in high-footfall service environments.',
      problemStatement:
        'Physical waiting lines frequently cause uncertainty, crowding, and inefficient counter allocation in clinics, offices, and campus service desks.',
      proposedSolution:
        'Provide structured digital token tracking, real-time status updates, and counter-side queue management backed by persistent state storage.',
      keyFeatures: [
        'Structured digital token generation and queue ordering',
        'Clear status visibility for visitors and service operators',
        'Database-driven tracking of queue transitions',
      ],
      techStack: [
        { layer: 'Application', tools: ['Software Development', 'Application Development'] },
        { layer: 'Data Layer', tools: ['Database'] },
      ],
      implementationDetails:
        'Modeled around reliable state transitions for issued, active, and completed queue tokens to prevent race conditions or duplicate assignments.',
      challengesAndLearnings: [
        'Ensuring queue state updates remain predictable under concurrent desk operations',
        'Designing glanceable status displays that minimize user confusion',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'A proposed software system concept to digitize token issuing and service queue status tracking.',
        whyCreated:
          'Designed to address physical waiting uncertainty and unorganized lines at service counters.',
        intendedUsers:
          'Service desk operators, campus administrative offices, clinics, and visitors.',
        primaryObjective:
          'Improve queue fairness, visibility, and waiting-time organization.',
      },
      problem: {
        existingChallenge:
          'Unstructured physical lines require visitors to wait in place without knowing queue progress.',
        userDifficulties:
          'Visitors lack visibility into turn order while staff manage crowds manually.',
        existingLimitations:
          'Paper slips and verbal callouts break down easily during busy hours.',
        whyUseful:
          'Digital tokens with clear queue states keep both visitors and staff synchronized.',
      },
      solution: {
        proposedApproach:
          'Assign sequential digital tokens stored in a database with clear operator advance/complete controls.',
        mainWorkflow: [
          'Visitor receives a sequential digital token',
          'Database records queue state (waiting, serving, completed)',
          'Operator advances queue and display updates active turn',
        ],
        implementedFeatures: [],
        plannedFeatures: [
          'Digital queue token generation',
          'Operator counter-side advancement workflow',
          'Database-backed token state tracking',
        ],
        userExperience:
          'High-contrast glanceable token display paired with simple operator queue controls.',
        expectedBenefits: [
          'Less crowding near service counters',
          'Predictable turn ordering across busy service windows',
        ],
      },
      features: [
        {
          title: 'Token State Machine',
          description: 'Track waiting, serving, and completed statuses consistently.',
          icon: 'clock',
        },
        {
          title: 'Operator Queue Desk',
          description: 'Allow desk staff to call next tokens cleanly without duplicates.',
          icon: 'shield',
        },
        {
          title: 'Persistent Queue Records',
          description: 'Store sequential token logs reliably in database tables.',
          icon: 'layers',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Tools',
          items: [
            { name: 'Software Development', iconKey: 'workbench' },
            { name: 'Application Development', iconKey: 'vscode' },
          ],
        },
        {
          category: 'Database',
          items: [{ name: 'Database', iconKey: 'mysql' }],
        },
      ],
      architecture: {
        available: false,
        summary:
          'Proposed client-operator interface synchronized through transactional database queue records.',
        placeholderNote:
          'Specific backend API and concurrency-locking diagram will be added if moved into active implementation.',
      },
      developmentProcess: [
        {
          stage: 'Problem Identification',
          status: 'Completed',
          summary: 'Observed waiting bottlenecks and uncertainty in campus/service desks.',
        },
        {
          stage: 'Requirements',
          status: 'Concept Stage',
          summary: 'Defined token states and single-active-token constraints per counter.',
        },
      ],
      challengesAndLearnings: {
        challenges: [
          'Preventing duplicate token calls if multiple desks advance concurrently.',
        ],
        solutions: [
          'Designing explicit state transitions and atomic queue assignment rules.',
        ],
        keyLearnings: [
          'Importance of clear state-machine thinking in multi-user operational software.',
        ],
      },
      relatedSlugs: ['mentor-connect-app', 'student-marketplace'],
    },
  },
  {
    id: 'air-pollution-micro-monitoring-network',
    slug: 'air-pollution-micro-monitoring-network',
    title: 'Air Pollution Micro-Monitoring Network',
    shortDescription:
      'An IoT-based project concept focused on monitoring air pollution at a localized level.',
    category: 'IoT',
    categories: ['IoT'],
    technologies: ['IoT', 'ESP8266', 'Sensors', 'ThingSpeak'],
    status: 'Concept',
    featuredOnHome: false,
    thumbnailVariant: 'pollution',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'An IoT environmental monitoring concept designed to capture localized air quality readings using microcontroller sensor nodes and cloud telemetry.',
      problemStatement:
        'City-wide environmental stations often miss hyper-local air quality variations in dense neighborhoods and urban micro-zones.',
      proposedSolution:
        'Deploy low-cost ESP8266 sensor nodes capable of sampling environmental air metrics and streaming readings to ThingSpeak for centralized inspection.',
      keyFeatures: [
        'Microcontroller-driven sensor acquisition via ESP8266',
        'Cloud telemetry ingestion and visualization via ThingSpeak',
        'Localized micro-zone monitoring architecture',
      ],
      techStack: [
        { layer: 'Hardware & Edge', tools: ['IoT', 'ESP8266', 'Sensors'] },
        { layer: 'Telemetry Cloud', tools: ['ThingSpeak'] },
      ],
      implementationDetails:
        'Designed around compact Wi-Fi-enabled ESP8266 nodes polling gas/particulate sensors at regular intervals and forwarding payloads over HTTP to ThingSpeak channels.',
      challengesAndLearnings: [
        'Accounting for sensor warm-up calibration and noisy ambient readings',
        'Balancing sampling intervals against power consumption and Wi-Fi stability',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'An IoT environmental sensing concept for monitoring localized air quality levels using ESP8266 nodes and ThingSpeak.',
        whyCreated:
          'Explored to understand embedded Wi-Fi telemetry and hyper-local environmental data collection.',
        intendedUsers:
          'Community planners, researchers, and students interested in micro-zone environmental visibility.',
        primaryObjective:
          'Capture and visualize localized air quality readings affordably via cloud telemetry.',
      },
      problem: {
        existingChallenge:
          'Macro-level city air stations are spaced far apart and miss neighborhood-level pollution pockets.',
        userDifficulties:
          'Residents in dense urban zones lack visibility into local air fluctuations.',
        existingLimitations:
          'Industrial monitoring rigs are expensive to deploy across many small zones.',
        whyUseful:
          'Compact microcontroller sensor nodes offer an accessible model for distributed micro-monitoring.',
      },
      solution: {
        proposedApproach:
          'Pair air quality sensors with Wi-Fi-capable ESP8266 modules streaming readings to ThingSpeak channels.',
        mainWorkflow: [
          'Sensors sample local air quality metrics',
          'ESP8266 microcontroller reads values and connects over Wi-Fi',
          'Telemetry payloads post to ThingSpeak for trend charting',
        ],
        implementedFeatures: [],
        plannedFeatures: [
          'Microcontroller sensor reading via ESP8266',
          'Wi-Fi HTTP telemetry upload to ThingSpeak',
          'Time-series environmental visualization channel',
        ],
        userExperience:
          'Automated background sensing feeding accessible ThingSpeak cloud charts.',
        expectedBenefits: [
          'Low-cost modular hardware footprint per monitoring point',
          'Centralized cloud view of localized environmental readings',
        ],
      },
      features: [
        {
          title: 'ESP8266 Edge Node',
          description: 'Compact Wi-Fi microcontroller handling sensor polling and transmission.',
          icon: 'cpu',
        },
        {
          title: 'Environmental Sensors',
          description: 'Localized sampling of air quality indicators at micro-zone scale.',
          icon: 'sparkles',
        },
        {
          title: 'ThingSpeak Cloud Channel',
          description: 'Time-series ingestion and graphing of incoming telemetry points.',
          icon: 'barChart',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Hardware & IoT',
          items: [
            { name: 'IoT' },
            { name: 'ESP8266' },
            { name: 'Sensors' },
          ],
        },
        {
          category: 'Cloud & Deployment',
          items: [{ name: 'ThingSpeak', iconKey: 'api' }],
        },
      ],
      architecture: {
        available: true,
        summary:
          'Physical sensor layer → ESP8266 Wi-Fi microcontroller → ThingSpeak HTTP telemetry pipeline.',
        nodes: [
          { label: 'Air Sensors', role: 'Localized particulate & gas sampling' },
          { label: 'ESP8266 Node', role: 'Reads sensor values & transmits via Wi-Fi' },
          { label: 'ThingSpeak Cloud', role: 'Stores & charts telemetry time series' },
        ],
      },
      developmentProcess: [
        {
          stage: 'Problem Identification',
          status: 'Completed',
          summary: 'Recognized coverage gaps between sparse city-wide air stations.',
        },
        {
          stage: 'Research and Planning',
          status: 'Concept Stage',
          summary: 'Selected ESP8266 + ThingSpeak for accessible Wi-Fi telemetry.',
        },
        {
          stage: 'Design',
          status: 'Concept Stage',
          summary: 'Outlined sampling interval and HTTP payload format.',
        },
      ],
      challengesAndLearnings: {
        challenges: [
          'Sensor warm-up drift and intermittent Wi-Fi dropouts in outdoor setups.',
        ],
        solutions: [
          'Designing retry-safe telemetry intervals and basic threshold checks.',
        ],
        keyLearnings: [
          'Understanding hardware-to-cloud constraints across power, connectivity, and calibration.',
        ],
      },
      relatedSlugs: ['travel-itinerary-planner', 'movie-analytics-dashboard'],
    },
  },
  {
    id: 'student-marketplace',
    slug: 'student-marketplace',
    title: 'Student Marketplace',
    shortDescription:
      'A marketplace concept designed to help students discover and exchange useful products or services.',
    category: 'Web Development',
    categories: ['Web Development'],
    technologies: ['Web Development', 'Database', 'Application Development'],
    status: 'Concept',
    featuredOnHome: false,
    thumbnailVariant: 'marketplace',
    screenshots: [],
    gallery: [],
    githubUrl: null,
    liveUrl: null,
    details: {
      overview:
        'A campus-focused marketplace concept enabling students to list, discover, rent, or exchange study materials, electronics, and useful student services.',
      problemStatement:
        'Useful textbooks, calculators, and project tools often sit unused after a semester while incoming students buy everything brand new.',
      proposedSolution:
        'Build an organized peer-to-peer catalog tailored to student communities with category browsing, clear listing details, and campus-friendly exchange flows.',
      keyFeatures: [
        'Categorized product and service discovery for student needs',
        'Structured listing metadata including condition and availability',
        'Database-backed catalog architecture',
      ],
      techStack: [
        { layer: 'Web & App', tools: ['Web Development', 'Application Development'] },
        { layer: 'Storage', tools: ['Database'] },
      ],
      implementationDetails:
        'Structured around intuitive listing creation, category filters, and clear buyer-seller handoff details suitable for college communities.',
      challengesAndLearnings: [
        'Designing clean listing cards that surface critical item details at a glance',
        'Planning trust and verification boundaries for student-only exchanges',
      ],
    },
    caseStudy: {
      overview: {
        whatItIs:
          'A peer-to-peer marketplace concept helping college students exchange textbooks, gadgets, and useful campus services.',
        whyCreated:
          'Designed to encourage reuse of study essentials and affordable discovery within student communities.',
        intendedUsers:
          'College students looking to buy, rent, sell, or share semester resources.',
        primaryObjective:
          'Create an organized, trustworthy campus catalog for student-to-student exchanges.',
      },
      problem: {
        existingChallenge:
          'Students frequently need equipment or textbooks for only one semester while peers already own unused items.',
        userDifficulties:
          'Unorganized messaging groups bury listings quickly with no category filtering.',
        existingLimitations:
          'Broad public classifieds lack campus focus and clear academic item categories.',
        whyUseful:
          'A dedicated campus catalog organizes student items into searchable categories.',
      },
      solution: {
        proposedApproach:
          'Organize listings around clean category browsing, clear item condition details, and database storage.',
        mainWorkflow: [
          'Student creates a categorized item or service listing',
          'Peers browse or filter by item category',
          'Interested students connect for campus handoff',
        ],
        implementedFeatures: [],
        plannedFeatures: [
          'Category filtering for books, gadgets, and essentials',
          'Structured listing details (condition, availability)',
          'Database-backed listing catalog',
        ],
        userExperience:
          'Familiar, scannable product cards tailored specifically for academic essentials.',
        expectedBenefits: [
          'Lower semester resource costs for students',
          'Reduced waste through peer-to-peer campus reuse',
        ],
      },
      features: [
        {
          title: 'Categorized Listings',
          description: 'Filter textbooks, electronics, and student tools cleanly.',
          icon: 'search',
        },
        {
          title: 'Clear Item Metadata',
          description: 'Highlight condition, category, and exchange type upfront.',
          icon: 'layers',
        },
        {
          title: 'Student Community Focus',
          description: 'Tailored around campus-relevant resources and workflows.',
          icon: 'users',
        },
      ],
      categorizedTechStack: [
        {
          category: 'Frontend',
          items: [{ name: 'Web Development', iconKey: 'react' }],
        },
        {
          category: 'Database',
          items: [{ name: 'Database', iconKey: 'mongodb' }],
        },
        {
          category: 'Tools',
          items: [{ name: 'Application Development', iconKey: 'vscode' }],
        },
      ],
      architecture: {
        available: false,
        summary:
          'Conceptual web storefront backed by structured catalog database records.',
        placeholderNote:
          'Authentication, listing storage schema, and hosting details remain editable until active development.',
      },
      developmentProcess: [
        {
          stage: 'Problem Identification',
          status: 'Completed',
          summary: 'Identified disorganized student resource sharing across chat groups.',
        },
        {
          stage: 'Research and Planning',
          status: 'Concept Stage',
          summary: 'Mapped student listing categories and peer-handoff safety considerations.',
        },
      ],
      challengesAndLearnings: {
        challenges: [
          'Keeping peer-to-peer listings trustworthy and uncluttered.',
        ],
        solutions: [
          'Requiring structured item category and status attributes per listing.',
        ],
        keyLearnings: [
          'Designing catalog schemas that prioritize fast filtering over noisy free-text posts.',
        ],
      },
      relatedSlugs: ['mentor-connect-app', 'smart-queue-management-system'],
    },
  },
];

export const projectsData: ProjectRecord[] = applyProjectOverrides(baseProjectsData);

export const allProjectTechnologies = Array.from(
  new Set(projectsData.flatMap((project) => project.technologies)),
);

export function findProjectBySlug(slug: string | undefined): ProjectRecord | undefined {
  if (!slug) return undefined;
  return projectsData.find(
    (p) => p.slug === slug || (p.aliases && p.aliases.includes(slug)),
  );
}
