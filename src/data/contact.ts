import { profile } from './profile';
import { portfolioOverrides } from './overrides';

export type InquiryType =
  | 'General Inquiry'
  | 'Internship Opportunity'
  | 'Collaboration'
  | 'Project Discussion'
  | 'Other';

export const inquiryTypes: InquiryType[] = [
  'General Inquiry',
  'Internship Opportunity',
  'Collaboration',
  'Project Discussion',
  'Other',
];

export const contactConfig = {
  heroBadge: 'Contact',
  heroHeading: "Let's Connect",
  heroSubtitle:
    "Have an idea, opportunity or project in mind? I'd be happy to hear from you.",
  name: profile.name,
  educationSummary: `B.Tech Computer Engineering student • ${profile.college}`,
  location: profile.location,
  interests: [
    'Data Analytics',
    'Software Development',
    'Artificial Intelligence',
    'Machine Learning',
    'Full-Stack Development',
    'Cloud Computing',
  ],
  openTopics: [
    'General inquiries',
    'Internship opportunities',
    'Collaboration proposals',
    'Project & technical discussions',
  ],
  endpoint: '/api/contact',
  statusEndpoint: '/api/contact/status',
  get email() {
    return profile.social.email;
  },
  get linkedin() {
    return profile.social.linkedin;
  },
  get github() {
    return profile.social.github;
  },
  get youtube() {
    return profile.social.youtube;
  },
  get hackerrank() {
    return profile.social.hackerrank;
  },
  get unstop() {
    return profile.social.unstop;
  },
  closing: {
    heading: portfolioOverrides.contactClosing?.heading || 'Have Something in Mind?',
    description:
      portfolioOverrides.contactClosing?.description ||
      "Let's discuss ideas, explore opportunities and build something meaningful.",
  },
};
