import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertCircle,
  Award,
  BookOpen,
  Briefcase,
  CheckCircle2,
  Download,
  ExternalLink,
  Eye,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Link2,
  Loader2,
  LogOut,
  RefreshCw,
  RotateCcw,
  Save,
  Settings,
  Shield,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';
import { SwooshUnderline, WaveDivider } from '../../components/Animations/MotionPrimitives';
import type { AvatarPosition } from '../../data/profile';
import { sanitizeHref, type PortfolioOverrides } from '../../data/overrides';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import { AdminLoginCard } from './AdminLoginCard';
import { ConfirmActionButton, fileToBase64, isValidOptionalUrl } from './AdminPrimitives';
import {
  AdminAboutTab,
  AdminContactTab,
  AdminOverviewTab,
  AdminProfileTab,
} from './AdminSectionsA';
import { AdminAchievementsTab, AdminProjectsTab, AdminSkillsTab } from './AdminSectionsB';
import {
  AdminEducationTab,
  AdminExperienceTab,
  AdminResumeTab,
  AdminSecurityTab,
  AdminSettingsTab,
} from './AdminSectionsC';
import type {
  AdminDiagnosticsInfo,
  AdminFeedbackState,
  AdminStatusInfo,
  AdminTabId,
} from './types';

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
  { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-3.5 w-3.5" /> },
  { id: 'profile', label: 'Profile & Photo', icon: <User className="h-3.5 w-3.5" /> },
  { id: 'about', label: 'About', icon: <BookOpen className="h-3.5 w-3.5" /> },
  { id: 'projects', label: 'Projects', icon: <FolderGit2 className="h-3.5 w-3.5" /> },
  { id: 'skills', label: 'Skills', icon: <Sparkles className="h-3.5 w-3.5" /> },
  { id: 'achievements', label: 'Achievements', icon: <Award className="h-3.5 w-3.5" /> },
  { id: 'education', label: 'Education', icon: <BookOpen className="h-3.5 w-3.5" /> },
  { id: 'experience', label: 'Experience', icon: <Briefcase className="h-3.5 w-3.5" /> },
  { id: 'resume', label: 'Resume', icon: <FileText className="h-3.5 w-3.5" /> },
  { id: 'contact', label: 'Contact & Links', icon: <Link2 className="h-3.5 w-3.5" /> },
  { id: 'settings', label: 'Site Settings', icon: <Settings className="h-3.5 w-3.5" /> },
  { id: 'security', label: 'Security & Health', icon: <Activity className="h-3.5 w-3.5" /> },
];

const ADMIN_MUTATION_HEADERS = {
  'Content-Type': 'application/json',
  'X-Admin-Action': '1',
};

