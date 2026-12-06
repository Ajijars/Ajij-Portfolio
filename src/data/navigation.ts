export interface NavChild {
  label: string;
  description: string;
  to: string;
  icon: 'code' | 'award';
}

export interface NavItem {
  label: string;
  to: string;
  isSparkle?: boolean;
  children?: NavChild[];
}

export const navigationItems: NavItem[] = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  {
    label: 'Skills',
    to: '/skills',
    children: [
      {
        label: 'Technical Skills',
        description: 'Programming, Web, Data Analytics, AI/ML & Cloud tools',
        to: '/skills',
        icon: 'code',
      },
      {
        label: 'Achievements & Certifications',
        description: 'Competitions, hackathons & verified credentials',
        to: '/skills/achievements',
        icon: 'award',
      },
    ],
  },
  { label: 'Education', to: '/education' },
  { label: 'Experience', to: '/experience' },
  { label: 'Ask AI', to: '/ask-ai', isSparkle: true },
  { label: 'Contact', to: '/contact' },
];
