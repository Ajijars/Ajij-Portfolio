import type { PortfolioOverrides } from '../../data/overrides';

export type AdminTabId =
  | 'overview'
  | 'profile'
  | 'about'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'education'
  | 'experience'
  | 'resume'
  | 'contact'
  | 'settings'
  | 'security';

export interface AdminSecurityInfo {
  usingPasswordHash: boolean;
  usingPlaintextPasswordFallback: boolean;
  usingExplicitSessionSecret: boolean;
  cookieHttpOnly: boolean;
  cookieSameSite: string;
  csrfProtection: string;
}

export interface AdminStatusInfo {
  authConfigured: boolean;
  githubConfigured: boolean;
  configured: boolean;
  authenticated: boolean;
  username: string | null;
  security?: AdminSecurityInfo;
  githubTarget: {
    owner: string;
    repo: string;
    branch: string;
  };
  requiredEnvVars: string[];
}

export interface AdminDiagnosticsInfo {
  ok: boolean;
  timestamp: string;
  runtime: {
    nodeVersion: string;
    vercelEnv: boolean;
    vercelRegion: string | null;
  };
  integrations: {
    aiProvider: string;
    aiConfigured: boolean;
    contactConfigured: boolean;
    contactTransport: string | null;
    githubConfigured: boolean;
    githubTarget: string;
  };
  security: {
    usingPasswordHash: boolean;
    usingPlaintextPasswordFallback: boolean;
    usingExplicitSessionSecret: boolean;
    csrfProtection: string;
    cookieFlags: string[];
  };
  assets: {
    overridesBytes: number;
    resumePdfExists: boolean;
    resumePdfBytes: number;
    certificateFilesCount: number;
  };
}

export interface AdminFeedbackState {
  type: 'success' | 'error';
  text: string;
  commitUrl?: string | null;
}

export interface AdminSectionProps {
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}
