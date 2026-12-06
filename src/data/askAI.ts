export interface SuggestedPrompt {
  id: string;
  question: string;
  topic: 'profile' | 'skills' | 'projects' | 'achievements' | 'education' | 'learning';
}

export interface ContextualPortfolioLink {
  label: string;
  to: string;
}

export const askAIConfig = {
  heroBadge: 'Portfolio Assistant',
  heroHeading: 'Ask AI About Me',
  heroSubtitle:
    'Have a question about my skills, projects or journey? Ask my portfolio assistant.',
  assistantName: "Ajij's AI Assistant",
  assistantSubtitle: 'Grounded in verified portfolio records & internal navigation',
  welcomeMessage: `Hi! I'm Ajij's portfolio assistant.

I can help you explore his education, technical skills, projects, achievements and professional interests.

What would you like to know?`,
  maxMessageLength: 1200,
  suggestedQuestions: [
    { id: 'sq-about', question: 'Tell me about Ajij.', topic: 'profile' },
    { id: 'sq-skills', question: 'Explore his technical skills.', topic: 'skills' },
    { id: 'sq-projects', question: 'Show his best projects.', topic: 'projects' },
    { id: 'sq-achievements', question: 'What are his achievements?', topic: 'achievements' },
    { id: 'sq-education', question: 'Tell me about his education.', topic: 'education' },
    { id: 'sq-learning', question: 'What technologies is he learning?', topic: 'learning' },
  ] as SuggestedPrompt[],
  sidebarQuickQuestions: [
    'Who is Ajij Shaikh?',
    'What technologies does Ajij know?',
    'Tell me about his projects.',
    'Is he interested in Data Analytics?',
    'What are his achievements?',
    'What is his educational background?',
    'How can I contact him?',
    'Is he interested in internships?',
  ],
};

/**
 * Infers relevant internal portfolio links from conversation text so users
 * can jump straight to verified portfolio pages cleanly.
 */
export function inferContextualLinks(text: string): ContextualPortfolioLink[] {
  const lower = text.toLowerCase();
  const links: ContextualPortfolioLink[] = [];

  const add = (label: string, to: string) => {
    if (!links.some((l) => l.to === to)) links.push({ label, to });
  };

  if (/project|travel|mentor|movie|queue|pollution|marketplace|built/.test(lower)) {
    add('Explore Projects', '/projects');
  }
  if (/skill|python|react|sql|power bi|java|node|aws|azure|pyspark|langchain|tech/.test(lower)) {
    add('Technical Skills', '/skills');
  }
  if (/achieve|certif|finalist|sprint|hackathon|award/.test(lower)) {
    add('Achievements & Certifications', '/skills/achievements');
  }
  if (/educat|college|sanjivani|b\.tech|degree|academic/.test(lower)) {
    add('Education', '/education');
  }
  if (/experienc|intern|jio|bharat|aicte|job|work/.test(lower)) {
    add('Experience', '/experience');
  }
  if (/journey|milestone|path|story/.test(lower)) {
    add('Professional Journey', '/journey');
  }
  if (/contact|email|reach|connect|collaborat|hire/.test(lower)) {
    add('Contact Me', '/contact');
  }

  return links.slice(0, 3);
}
