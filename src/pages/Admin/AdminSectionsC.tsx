import React, { useEffect, useState } from 'react';
import {
  Activity,
  Briefcase,
  CheckCircle2,
  Code2,
  ExternalLink,
  FileText,
  FileUp,
  Loader2,
  Plus,
  RotateCcw,
  Server,
  ShieldCheck,
} from 'lucide-react';
import {
  type AcademicProgressionStatus,
  baseEducationData,
} from '../../data/education';
import {
  baseExperienceData,
  type ExperienceStatus,
  type ExperienceType,
  type InternshipRecord,
  type ProfessionalExperienceEntry,
} from '../../data/experience';
import { baseProfile } from '../../data/profile';
import { sanitizeHref, type PortfolioOverrides } from '../../data/overrides';
import { DEFAULT_HOME_DESCRIPTION, DEFAULT_HOME_TITLE } from '../../config/site';
import {
  ConfirmActionButton,
  Field,
  INPUT_CLASS,
  splitCsv,
  splitLines,
} from './AdminPrimitives';
import type { AdminDiagnosticsInfo, AdminStatusInfo } from './types';

export const AdminEducationTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ overrides, onChange }) => {
  const edu = overrides.education || {};
  const main = edu.mainProfile || {};
  const prior =
    edu.priorQualifications && edu.priorQualifications.length > 0
      ? edu.priorQualifications
      : baseEducationData.priorQualifications;

  const setEdu = (patch: Partial<NonNullable<PortfolioOverrides['education']>>) =>
    onChange({ ...overrides, education: { ...edu, ...patch } });
  const setMain = (patch: Partial<NonNullable<NonNullable<PortfolioOverrides['education']>['mainProfile']>>) =>
    setEdu({ mainProfile: { ...main, ...patch } });

  const mergedTimeline = baseEducationData.academicProgression.map((item) => {
    const patch = edu.timelineEntries?.find((t) => t.id === item.id);
    return patch ? { ...item, ...patch } : item;
  });

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <h3 className="text-sm font-bold text-[var(--color-text)]">University &amp; Degree Record</h3>
        <div className="grid gap-3.5 sm:grid-cols-2">
          <Field label="Institution">
            <input
              type="text"
              value={main.institution ?? baseEducationData.mainProfile.institution}
              onChange={(e) => setMain({ institution: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Degree">
            <input
              type="text"
              value={main.degree ?? baseEducationData.mainProfile.degree}
              onChange={(e) => setMain({ degree: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Branch">
            <input
              type="text"
              value={main.branch ?? baseEducationData.mainProfile.branch}
              onChange={(e) => setMain({ branch: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Academic Level">
            <input
              type="text"
              value={main.academicLevel ?? baseEducationData.mainProfile.academicLevel}
              onChange={(e) => setMain({ academicLevel: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Year Reference">
            <input
              type="text"
              value={
                main.academicYearReference !== undefined
                  ? main.academicYearReference || ''
                  : baseEducationData.mainProfile.academicYearReference || ''
              }
              onChange={(e) => setMain({ academicYearReference: e.target.value || null })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Expected Graduation">
            <input
              type="text"
              value={
                main.endDate !== undefined
                  ? main.endDate || ''
                  : baseEducationData.mainProfile.endDate || ''
              }
              onChange={(e) => setMain({ endDate: e.target.value || null })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Academic Score / Performance Label">
            <input
              type="text"
              value={
                main.scoreLabel !== undefined
                  ? main.scoreLabel || ''
                  : baseEducationData.mainProfile.scoreLabel || ''
              }
              onChange={(e) => setMain({ scoreLabel: e.target.value || null })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Areas of Interest / Coursework" hint="Comma separated">
            <input
              type="text"
              value={(
                edu.areasOfInterest ?? baseEducationData.areasOfInterest.map((a) => a.title)
              ).join(', ')}
              onChange={(e) => setEdu({ areasOfInterest: splitCsv(e.target.value) })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="Degree Overview Description">
          <textarea
            rows={2}
            value={main.description ?? baseEducationData.mainProfile.description}
            onChange={(e) => setMain({ description: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      {/* Progression Years */}
      <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <h3 className="text-sm font-bold text-[var(--color-text)]">Academic Progression Stages</h3>
        <div className="grid gap-3 md:grid-cols-3">
          {mergedTimeline.map((stage) => (
            <div
              key={stage.id}
              className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 text-xs"
            >
              <div className="font-bold text-[var(--color-primary)]">
                {stage.stage} ({stage.program})
              </div>
              <select
                aria-label={`${stage.stage} status`}
                value={stage.status}
                onChange={(e) => {
                  const next = mergedTimeline.map((t) => ({
                    id: t.id,
                    status: (t.id === stage.id
                      ? e.target.value
                      : t.status) as AcademicProgressionStatus,
                    description: t.description,
                    focusNote: t.focusNote,
                  }));
                  setEdu({ timelineEntries: next });
                }}
                className={INPUT_CLASS}
              >
                <option value="Completed Progression">Completed Progression</option>
                <option value="Current Level">Current Level</option>
                <option value="Upcoming">Upcoming</option>
              </select>
              <textarea
                rows={2}
                aria-label={`${stage.stage} description`}
                value={stage.description}
                onChange={(e) => {
                  const next = mergedTimeline.map((t) => ({
                    id: t.id,
                    status: t.status,
                    description: t.id === stage.id ? e.target.value : t.description,
                    focusNote: t.focusNote,
                  }));
                  setEdu({ timelineEntries: next });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Prior Qualifications */}
      <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[var(--color-text)]">Prior Qualifications</h3>
          <button
            type="button"
            onClick={() =>
              setEdu({
                priorQualifications: [
                  ...prior,
                  {
                    id: `qual-${Date.now()}`,
                    title: 'New Qualification',
                    institution: 'Institution Name',
                    boardOrUniversity: null,
                    startDate: null,
                    endDate: null,
                    score: null,
                    status: 'Completed',
                  },
                ],
              })
            }
            className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Record</span>
          </button>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {prior.map((item, idx) => (
            <div
              key={item.id}
              className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  aria-label={`Prior qualification ${idx + 1} title`}
                  value={item.title}
                  onChange={(e) => {
                    const next = [...prior];
                    next[idx] = { ...item, title: e.target.value };
                    setEdu({ priorQualifications: next });
                  }}
                  className={INPUT_CLASS}
                />
                <ConfirmActionButton
                  label="Remove"
                  confirmLabel="Delete?"
                  onConfirm={() => {
                    const next = prior.filter((_, i) => i !== idx);
                    setEdu({ priorQualifications: next });
                  }}
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  aria-label={`Prior qualification ${idx + 1} grade or score`}
                  placeholder="Grade / Score"
                  value={item.score || ''}
                  onChange={(e) => {
                    const next = [...prior];
                    next[idx] = { ...item, score: e.target.value || null };
                    setEdu({ priorQualifications: next });
                  }}
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  aria-label={`Prior qualification ${idx + 1} status`}
                  placeholder="Status"
                  value={item.status}
                  onChange={(e) => {
                    const next = [...prior];
                    next[idx] = { ...item, status: e.target.value };
                    setEdu({ priorQualifications: next });
                  }}
                  className={INPUT_CLASS}
                />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export const AdminExperienceTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ overrides, onChange }) => {
  const exp = overrides.experience || {};
  const profList =
    exp.professionalExperiences ?? baseExperienceData.professionalExperiences;
  const internList = exp.internshipRecords ?? baseExperienceData.internshipRecords;

  const setExp = (patch: Partial<NonNullable<PortfolioOverrides['experience']>>) =>
    onChange({ ...overrides, experience: { ...exp, ...patch } });

  const [newRole, setNewRole] = useState<ProfessionalExperienceEntry>({
    id: '',
    organization: '',
    role: '',
    type: 'Internship',
    startDate: '',
    endDate: null,
    status: 'Completed',
    location: '',
    description: '',
    responsibilities: [],
    technologies: [],
    achievements: [],
    supportingLinks: [],
  });

  const [newApp, setNewApp] = useState<InternshipRecord>({
    id: '',
    company: '',
    role: null,
    duration: null,
    location: null,
    status: 'Application in Progress',
    contextNote: '',
    responsibilities: [],
    skillsUsed: [],
    learningOutcomes: [],
    documentationUrl: null,
  });

  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-emerald-300/70 bg-emerald-50/75 p-4 text-xs text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/35 dark:text-emerald-200">
        <strong>Verified Truthfulness Guard:</strong> Verified roles render under{' '}
        <em>Professional Experience Timeline</em> only when genuinely completed/ongoing. Applications and onboarding records render strictly under{' '}
        <em>Internship Applications</em>.
      </div>

      {/* Verified Professional Experience CRUD */}
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <Briefcase className="h-4 w-4 text-[var(--color-primary)]" />
            <span>Verified Roles &amp; Completed Internships ({profList.length})</span>
          </h3>
        </div>

        {profList.map((role, idx) => (
          <div
            key={role.id}
            className="space-y-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-bold text-[var(--color-text)]">
                {role.role} — {role.organization}
              </div>
              <ConfirmActionButton
                label="Delete Role"
                confirmLabel="Confirm?"
                onConfirm={() =>
                  setExp({
                    professionalExperiences: profList.filter((_, i) => i !== idx),
                  })
                }
              />
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <Field label="Role">
                <input
                  type="text"
                  value={role.role}
                  onChange={(e) => {
                    const next = [...profList];
                    next[idx] = { ...role, role: e.target.value };
                    setExp({ professionalExperiences: next });
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Organization">
                <input
                  type="text"
                  value={role.organization}
                  onChange={(e) => {
                    const next = [...profList];
                    next[idx] = { ...role, organization: e.target.value };
                    setExp({ professionalExperiences: next });
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="Status">
                <select
                  value={role.status}
                  onChange={(e) => {
                    const next = [...profList];
                    next[idx] = {
                      ...role,
                      status: e.target.value as 'Completed' | 'Ongoing',
                    };
                    setExp({ professionalExperiences: next });
                  }}
                  className={INPUT_CLASS}
                >
                  <option value="Completed">Completed</option>
                  <option value="Ongoing">Ongoing</option>
                </select>
              </Field>
            </div>
            <Field label="Responsibilities" hint="One per line">
              <textarea
                rows={2}
                value={role.responsibilities.join('\n')}
                onChange={(e) => {
                  const next = [...profList];
                  next[idx] = { ...role, responsibilities: splitLines(e.target.value) };
                  setExp({ professionalExperiences: next });
                }}
                className={INPUT_CLASS}
              />
            </Field>
          </div>
        ))}

        {/* Add Verified Experience */}
        <div className="space-y-3 rounded-xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)]/30 p-4">
          <div className="text-xs font-bold text-[var(--color-primary)]">
            Add Verified Completed / Ongoing Experience
          </div>
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Role Title *">
              <input
                type="text"
                value={newRole.role}
                onChange={(e) => setNewRole({ ...newRole, role: e.target.value })}
                placeholder="e.g. Data Science Intern"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Organization *">
              <input
                type="text"
                value={newRole.organization}
                onChange={(e) => setNewRole({ ...newRole, organization: e.target.value })}
                placeholder="Company Name"
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Type">
              <select
                value={newRole.type}
                onChange={(e) => setNewRole({ ...newRole, type: e.target.value as ExperienceType })}
                className={INPUT_CLASS}
              >
                <option value="Internship">Internship</option>
                <option value="Employment">Employment</option>
                <option value="Freelance">Freelance</option>
                <option value="Technical Program">Technical Program</option>
              </select>
            </Field>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Dates" hint="e.g. May 2026 - Jul 2026">
              <input
                type="text"
                value={newRole.startDate || ''}
                onChange={(e) => setNewRole({ ...newRole, startDate: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
            <Field label="Summary *">
              <input
                type="text"
                value={newRole.description}
                onChange={(e) => setNewRole({ ...newRole, description: e.target.value })}
                className={INPUT_CLASS}
              />
            </Field>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!newRole.role.trim() || !newRole.organization.trim() || !newRole.description.trim())
                return;
              setExp({
                professionalExperiences: [
                  ...profList,
                  { ...newRole, id: `exp-${Date.now()}` },
                ],
              });
              setNewRole({
                id: '',
                organization: '',
                role: '',
                type: 'Internship',
                startDate: '',
                endDate: null,
                status: 'Completed',
                location: '',
                description: '',
                responsibilities: [],
                technologies: [],
                achievements: [],
                supportingLinks: [],
              });
            }}
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-1.5 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Verified Role</span>
          </button>
        </div>
      </div>

      {/* Internship Applications Tracker */}
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <h3 className="text-sm font-bold text-[var(--color-text)]">
          Internship Applications &amp; Onboarding Tracker ({internList.length})
        </h3>
        <div className="grid gap-3 md:grid-cols-2">
          {internList.map((rec, idx) => (
            <div
              key={rec.id}
              className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
            >
              <div className="flex items-center justify-between gap-2">
                <input
                  type="text"
                  aria-label={`Internship tracker ${idx + 1} company`}
                  value={rec.company}
                  onChange={(e) => {
                    const next = [...internList];
                    next[idx] = { ...rec, company: e.target.value };
                    setExp({ internshipRecords: next });
                  }}
                  className={INPUT_CLASS}
                />
                <ConfirmActionButton
                  label="Remove"
                  confirmLabel="Delete?"
                  onConfirm={() =>
                    setExp({ internshipRecords: internList.filter((_, i) => i !== idx) })
                  }
                />
              </div>
              <select
                aria-label={`${rec.company || `Application ${idx + 1}`} status`}
                value={rec.status}
                onChange={(e) => {
                  const next = [...internList];
                  next[idx] = { ...rec, status: e.target.value as ExperienceStatus };
                  setExp({ internshipRecords: next });
                }}
                className={INPUT_CLASS}
              >
                <option value="Application in Progress">Application in Progress</option>
                <option value="Offer Received">Offer Received</option>
                <option value="Ongoing">Ongoing</option>
                <option value="Completed">Completed</option>
              </select>
              <textarea
                rows={2}
                aria-label={`${rec.company || `Application ${idx + 1}`} context note`}
                value={rec.contextNote}
                onChange={(e) => {
                  const next = [...internList];
                  next[idx] = { ...rec, contextNote: e.target.value };
                  setExp({ internshipRecords: next });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-end gap-3 rounded-xl border border-dashed border-[var(--color-border)] p-3.5">
          <div className="min-w-[180px] flex-1">
            <Field label="Company / Program Name">
              <input
                type="text"
                value={newApp.company}
                onChange={(e) => setNewApp({ ...newApp, company: e.target.value })}
                placeholder="e.g. NVIDIA Summer Program"
                className={INPUT_CLASS}
              />
            </Field>
          </div>
          <div className="min-w-[220px] flex-[2]">
            <Field label="Context Note">
              <input
                type="text"
                value={newApp.contextNote}
                onChange={(e) => setNewApp({ ...newApp, contextNote: e.target.value })}
                placeholder="Application status note..."
                className={INPUT_CLASS}
              />
            </Field>
          </div>
          <button
            type="button"
            onClick={() => {
              if (!newApp.company.trim()) return;
              setExp({
                internshipRecords: [...internList, { ...newApp, id: `app-${Date.now()}` }],
              });
              setNewApp({ ...newApp, company: '', contextNote: '' });
            }}
            className="inline-flex items-center gap-1 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Application</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const AdminResumeTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
  onUploadResumePdf: (file: File) => Promise<void>;
  isUploadingPdf: boolean;
}> = ({ overrides, onChange, onUploadResumePdf, isUploadingPdf }) => {
  const p = overrides.profile || {};
  const resumeUrl = p.resumeUrl !== undefined ? p.resumeUrl : baseProfile.resumeUrl;
  const resumeFileName = p.resumeFileName ?? baseProfile.resumeFileName;

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Resume Display Filename">
          <input
            type="text"
            value={resumeFileName}
            onChange={(e) =>
              onChange({ ...overrides, profile: { ...p, resumeFileName: e.target.value } })
            }
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Active Resume PDF Path / URL" hint="Set blank to pause download">
          <input
            type="text"
            value={resumeUrl || ''}
            onChange={(e) =>
              onChange({
                ...overrides,
                profile: { ...p, resumeUrl: e.target.value.trim() || null },
              })
            }
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <div className="rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)]/50 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-5 w-5 text-[var(--color-primary)]" />
            <div>
              <h3 className="text-sm font-bold text-[var(--color-text)]">
                Replace Live Resume PDF (<code className="font-mono text-xs">public/assets/Ajij-Shaikh-Resume.pdf</code>)
              </h3>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Upload a verified PDF (up to 2.5 MB, verified with %PDF- magic bytes). Commits directly to GitHub.
              </p>
            </div>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-xs font-semibold text-white shadow-[var(--shadow-xs)] focus-within:ring-2 focus-within:ring-[var(--color-primary)] focus-within:ring-offset-2 hover:bg-[var(--color-button-hover)]">
            {isUploadingPdf ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Uploading PDF...</span>
              </>
            ) : (
              <>
                <FileUp className="h-3.5 w-3.5" />
                <span>Upload New Resume PDF</span>
              </>
            )}
            <input
              type="file"
              accept="application/pdf"
              disabled={isUploadingPdf}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) onUploadResumePdf(file);
                e.target.value = '';
              }}
              className="sr-only"
            />
          </label>
        </div>
      </div>

      {sanitizeHref(resumeUrl) && (
        <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] px-4 py-2.5 text-xs">
            <span className="font-semibold text-[var(--color-text)]">
              Live PDF Preview ({sanitizeHref(resumeUrl)})
            </span>
            <a
              href={sanitizeHref(resumeUrl)!}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:underline"
            >
              <span>Open Full Tab</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
          <iframe
            title="Resume PDF preview"
            src={sanitizeHref(resumeUrl)!}
            className="h-[460px] w-full border-0"
          />
        </div>
      )}
    </div>
  );
};

export const AdminSettingsTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ overrides, onChange }) => {
  const s = overrides.siteSettings || {};
  const setSettings = (patch: Partial<NonNullable<PortfolioOverrides['siteSettings']>>) =>
    onChange({ ...overrides, siteSettings: { ...s, ...patch } });

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Home Page Browser Tab Title" hint={`Default: ${DEFAULT_HOME_TITLE}`}>
          <input
            type="text"
            value={s.homeTitle ?? DEFAULT_HOME_TITLE}
            onChange={(e) => setSettings({ homeTitle: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Default Visitor Theme">
          <select
            value={s.defaultTheme ?? 'light'}
            onChange={(e) =>
              setSettings({ defaultTheme: e.target.value === 'dark' ? 'dark' : 'light' })
            }
            className={INPUT_CLASS}
          >
            <option value="light">Emerald Glass Light (Default)</option>
            <option value="dark">Deep Emerald Dark</option>
          </select>
        </Field>
      </div>

      <Field label="Default Meta Description (SEO / Open Graph)">
        <textarea
          rows={2}
          value={s.siteDescription ?? DEFAULT_HOME_DESCRIPTION}
          onChange={(e) => setSettings({ siteDescription: e.target.value })}
          className={INPUT_CLASS}
        />
      </Field>

      <Field label="Footer Brand Tagline">
        <input
          type="text"
          value={
            s.footerTagline ??
            `${baseProfile.degree} student at ${baseProfile.college}. Focused on Data Analytics, AI/ML, Full-Stack Development, and Cloud Computing.`
          }
          onChange={(e) => setSettings({ footerTagline: e.target.value })}
          className={INPUT_CLASS}
        />
      </Field>
    </div>
  );
};

export const AdminSecurityTab: React.FC<{
  status: AdminStatusInfo;
  diagnostics: AdminDiagnosticsInfo | null;
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ status, diagnostics, overrides, onChange }) => {
  const [rawJsonDraft, setRawJsonDraft] = useState(JSON.stringify(overrides, null, 2));
  const [jsonError, setJsonError] = useState<string | null>(null);

  useEffect(() => {
    setRawJsonDraft(JSON.stringify(overrides, null, 2));
    setJsonError(null);
  }, [overrides]);

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
            <span>Authentication &amp; CSRF Hardening</span>
          </div>
          <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              Password Verification:{' '}
              {status.security?.usingPasswordHash
                ? 'Salted scrypt + timingSafeEqual'
                : 'SHA-256 constant-time comparison'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              Session Cookie: HttpOnly, SameSite=
              {status.security?.cookieSameSite || 'Lax'} (24h HMAC-SHA256 TTL)
            </span>
          </div>
          <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              CSRF Defense: {status.security?.csrfProtection || 'Origin + X-Admin-Action'}
            </span>
          </div>
          <div className="flex items-center gap-2 text-[var(--color-text-secondary)]">
            <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            <span>
              Binary Validation: Magic-byte verification on PDF, JPG, PNG, WebP uploads (SVG blocked)
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5 space-y-2.5 text-xs">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <Server className="h-4 w-4 text-[var(--color-primary)]" />
            <span>System &amp; Integration Diagnostics</span>
          </div>
          {diagnostics ? (
            <div className="space-y-1.5 text-[var(--color-text-secondary)]">
              <div className="flex items-center gap-2">
                <Activity className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                <span>
                  Runtime: Node {diagnostics.runtime.nodeVersion} (
                  {diagnostics.runtime.vercelEnv
                    ? `Vercel ${diagnostics.runtime.vercelRegion || 'Serverless'}`
                    : 'Local Express Server'}
                  )
                </span>
              </div>
              <div>
                <strong>AI Assistant:</strong> {diagnostics.integrations.aiProvider.toUpperCase()} (
                {diagnostics.integrations.aiConfigured ? 'Key configured' : 'API key missing'})
              </div>
              <div>
                <strong>Contact Delivery:</strong>{' '}
                {diagnostics.integrations.contactConfigured
                  ? `Active (${diagnostics.integrations.contactTransport})`
                  : 'Credentials missing'}
              </div>
              <div>
                <strong>Assets:</strong> Resume PDF{' '}
                {diagnostics.assets.resumePdfExists
                  ? `${Math.round(diagnostics.assets.resumePdfBytes / 1024)} KB`
                  : 'missing'}{' '}
                • Certificates: {diagnostics.assets.certificateFilesCount} files
              </div>
            </div>
          ) : (
            <div className="text-[var(--color-text-muted)]">Diagnostics loading or offline.</div>
          )}
        </div>
      </div>

      {/* Advanced Raw Overrides JSON Editor */}
      <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <Code2 className="h-4 w-4 text-[var(--color-primary)]" />
            <span>Raw Overrides JSON (<code className="font-mono text-xs">src/data/overrides.json</code>)</span>
          </h3>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => {
                setRawJsonDraft(JSON.stringify(overrides, null, 2));
                setJsonError(null);
              }}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)]"
            >
              Sync from Draft
            </button>
            <button
              type="button"
              onClick={() => {
                try {
                  const parsed = JSON.parse(rawJsonDraft);
                  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
                    setJsonError('Must be a valid JSON object.');
                    return;
                  }
                  setJsonError(null);
                  onChange(parsed as PortfolioOverrides);
                } catch {
                  setJsonError('Invalid JSON syntax.');
                }
              }}
              className="rounded-full bg-[var(--color-button)] px-3.5 py-1 text-xs font-semibold text-white"
            >
              Apply JSON to Draft
            </button>
            <ConfirmActionButton
              label="Clear All Overrides"
              confirmLabel="Reset All?"
              icon={<RotateCcw className="h-3 w-3" />}
              onConfirm={() => {
                onChange({});
                setRawJsonDraft('{}');
              }}
            />
          </div>
        </div>
        {jsonError && <div className="text-xs font-semibold text-red-600">{jsonError}</div>}
        <textarea
          rows={10}
          aria-label="Raw overrides JSON"
          spellCheck={false}
          value={rawJsonDraft}
          onChange={(e) => setRawJsonDraft(e.target.value)}
          className="w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5 font-mono text-xs text-[var(--color-text)] outline-none focus:border-[var(--color-primary)]"
        />
      </div>
    </div>
  );
};