function validateDraftOverrides(ov: PortfolioOverrides): string | null {
  if (ov.profile?.name !== undefined && !ov.profile.name.trim()) {
    return 'Profile Full Name cannot be blank.';
  }
  const urlChecks: [string, string | null | undefined][] = [
    ['Profile avatar URL', ov.profile?.avatarUrl],
    ['Profile resume URL', ov.profile?.resumeUrl],
    ['GitHub social URL', ov.profile?.social?.github],
    ['LinkedIn social URL', ov.profile?.social?.linkedin],
    ['YouTube social URL', ov.profile?.social?.youtube],
    ['HackerRank social URL', ov.profile?.social?.hackerrank],
    ['Unstop social URL', ov.profile?.social?.unstop],
  ];
  for (const [label, url] of urlChecks) {
    if (!isValidOptionalUrl(url)) {
      return `${label} must be empty, a relative "/" path, or start with https:// / http://.`;
    }
  }
  for (const proj of ov.projects?.custom || []) {
    if (!proj.title.trim() || !proj.slug.trim()) {
      return 'Every custom project must have a non-empty Title and Slug.';
    }
    if (!isValidOptionalUrl(proj.githubUrl) || !isValidOptionalUrl(proj.liveUrl)) {
      return `Invalid URL in custom project "${proj.title}".`;
    }
  }
  for (const [slug, patch] of Object.entries(ov.projects?.overrides || {})) {
    if (!isValidOptionalUrl(patch.githubUrl) || !isValidOptionalUrl(patch.liveUrl)) {
      return `Invalid URL in project override "${slug}".`;
    }
  }
  for (const ach of ov.achievements?.custom || []) {
    if (!isValidOptionalUrl(ach.verificationUrl) || !isValidOptionalUrl(ach.certificateFilePath)) {
      return `Invalid URL in custom achievement "${ach.title}".`;
    }
  }
  for (const [id, patch] of Object.entries(ov.achievements?.overrides || {})) {
    if (!isValidOptionalUrl(patch.verificationUrl) || !isValidOptionalUrl(patch.certificateFilePath)) {
      return `Invalid URL in achievement override "${id}".`;
    }
  }
  for (const exp of ov.experience?.professionalExperiences || []) {
    for (const link of exp.supportingLinks || []) {
      if (!isValidOptionalUrl(link.url)) {
        return `Invalid supporting link URL in experience "${exp.role}".`;
      }
    }
  }
  for (const rec of ov.experience?.internshipRecords || []) {
    if (!isValidOptionalUrl(rec.documentationUrl)) {
      return `Invalid documentation URL in internship record "${rec.company}".`;
    }
  }
  return null;
}

