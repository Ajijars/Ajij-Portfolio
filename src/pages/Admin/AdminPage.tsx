import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  Code2,
  Download,
  ExternalLink,
  FolderGit2,
  Link2,
  Loader2,
  LogOut,
  RefreshCw,
  Save,
  Shield,
  Sparkles,
  User,
} from 'lucide-react';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';
import { SwooshUnderline, WaveDivider } from '../../components/Animations/MotionPrimitives';
import type { PortfolioOverrides } from '../../data/overrides';
import { AdminLoginCard, AdminStatusInfo } from './AdminLoginCard';
import { AdminEditors, AdminTabId } from './AdminEditors';

const DEFAULT_STATUS: AdminStatusInfo = {
  authConfigured: false,
  githubConfigured: false,
  configured: false,
  authenticated: false,
  username: null,
  githubTarget: { owner: 'Ajijars', repo: 'Ajij-Portfolio', branch: 'main' },
  requiredEnvVars: [
    'ADMIN_USERNAME',
    'ADMIN_PASSWORD (or ADMIN_PASSWORD_HASH)',
    'ADMIN_SESSION_SECRET',
    'GITHUB_TOKEN',
  ],
};

const TABS: { id: AdminTabId; label: string; icon: React.ReactNode }[] = [
  { id: 'profile', label: 'Profile & Resume', icon: <User className="h-3.5 w-3.5" /> },
  { id: 'links', label: 'Links & Contact', icon: <Link2 className="h-3.5 w-3.5" /> },
  { id: 'education', label: 'About & Education', icon: <BookOpen className="h-3.5 w-3.5" /> },
  { id: 'projects', label: 'Projects', icon: <FolderGit2 className="h-3.5 w-3.5" /> },
  { id: 'skills', label: 'Skills & Certs', icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'json', label: 'JSON', icon: <Code2 className="h-3.5 w-3.5" /> },
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export const AdminPage: React.FC = () => {
  const [status, setStatus] = useState<AdminStatusInfo>(DEFAULT_STATUS);
  const [statusLoaded, setStatusLoaded] = useState(false);

  const [overrides, setOverrides] = useState<PortfolioOverrides>({});
  const [savedSnapshot, setSavedSnapshot] = useState<string>('{}');
  const [activeTab, setActiveTab] = useState<AdminTabId>('profile');
  const [commitMessage, setCommitMessage] = useState(
    'chore(admin): update portfolio details via /admin',
  );

  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingPdf, setIsUploadingPdf] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: 'success' | 'error';
    text: string;
    commitUrl?: string | null;
  } | null>(null);

  const loadContent = useCallback(async () => {
    setIsLoadingContent(true);
    try {
      const res = await fetch('/api/admin/content', { credentials: 'include' });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.message || 'Could not load overrides from backend.' });
        return;
      }
      const next = (data.overrides && typeof data.overrides === 'object' ? data.overrides : {}) as PortfolioOverrides;
      setOverrides(next);
      setSavedSnapshot(JSON.stringify(next));
    } catch {
      setFeedback({ type: 'error', text: 'Failed to reach /api/admin/content.' });
    } finally {
      setIsLoadingContent(false);
    }
  }, []);

  const refreshStatusAndContent = useCallback(async () => {
    try {
      const res = await fetch('/api/admin/status', { credentials: 'include' });
      if (res.ok) {
        const data = (await res.json()) as AdminStatusInfo;
        setStatus(data);
        if (data.authenticated) {
          await loadContent();
        }
      }
    } catch {
      // keep fallback status
    } finally {
      setStatusLoaded(true);
    }
  }, [loadContent]);

  useEffect(() => {
    refreshStatusAndContent();
  }, [refreshStatusAndContent]);

  const handlePublish = async () => {
    setFeedback(null);
    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ overrides, commitMessage }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.message || 'Unable to publish changes to GitHub.',
        });
        return;
      }
      const next = (data.overrides || overrides) as PortfolioOverrides;
      setOverrides(next);
      setSavedSnapshot(JSON.stringify(next));
      setFeedback({
        type: 'success',
        text: data.message || 'Committed to GitHub! Vercel rebuild starts automatically (~45s).',
        commitUrl: data.commitUrl || null,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Network error while committing updates to GitHub.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleUploadResumePdf = async (file: File) => {
    setFeedback(null);
    if (file.type && file.type !== 'application/pdf') {
      setFeedback({ type: 'error', text: 'Please select a valid PDF file.' });
      return;
    }
    setIsUploadingPdf(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/admin/upload-resume', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ base64 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.message || 'Failed to upload PDF resume.' });
        return;
      }
      setFeedback({
        type: 'success',
        text: data.message || 'Uploaded Ajij-Shaikh-Resume.pdf to GitHub!',
        commitUrl: data.commitUrl || null,
      });
    } catch {
      setFeedback({ type: 'error', text: 'Error uploading resume PDF.' });
    } finally {
      setIsUploadingPdf(false);
    }
  };

  const handleDownloadJson = () => {
    const blob = new Blob([`${JSON.stringify(overrides, null, 2)}\n`], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'overrides.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleLogout = async () => {
    await fetch('/api/admin/logout', { method: 'POST', credentials: 'include' }).catch(() => {});
    setStatus((prev) => ({ ...prev, authenticated: false, username: null }));
    setFeedback(null);
  };

  const isDirty = JSON.stringify(overrides) !== savedSnapshot;

  return (
    <div className="bg-[var(--color-bg)]">
      <section className="hero-gradient-bg relative overflow-hidden pt-12 pb-0 sm:pt-14">
        <PageAmbientBackdrop preset="contact" />
        <div className="relative z-10 mx-auto max-w-6xl px-5 sm:px-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-surface)]/85 px-3.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
            <Shield className="h-3.5 w-3.5" />
            <span>Private Portfolio CMS</span>
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
            Portfolio{' '}
            <span className="relative inline-block">
              <GradientText>Admin</GradientText>
              <SwooshUnderline />
            </span>
          </h1>
          <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            Sign in with your portfolio admin credentials to update bio, links, education, projects, skills, or resume PDF directly into{' '}
            <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]">
              {status.githubTarget.owner}/{status.githubTarget.repo} ({status.githubTarget.branch})
            </code>
            .
          </p>
        </div>
        <WaveDivider variant="organic" className="mt-6" />
      </section>

      <section className="bg-[var(--color-section-bg)] pt-6 pb-16 sm:pt-8 sm:pb-20">
        <div className="mx-auto max-w-6xl px-5 sm:px-8">
          {!statusLoaded ? (
            <div className="glass-modal mx-auto flex max-w-md items-center justify-center gap-2 rounded-3xl p-8 text-sm text-[var(--color-text-secondary)]">
              <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
              <span>Checking admin session...</span>
            </div>
          ) : !status.authenticated ? (
            <AdminLoginCard
              status={status}
              onLoginSuccess={async (user) => {
                setStatus((prev) => ({ ...prev, authenticated: true, username: user }));
                await loadContent();
              }}
            />
          ) : (
            <div className="space-y-6">
              {/* Top Authenticated Toolbar */}
              <div className="glass-frosted flex flex-wrap items-center justify-between gap-4 rounded-3xl p-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-3">
                  <span className="glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold text-[var(--color-primary)]">
                    <span className="h-2 w-2 rounded-full bg-emerald-500" />
                    <span>Signed in: {status.username}</span>
                  </span>
                  {isDirty && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                      Unsaved draft edits
                    </span>
                  )}
                  {!status.githubConfigured && (
                    <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-200">
                      GITHUB_TOKEN missing (.env / Vercel)
                    </span>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={loadContent}
                    disabled={isLoadingContent}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingContent ? 'animate-spin' : ''}`} />
                    <span>Sync from GitHub</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-red-400 hover:text-red-600"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>

              {!status.githubConfigured && (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-300/70 bg-amber-50/90 p-4 text-xs text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
                  <div>
                    <strong>One step left to publish directly from browser:</strong> Add a Fine-Grained GitHub Token (
                    <code className="font-mono font-semibold">Contents: Read and write</code> on{' '}
                    <code className="font-mono font-semibold">
                      {status.githubTarget.owner}/{status.githubTarget.repo}
                    </code>
                    ) as <code className="font-mono font-semibold">GITHUB_TOKEN</code> in Vercel Environment Variables and redeploy. Until then, you can still download{' '}
                    <code className="font-mono font-semibold">overrides.json</code> below.
                  </div>
                  <a
                    href="https://github.com/settings/personal-access-tokens/new"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-amber-900 px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-amber-800 dark:bg-amber-400 dark:text-amber-950"
                  >
                    <span>Create GitHub Token</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              )}

              {feedback && (
                <div
                  role="status"
                  className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-4 text-xs sm:text-sm ${
                    feedback.type === 'success'
                      ? 'border-emerald-300 bg-emerald-50/90 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200'
                      : 'border-red-300 bg-red-50/90 text-red-800 dark:border-red-800 dark:bg-red-950/50 dark:text-red-200'
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {feedback.type === 'success' ? (
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                    ) : (
                      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                    )}
                    <span>{feedback.text}</span>
                  </div>
                  {feedback.commitUrl && (
                    <a
                      href={feedback.commitUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-semibold underline"
                    >
                      <span>View GitHub Commit</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              )}

              {/* Editor Tabs + Form Body */}
              <div className="glass-modal rounded-3xl p-5 sm:p-7">
                <div className="mb-6 flex flex-wrap gap-2 border-b border-[var(--color-border)] pb-4">
                  {TABS.map((tab) => {
                    const active = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setActiveTab(tab.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-all ${
                          active
                            ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-xs)]'
                            : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
                        }`}
                      >
                        {tab.icon}
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>

                {isLoadingContent ? (
                  <div className="flex items-center justify-center gap-2 py-12 text-sm text-[var(--color-text-muted)]">
                    <Loader2 className="h-4 w-4 animate-spin text-[var(--color-primary)]" />
                    <span>Loading portfolio content...</span>
                  </div>
                ) : (
                  <AdminEditors
                    activeTab={activeTab}
                    overrides={overrides}
                    onChange={setOverrides}
                    onUploadResumePdf={handleUploadResumePdf}
                    isUploadingPdf={isUploadingPdf}
                  />
                )}

                {/* Commit & Publish Bar */}
                <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
                  <input
                    type="text"
                    aria-label="Git commit message"
                    value={commitMessage}
                    onChange={(e) => setCommitMessage(e.target.value)}
                    placeholder="Commit message..."
                    className="min-w-[220px] flex-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
                  />
                  <div className="flex flex-wrap items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleDownloadJson}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Download JSON</span>
                    </button>
                    <button
                      type="button"
                      onClick={handlePublish}
                      disabled={isSaving}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:-translate-y-0.5 hover:bg-[var(--color-button-hover)] disabled:opacity-60"
                    >
                      {isSaving ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span>Committing to GitHub...</span>
                        </>
                      ) : (
                        <>
                          <Save className="h-4 w-4" />
                          <span>Save &amp; Publish to GitHub</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
