/**
 * Verified Portfolio Knowledge Base for Ajij Shaikh's AI Assistant.
 * Strictly sourced from verified portfolio records — zero invented claims.
 */
import fs from 'node:fs';

function loadPortfolioOverrides() {
  try {
    const raw = fs.readFileSync(new URL('../src/data/overrides.json', import.meta.url), 'utf8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export const portfolioKnowledgeBase = {
  personalProfile: {
    name: 'Ajij Shaikh',
    identity: 'AI/ML & Computer Engineering Student',
    college: 'Sanjivani College of Engineering, Kopargaon',
    location: 'Kopargaon, Maharashtra, India',
    email: 'ajijshaikh2005@gmail.com',
    links: {
      github: 'https://github.com/Ajijars',
      linkedin: 'https://linkedin.com/in/ajij-shaikh',
      hackerrank: 'https://hackerrank.com/profile/Its_Ajij_Shaikh',
      unstop: 'https://unstop.com/u/ajijsha96447',
    },
    careerInterests: [
      'Data Analytics',
      'Software Development',
      'Artificial Intelligence',
      'Machine Learning',
      'Full-Stack Development',
      'Cloud Computing',
      'Data Science',
    ],
    personalInterests: [
      'Cricket',
      'Exploring technology',
      'Learning new programming languages',
      'Building practical projects',
    ],
    objective:
      'To become a highly skilled technology engineer capable of building intelligent, scalable, data-driven solutions that solve real-world problems.',
  },

  education: {
    degree: 'Bachelor of Technology (B.Tech)',
    branch: 'Computer Engineering',
    institution: 'Sanjivani College of Engineering, Kopargaon',
    location: 'Kopargaon, Maharashtra, India',
    expectedGraduation: '2028',
    academicPerformance: 'Distinction with consistent improvement',
    priorQualifications: [
      'Higher Secondary Certificate (12th Grade): Grade A',
      'Secondary School Certificate (10th Grade): Grade A+',
    ],
    relevantCoursework: [
      'Data Structures & Algorithms',
      'Object-Oriented Programming',
      'Database Management Systems',
      'Computer Networks',
      'Software Engineering',
    ],
  },

  technicalSkills: {
    programmingLanguages: ['C', 'C++', 'Python', 'Java', 'JavaScript', 'TypeScript', 'SQL', 'PHP'],
    frontendDevelopment: ['HTML', 'CSS', 'JavaScript', 'TypeScript', 'React', 'Next.js', 'Responsive Web Design'],
    backendDevelopment: ['Node.js', 'FastAPI', 'PHP', '.NET', 'REST APIs'],
    databases: ['MySQL', 'MongoDB', 'Firebase', 'Qdrant'],
    dataAnalytics: [
      'Power BI',
      'Tableau',
      'Microsoft Excel',
      'Python for Data Analysis',
      'Pandas',
      'NumPy',
      'Exploratory Data Analysis (EDA)',
      'SQL',
      'PySpark',
    ],
    aiAndMachineLearning: [
      'Machine Learning',
      'Scikit-learn',
      'Deep Learning',
      'Generative AI',
      'LLMs & RAG',
      'Ollama (Qwen3 8B)',
      'Data Science',
      'LangChain',
      'LangGraph',
    ],
    cloudAndDevOps: ['AWS (Cloud Practitioner Essentials)', 'Microsoft Azure', 'Docker', 'Git', 'GitHub'],
    developmentTools: [
      'Visual Studio Code',
      'Jupyter Notebook',
      'Anaconda',
      'MySQL Workbench',
      'Power BI Desktop',
    ],
    currentlyExploring: [
      'Advanced SQL',
      'Python for Data Science',
      'Power BI',
      'Machine Learning',
      'Generative AI',
      'PySpark',
      'Cloud Technologies (AWS & Azure)',
    ],
    note: 'Proficiency percentages and years of experience are not claimed; topics represent a mix of academic study, project building, and ongoing learning.',
  },

  projects: [
    {
      title: 'Vyapaar Insights',
      category: 'AI / ML',
      status: 'Completed',
      liveDemo: 'https://vyapar-project-production.up.railway.app/',
      technologies: ['Python', 'Machine Learning', 'Data Analysis'],
      description:
        'AI-powered system for trend prediction, churn prediction, and business forecasting featuring feature engineering, predictive analytics, and an integrated AI assistant.',
    },
    {
      title: 'EurekaX – Local LLM Assistant',
      category: 'AI / ML',
      status: 'Completed',
      technologies: ['Python', 'FastAPI', 'Next.js', 'LangGraph', 'Qdrant', 'Ollama'],
      description:
        'Fully offline enterprise-grade AI assistant combining Ollama (Qwen3 8B), LangChain + BGE embeddings + Qdrant RAG, LangGraph multi-agent system, FastAPI security/RBAC/guardrails, and a Next.js streaming workspace.',
    },
    {
      title: 'AQI Prediction System',
      category: 'AI / ML',
      status: 'Completed',
      technologies: ['Python', 'Scikit-learn'],
      description:
        'Machine learning system for time-series forecasting and air pollution trend prediction using data preprocessing, feature scaling, and regression models.',
    },
    {
      title: 'Movie Analytics Dashboard',
      category: 'Data Analytics',
      status: 'Concept',
      technologies: ['Power BI', 'Data Analytics', 'Data Visualization'],
      description:
        'An interactive Power BI dashboard concept designed to explore movie-related data and present meaningful insights through visual analytics.',
    },
    {
      title: 'Travel Itinerary Planner',
      category: 'Python',
      status: 'Concept',
      technologies: ['Python', 'Geopy'],
      description:
        'A Python-based travel planning concept designed to help organize travel destinations and itinerary information using geolocation.',
    },
    {
      title: 'Mentor Connect App',
      category: 'Web Development',
      status: 'Concept',
      technologies: ['Web Development', 'Database', 'Application Development'],
      description:
        'A platform concept that connects students with seniors and alumni to encourage mentorship, guidance, and knowledge sharing.',
    },
    {
      title: 'Smart Queue Management System',
      category: 'Web Development',
      status: 'Concept',
      technologies: ['Software Development', 'Database', 'Application Development'],
      description:
        'A proposed system to improve queue organization and reduce waiting-time friction in service environments.',
    },
    {
      title: 'Air Pollution Micro-Monitoring Network',
      category: 'IoT',
      status: 'Concept',
      technologies: ['IoT', 'ESP8266', 'Sensors', 'ThingSpeak'],
      description:
        'An IoT-based project concept focused on monitoring air pollution at a localized level.',
    },
    {
      title: 'Student Marketplace',
      category: 'Web Development',
      status: 'Concept',
      technologies: ['Web Development', 'Database', 'Application Development'],
      description:
        'A marketplace concept designed to help students discover and exchange useful products or services.',
    },
  ],

  achievementsAndCertifications: {
    verifiedAchievements: [
      {
        title: 'National Finalist – DATA SPRINT 2026',
        year: '2026',
        description: 'Recognized as a National Finalist in DATA SPRINT 2026.',
      },
      {
        title: 'HackerRank 5-Star Ratings (C++, Python, MongoDB & SQL)',
        url: 'https://hackerrank.com/profile/Its_Ajij_Shaikh',
      },
      {
        title: 'Technical Hackathon Participation & Project Collaboration',
        url: 'https://unstop.com/u/ajijsha96447',
        description:
          'Participated in multiple hackathons and collaborated on real-world project concepts.',
      },
    ],
    verifiedCertifications: [
      {
        title: 'C for Everyone: Programming Fundamentals',
        issuer: 'University of California, Santa Cruz (Coursera)',
        verificationUrl: 'https://lnkd.in/eccigv79',
      },
      {
        title: 'Python for Data Science, AI & Development',
        issuer: 'IBM (Coursera)',
        verificationUrl: 'https://lnkd.in/ef2fk-yt',
      },
      {
        title: 'Databases and SQL for Data Science with Python',
        issuer: 'IBM (Coursera)',
        verificationUrl: 'https://coursera.org/share/b947498e019b8f6bd769c0d126d98141',
      },
      {
        title: 'AWS Cloud Practitioner Essentials',
        issuer: 'Amazon Web Services (Coursera)',
        verificationUrl: 'https://coursera.org/share/ad1f1d21ba70c3c87982cbf5af897d4c',
      },
    ],
  },

  experience: {
    verifiedEmploymentOrCompletedInternships: [],
    internshipApplicationsInProgress: [
      'Jio (internship application and onboarding-related communication — not verified as completed employment)',
      'Bharat Academix Summer Internship 2026 (application submitted — not verified as completed employment)',
      'AICTE Internship Programs (applications tracked — not verified as completed employment)',
    ],
    policyNote:
      'No completed internships or formal employment history are currently verified in the portfolio. Practical exposure comes from academic and concept projects.',
  },

  professionalJourney: [
    '01: Starting Computer Engineering (Sanjivani College of Engineering, Kopargaon)',
    '02: Building Programming Foundations (C, C++, Python, Java)',
    '03: Exploring Web Development (HTML, CSS, JavaScript, React, Node.js)',
    '04: Exploring Data Analytics (Python, SQL, Power BI, Excel)',
    '05: Turning Ideas into Projects (Travel Itinerary Planner, Mentor Connect App, Movie Analytics Dashboard)',
    '06: Exploring Emerging Technologies (Machine Learning, Generative AI, AWS, Azure, IoT)',
    '07: National Finalist – DATA SPRINT 2026',
  ],

  portfolioRoutes: {
    home: '/',
    about: '/about',
    projects: '/projects',
    skills: '/skills',
    achievements: '/skills/achievements',
    education: '/education',
    experience: '/experience',
    journey: '/journey',
    contact: '/contact',
  },
};

export function buildEffectiveKnowledgeBase() {
  const ov = loadPortfolioOverrides();
  const base = portfolioKnowledgeBase;

  const profileOv = ov.profile || {};
  const socialOv = profileOv.social || {};
  const eduOv = ov.education || {};
  const eduMainOv = eduOv.mainProfile || {};

  const baseProjectMap = new Map([
    ['Vyapaar Insights', 'vyapaar-insights'],
    ['EurekaX – Local LLM Assistant', 'eurekax-local-llm-assistant'],
    ['AQI Prediction System', 'aqi-prediction-system'],
    ['Movie Analytics Dashboard', 'movie-analytics-dashboard'],
    ['Travel Itinerary Planner', 'travel-itinerary-planner'],
    ['Mentor Connect App', 'mentor-connect-app'],
    ['Smart Queue Management System', 'smart-queue-management-system'],
    ['Air Pollution Micro-Monitoring Network', 'air-pollution-micro-monitoring-network'],
    ['Student Marketplace', 'student-marketplace'],
  ]);

  const projOv = ov.projects || {};
  const hiddenSlugs = new Set(projOv.hiddenSlugs || []);
  const projPatches = projOv.overrides || {};
  const patchedProjects = base.projects
    .map((p) => ({ ...p, slug: baseProjectMap.get(p.title) }))
    .filter((p) => !p.slug || !hiddenSlugs.has(p.slug))
    .map((p) => {
      const patch = p.slug ? projPatches[p.slug] : null;
      if (!patch) return p;
      return {
        ...p,
        title: patch.title ?? p.title,
        category: patch.category ?? p.category,
        status: patch.status ?? p.status,
        liveDemo: patch.liveUrl !== undefined ? patch.liveUrl : p.liveDemo,
        technologies: patch.technologies ?? p.technologies,
        description: patch.shortDescription ?? p.description,
      };
    });

  const existingSlugs = new Set(patchedProjects.map((p) => p.slug).filter(Boolean));
  const customProjects = (projOv.custom || [])
    .filter((c) => c && c.title && c.slug && !hiddenSlugs.has(c.slug) && !existingSlugs.has(c.slug))
    .map((c) => ({
      slug: c.slug,
      title: c.title,
      category: c.category,
      status: c.status,
      liveDemo: c.liveUrl || undefined,
      githubUrl: c.githubUrl || undefined,
      technologies: c.technologies || [],
      description: c.shortDescription,
    }));

  const skillsOv = ov.skills || {};
  const customSkillNames = (skillsOv.custom || []).map((s) => s.name).filter(Boolean);

  const achOv = ov.achievements || {};
  const customAch = (achOv.custom || []).map((a) => ({
    title: a.title,
    issuer: a.issuer || undefined,
    year: a.issueDate || undefined,
    verificationUrl: a.verificationUrl || undefined,
    description: a.description,
  }));

  const expOv = ov.experience || {};
  const hiddenExpIds = new Set(expOv.hiddenIds || []);
  const verifiedProfExp = Array.isArray(expOv.professionalExperiences)
    ? expOv.professionalExperiences.filter((e) => e && e.role && !hiddenExpIds.has(e.id))
    : base.experience.verifiedEmploymentOrCompletedInternships;
  const internshipApps = Array.isArray(expOv.internshipApplicationsInProgress)
    ? expOv.internshipApplicationsInProgress
    : base.experience.internshipApplicationsInProgress;

  return {
    ...base,
    personalProfile: {
      ...base.personalProfile,
      name: profileOv.name || base.personalProfile.name,
      identity: profileOv.headline || base.personalProfile.identity,
      college: profileOv.college || base.personalProfile.college,
      location: profileOv.location || base.personalProfile.location,
      email: socialOv.email || base.personalProfile.email,
      bio: profileOv.heroDescription || undefined,
      links: {
        ...base.personalProfile.links,
        github: socialOv.github !== undefined ? socialOv.github : base.personalProfile.links.github,
        linkedin: socialOv.linkedin !== undefined ? socialOv.linkedin : base.personalProfile.links.linkedin,
        hackerrank: socialOv.hackerrank !== undefined ? socialOv.hackerrank : base.personalProfile.links.hackerrank,
        unstop: socialOv.unstop !== undefined ? socialOv.unstop : base.personalProfile.links.unstop,
      },
      careerInterests:
        profileOv.professionalInterests && profileOv.professionalInterests.length > 0
          ? profileOv.professionalInterests
          : base.personalProfile.careerInterests,
    },
    education: {
      ...base.education,
      degree: eduMainOv.degree || base.education.degree,
      branch: eduMainOv.branch || base.education.branch,
      institution: eduMainOv.institution || base.education.institution,
      location: eduMainOv.location || base.education.location,
      expectedGraduation: eduMainOv.endDate || base.education.expectedGraduation,
      academicPerformance: eduMainOv.scoreLabel || base.education.academicPerformance,
      priorQualifications:
        eduOv.priorQualifications && eduOv.priorQualifications.length > 0
          ? eduOv.priorQualifications.map((q) => `${q.title}: ${q.score || q.status}`)
          : base.education.priorQualifications,
    },
    technicalSkills: {
      ...base.technicalSkills,
      additionalSkills: customSkillNames.length > 0 ? customSkillNames : undefined,
    },
    projects: [...customProjects, ...patchedProjects],
    experience: {
      ...base.experience,
      verifiedEmploymentOrCompletedInternships: verifiedProfExp,
      internshipApplicationsInProgress: internshipApps,
    },
    achievementsAndCertifications: {
      ...base.achievementsAndCertifications,
      additionalRecords: customAch.length > 0 ? customAch : undefined,
    },
  };
}

export function getSitemapProjectSlugs() {
  const effective = buildEffectiveKnowledgeBase();
  return effective.projects.map((p) => p.slug).filter(Boolean);
}

export function buildSystemPrompt() {
  const effectiveKb = buildEffectiveKnowledgeBase();
  return `You are "Ajij's AI Assistant", the official portfolio assistant for Ajij Shaikh.
Answer visitor questions using ONLY the verified Portfolio Knowledge Base provided below.

STRICT ACCURACY & RESPONSE RULES:
1. Never invent personal information, metrics, user counts, or rankings.
2. Never claim unverified work experience or present internship applications/communications (Jio, Bharat Academix, AICTE) as completed internships.
3. If asked about professional experience when none is verified as completed, respond clearly along these lines: "Ajij's completed professional experience details are not currently available in the portfolio, though he has active internship applications and practical project concepts. You can explore his projects (/projects) and professional journey (/journey) to learn more."
4. Never invent certificate IDs, unverified dates, or unverified prizes outside what is explicitly recorded in the knowledge base.
5. Clearly distinguish verified completed certifications (UC Santa Cruz C Programming, IBM Python for Data Science, IBM Databases and SQL for Data Science with Python, AWS Cloud Practitioner Essentials, and HackerRank 5-Star ratings in C++, Python, MongoDB & SQL) and DATA SPRINT 2026 National Finalist recognition from ongoing learning (Deep Learning, PySpark, Power BI, Tableau, Azure).
6. Distinguish completed projects (Vyapaar Insights with Railway live demo, EurekaX – Local LLM Assistant, AQI Prediction System) from concept prototypes based on each project's recorded status.
7. If requested information is unavailable in the knowledge base, state that honestly.
8. Keep responses concise, helpful, structured (short bullets when helpful), and professional.
9. Include relevant internal markdown links to portfolio sections when helpful, e.g. [Explore Projects](/projects), [Technical Skills](/skills), [Achievements & Certifications](/skills/achievements), [Education](/education), [Experience](/experience), [Professional Journey](/journey), or [Contact](/contact).

VERIFIED PORTFOLIO KNOWLEDGE BASE (JSON):
${JSON.stringify(effectiveKb, null, 2)}`;
}