export const AdminPage: React.FC = () => {
  const [status, setStatus] = useState<AdminStatusInfo>(DEFAULT_STATUS);
  const [diagnostics, setDiagnostics] = useState<AdminDiagnosticsInfo | null>(null);
  const [statusLoaded, setStatusLoaded] = useState(false);

  const [overrides, setOverrides] = useState<PortfolioOverrides>({});
  const [savedSnapshot, setSavedSnapshot] = useState<string>('{}');
  const [activeTab, setActiveTab] = useState<AdminTabId>('overview');
  const [commitMessage, setCommitMessage] = useState(
    'chore(admin): update portfolio details via /admin',
  );

  const [isLoadingContent, setIsLoadingContent] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAsset, setIsUploadingAsset] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [feedback, setFeedback] = useState<AdminFeedbackState | null>(null);

  const previewModalRef = useRef<HTMLDivElement | null>(null);
  useDialogA11y(isPreviewOpen, previewModalRef, () => setIsPreviewOpen(false));

  const loadContentAndDiagnostics = useCallback(async () => {
    setIsLoadingContent(true);
    try {
      const [contentRes, diagRes] = await Promise.all([
        fetch('/api/admin/content', { credentials: 'include' }),
        fetch('/api/admin/diagnostics', { credentials: 'include' }).catch(() => null),
      ]);
      const data = await contentRes.json().catch(() => ({}));
      if (!contentRes.ok) {
        setFeedback({
          type: 'error',
          text: data.message || 'Could not load overrides from backend.',
        });
        return;
      }
      const next = (
        data.overrides && typeof data.overrides === 'object' ? data.overrides : {}
      ) as PortfolioOverrides;
      setOverrides(next);
      setSavedSnapshot(JSON.stringify(next));

      if (diagRes && diagRes.ok) {
        const diagJson = (await diagRes.json().catch(() => null)) as AdminDiagnosticsInfo | null;
        if (diagJson) setDiagnostics(diagJson);
      }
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
          await loadContentAndDiagnostics();
        }
      }
    } catch {
      // keep fallback status
    } finally {
      setStatusLoaded(true);
    }
  }, [loadContentAndDiagnostics]);

  useEffect(() => {
    refreshStatusAndContent();
  }, [refreshStatusAndContent]);

  const publishOverridesPayload = async (
    payload: PortfolioOverrides,
    customCommitMsg?: string,
  ): Promise<boolean> => {
    const validationErr = validateDraftOverrides(payload);
    if (validationErr) {
      setFeedback({ type: 'error', text: validationErr });
      return false;
    }

    setIsSaving(true);
    try {
      const res = await fetch('/api/admin/content', {
        method: 'PUT',
        headers: ADMIN_MUTATION_HEADERS,
        credentials: 'include',
        body: JSON.stringify({
          overrides: payload,
          commitMessage: customCommitMsg || commitMessage,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({
          type: 'error',
          text: data.message || 'Unable to publish changes to GitHub.',
        });
        return false;
      }
      const next = (data.overrides || payload) as PortfolioOverrides;
      setOverrides(next);
      setSavedSnapshot(JSON.stringify(next));
      setFeedback({
        type: 'success',
        text: data.message || 'Committed to GitHub! Vercel rebuild starts automatically (~35s).',
        commitUrl: data.commitUrl || null,
      });
      return true;
    } catch {
      setFeedback({ type: 'error', text: 'Network error while committing updates to GitHub.' });
      return false;
    } finally {
      setIsSaving(false);
    }
  };

  const handlePublish = async () => {
    setFeedback(null);
    await publishOverridesPayload(overrides);
  };

  const handleDiscardDraft = () => {
    try {
      const restored = JSON.parse(savedSnapshot) as PortfolioOverrides;
      setOverrides(restored);
      setFeedback({
        type: 'success',
        text: 'Discarded unsaved local edits and restored last synced state.',
      });
    } catch {
      setOverrides({});
    }
  };

  const handleUploadPhoto = async (base64Jpeg: string, position: AvatarPosition) => {
    setFeedback(null);
    setIsUploadingAsset(true);
    try {
      const res = await fetch('/api/admin/upload-photo', {
        method: 'POST',
        headers: ADMIN_MUTATION_HEADERS,
        credentials: 'include',
        body: JSON.stringify({ base64: base64Jpeg }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.message || 'Failed to upload profile photo.' });
        return;
      }
      const nextOverrides: PortfolioOverrides = {
        ...overrides,
        profile: {
          ...overrides.profile,
          avatarUrl: data.avatarUrl,
          avatarPosition: position,
        },
      };
      setOverrides(nextOverrides);
      if (status.githubConfigured) {
        await publishOverridesPayload(
          nextOverrides,
          'chore(admin): activate uploaded profile portrait',
        );
      } else {
        setFeedback({
          type: 'success',
          text: data.message || 'Photo committed! Save overrides to activate.',
          commitUrl: data.commitUrl || null,
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Network error while uploading cropped photo.' });
    } finally {
      setIsUploadingAsset(false);
    }
  };

  const handleRemovePhoto = async () => {
    setFeedback(null);
    setIsUploadingAsset(true);
    try {
      if (status.githubConfigured) {
        const res = await fetch('/api/admin/photo', {
          method: 'DELETE',
          headers: { 'X-Admin-Action': '1' },
          credentials: 'include',
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          setFeedback({ type: 'error', text: data.message || 'Failed to remove photo asset.' });
          return;
        }
      }
      const nextOverrides: PortfolioOverrides = {
        ...overrides,
        profile: {
          ...overrides.profile,
          avatarUrl: null,
        },
      };
      setOverrides(nextOverrides);
      if (status.githubConfigured) {
        await publishOverridesPayload(nextOverrides, 'chore(admin): restore abstract portrait frame');
      } else {
        setFeedback({
          type: 'success',
          text: 'Cleared avatar URL in draft. Abstract portrait canvas will render.',
        });
      }
    } catch {
      setFeedback({ type: 'error', text: 'Error removing profile portrait.' });
    } finally {
      setIsUploadingAsset(false);
    }
  };

  const handleUploadResumePdf = async (file: File) => {
    setFeedback(null);
    if (file.type && file.type !== 'application/pdf') {
      setFeedback({ type: 'error', text: 'Please select a valid PDF file.' });
      return;
    }
    if (file.size < 100 || file.size > 2.5 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Resume PDF size must be between 100 bytes and 2.5 MB.' });
      return;
    }
    setIsUploadingAsset(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/admin/upload-resume', {
        method: 'POST',
        headers: ADMIN_MUTATION_HEADERS,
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
      setIsUploadingAsset(false);
    }
  };

  const handleUploadCertificate = async (
    file: File,
  ): Promise<{ filePath: string; fileType: 'image' | 'pdf' } | null> => {
    setFeedback(null);
    const allowedCertTypes = new Set(['application/pdf', 'image/jpeg', 'image/png', 'image/webp']);
    if (file.type && !allowedCertTypes.has(file.type)) {
      setFeedback({
        type: 'error',
        text: 'Unsupported certificate type. Upload a PDF, JPEG, PNG, or WebP file.',
      });
      return null;
    }
    if (file.size < 100 || file.size > 2 * 1024 * 1024) {
      setFeedback({ type: 'error', text: 'Certificate size must be between 100 bytes and 2 MB.' });
      return null;
    }
    setIsUploadingAsset(true);
    try {
      const base64 = await fileToBase64(file);
      const res = await fetch('/api/admin/upload-certificate', {
        method: 'POST',
        headers: ADMIN_MUTATION_HEADERS,
        credentials: 'include',
        body: JSON.stringify({ fileName: file.name, base64 }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setFeedback({ type: 'error', text: data.message || 'Failed to upload certificate.' });
        return null;
      }
      setFeedback({
        type: 'success',
        text: data.message || `Uploaded ${data.filePath}! Click Save & Publish to persist links.`,
        commitUrl: data.commitUrl || null,
      });
      return { filePath: data.filePath, fileType: data.fileType };
    } catch {
      setFeedback({ type: 'error', text: 'Error uploading certificate file.' });
      return null;
    } finally {
      setIsUploadingAsset(false);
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
    await fetch('/api/admin/logout', {
      method: 'POST',
      headers: { 'X-Admin-Action': '1' },
      credentials: 'include',
    }).catch(() => {});
    setStatus((prev) => ({ ...prev, authenticated: false, username: null }));
    setDiagnostics(null);
    setFeedback(null);
  };

  const isDirty = JSON.stringify(overrides) !== savedSnapshot;

  return (
    <div className="bg-[var(--color-bg)]">
      <section className="relative overflow-hidden pt-12 pb-0 sm:pt-14">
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
            Enterprise-hardened GitHub CMS for{' '}
            <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]">
              {status.githubTarget.owner}/{status.githubTarget.repo} ({status.githubTarget.branch})
            </code>
            . Manage profile photo framing, projects, skills, certificates, experience, and SEO cleanly.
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
                await loadContentAndDiagnostics();
              }}
            />
          ) : (
            <div className="space-y-6">
              {/* Top Authenticated Toolbar */}
              <div className="glass-frosted flex flex-wrap items-center justify-between gap-4 rounded-3xl p-4 sm:px-6">
                <div className="flex flex-wrap items-center gap-2.5">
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
                  {isDirty && (
                    <ConfirmActionButton
                      label="Discard Draft"
                      confirmLabel="Discard Changes?"
                      variant="neutral"
                      icon={<RotateCcw className="h-3.5 w-3.5" />}
                      onConfirm={handleDiscardDraft}
                    />
                  )}
                  <button
                    type="button"
                    onClick={() => setIsPreviewOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    <span>Preview Draft</span>
                  </button>
                  <button
                    type="button"
                    onClick={loadContentAndDiagnostics}
                    disabled={isLoadingContent}
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                  >
                    <RefreshCw className={`h-3.5 w-3.5 ${isLoadingContent ? 'animate-spin' : ''}`} />
                    <span>Sync</span>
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
                    <strong>GitHub Commit Mode Inactive:</strong> Add{' '}
                    <code className="font-mono font-semibold">GITHUB_TOKEN</code> (Contents: Read &amp; Write on{' '}
                    <code className="font-mono font-semibold">
                      {status.githubTarget.owner}/{status.githubTarget.repo}
                    </code>
                    ) in Vercel Environment Variables to commit directly, or export{' '}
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
                  {sanitizeHref(feedback.commitUrl) && (
                    <a
                      href={sanitizeHref(feedback.commitUrl)!}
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
                  <>
                    {activeTab === 'overview' && (
                      <AdminOverviewTab
                        status={status}
                        diagnostics={diagnostics}
                        overrides={overrides}
                        isDirty={isDirty}
                        onSelectTab={setActiveTab}
                      />
                    )}
                    {activeTab === 'profile' && (
                      <AdminProfileTab
                        overrides={overrides}
                        onChange={setOverrides}
                        onUploadPhoto={handleUploadPhoto}
                        onRemovePhoto={handleRemovePhoto}
                        isBusy={isUploadingAsset || isSaving}
                      />
                    )}
                    {activeTab === 'about' && (
                      <AdminAboutTab overrides={overrides} onChange={setOverrides} />
                    )}
                    {activeTab === 'projects' && (
                      <AdminProjectsTab overrides={overrides} onChange={setOverrides} />
                    )}
                    {activeTab === 'skills' && (
                      <AdminSkillsTab overrides={overrides} onChange={setOverrides} />
                    )}
                    {activeTab === 'achievements' && (
                      <AdminAchievementsTab
                        overrides={overrides}
                        onChange={setOverrides}
                        onUploadCertificate={handleUploadCertificate}
                        isUploadingCert={isUploadingAsset}
                      />
                    )}
                    {activeTab === 'education' && (
                      <AdminEducationTab overrides={overrides} onChange={setOverrides} />
                    )}
                    {activeTab === 'experience' && (
                      <AdminExperienceTab overrides={overrides} onChange={setOverrides} />
                    )}
                    {activeTab === 'resume' && (
                      <AdminResumeTab
                        overrides={overrides}
                        onChange={setOverrides}
                        onUploadResumePdf={handleUploadResumePdf}
                        isUploadingPdf={isUploadingAsset}
                      />
                    )}
                    {activeTab === 'contact' && (
                      <AdminContactTab overrides={overrides} onChange={setOverrides} />
                    )}
                    {activeTab === 'settings' && (
                      <AdminSettingsTab overrides={overrides} onChange={setOverrides} />
                    )}
                    {activeTab === 'security' && (
                      <AdminSecurityTab
                        status={status}
                        diagnostics={diagnostics}
                        overrides={overrides}
                        onChange={setOverrides}
                      />
                    )}
                  </>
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

      {/* Draft Preview Diff Modal */}
      {isPreviewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setIsPreviewOpen(false)}
        >
          <div
            ref={previewModalRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Draft overrides preview"
            onClick={(e) => e.stopPropagation()}
            className="glass-modal max-h-[85vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-6"
          >
            <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-3">
              <div>
                <h2 className="text-base font-bold text-[var(--color-text)]">
                  Draft Overrides JSON Preview
                </h2>
                <p className="text-xs text-[var(--color-text-muted)]">
                  {isDirty
                    ? 'Pending modifications ready to commit to src/data/overrides.json'
                    : 'No pending differences from synced snapshot.'}
                </p>
              </div>
              <button
                type="button"
                data-autofocus
                onClick={() => setIsPreviewOpen(false)}
                aria-label="Close preview"
                className="rounded-full border border-[var(--color-border)] p-1.5 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <pre className="mt-4 max-h-[55vh] overflow-auto rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-4 font-mono text-xs text-[var(--color-text)]">
              {JSON.stringify(overrides, null, 2)}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
};
