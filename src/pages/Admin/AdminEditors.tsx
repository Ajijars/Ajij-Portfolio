import React, { useState } from 'react';
import { FileUp, Loader2, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { baseProfile } from '../../data/profile';
import { baseAboutData } from '../../data/about';
import { baseEducationData } from '../../data/education';
import { baseProjectsData, ProjectCategory, ProjectStatus } from '../../data/projects';
import { baseSkillsData, SkillCategoryId, skillCategories, SkillItem } from '../../data/skills';
import {
  AchievementCategory,
  AchievementFilterId,
  baseAchievementsData,
  CredentialRecord,
  CredentialStatus,
} from '../../data/achievements';
import type { CustomProjectInput, PortfolioOverrides } from '../../data/overrides';

export type AdminTabId =
  | 'profile'
  | 'links'
  | 'education'
  | 'projects'
  | 'skills'
  | 'json';

const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-sm text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-primary)]';
const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]';

interface FieldProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

const Field: React.FC<FieldProps> = ({ label, hint, children }) => (
  <div>
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label className="text-xs font-semibold text-[var(--color-text-secondary)]">{label}</label>
      {hint && <span className="text-[11px] text-[var(--color-text-muted)]">{hint}</span>}
    </div>
    {children}
  </div>
);

interface AdminEditorsProps {
  activeTab: AdminTabId;
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
  onUploadResumePdf: (file: File) => Promise<void>;
  isUploadingPdf: boolean;
}

const PROJECT_CATEGORIES: ProjectCategory[] = [
  'AI / ML',
  'Data Analytics',
  'Python',
  'Web Development',
  'IoT',
  'Cloud',
];

const PROJECT_STATUSES: ProjectStatus[] = [
  'Completed',
  'In Progress',
  'Prototype',
  'Concept',
  'Planned',
];

const ACHIEVEMENT_CATEGORIES: AchievementCategory[] = [
  'Technical Certifications',
  'Data Science & Analytics',
  'AI & Machine Learning',
  'Competitions & Hackathons',
  'Cloud Computing',
  'Professional Development',
];

const CREDENTIAL_STATUSES: CredentialStatus[] = [
  'Completed',
  'In Progress',
  'Achievement',
  'Participation',
];

export const AdminEditors: React.FC<AdminEditorsProps> = ({
  activeTab,
  overrides,
  onChange,
  onUploadResumePdf,
  isUploadingPdf,
}) => {
  const [selectedProjectSlug, setSelectedProjectSlug] = useState(baseProjectsData[0]?.slug || '');
  const [newProject, setNewProject] = useState<CustomProjectInput>({
    slug: '',
    title: '',
    shortDescription: '',
    category: 'AI / ML',
    technologies: [],
    status: 'Completed',
    featuredOnHome: true,
    liveUrl: '',
    githubUrl: '',
  });
  const [newProjectTechText, setNewProjectTechText] = useState('');

  const [newSkill, setNewSkill] = useState<SkillItem>({
    id: '',
    name: '',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'ml',
    description: '',
    usage: '',
    relatedProjectSlugs: [],
  });

  const [newAchievement, setNewAchievement] = useState<CredentialRecord>({
    id: '',
    title: '',
    type: 'Certification',
    issuer: '',
    issueDate: '2026',
    description: '',
    category: 'Technical Certifications',
    filterTags: ['technical'],
    technologies: [],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: null,
    status: 'Completed',
    featured: false,
  });

  const [jsonText, setJsonText] = useState('');
  const [jsonError, setJsonError] = useState<string | null>(null);

  const profileOv = overrides.profile || {};
  const socialOv = profileOv.social || {};
  const aboutOv = overrides.about || {};
  const eduOv = overrides.education || {};
  const eduMainOv = eduOv.mainProfile || {};

  const updateProfile = (patch: NonNullable<PortfolioOverrides['profile']>) =>
    onChange({ ...overrides, profile: { ...profileOv, ...patch } });

  const updateSocial = (patch: NonNullable<NonNullable<PortfolioOverrides['profile']>['social']>) =>
    updateProfile({ social: { ...socialOv, ...patch } });

  const updateAbout = (patch: NonNullable<PortfolioOverrides['about']>) =>
    onChange({ ...overrides, about: { ...aboutOv, ...patch } });

  const updateEducation = (patch: NonNullable<PortfolioOverrides['education']>) =>
    onChange({ ...overrides, education: { ...eduOv, ...patch } });

  if (activeTab === 'profile') {
    const rolesValue = (profileOv.animatedRoles || baseProfile.animatedRoles).join('\n');
    const interestsValue = (
      profileOv.professionalInterests || baseProfile.professionalInterests
    ).join(', ');

    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Display Name">
            <input
              type="text"
              className={INPUT_CLASS}
              value={profileOv.name ?? baseProfile.name}
              onChange={(e) => updateProfile({ name: e.target.value })}
            />
          </Field>
          <Field label="Navbar / Logo Text">
            <input
              type="text"
              className={INPUT_CLASS}
              value={profileOv.brandLogoText ?? baseProfile.brandLogoText}
              onChange={(e) => updateProfile({ brandLogoText: e.target.value })}
            />
          </Field>
          <Field label="Sub-Headline (Under Name)">
            <input
              type="text"
              className={INPUT_CLASS}
              value={profileOv.subHeadline ?? baseProfile.subHeadline}
              onChange={(e) => updateProfile({ subHeadline: e.target.value })}
            />
          </Field>
          <Field label="Headline (About / SEO)">
            <input
              type="text"
              className={INPUT_CLASS}
              value={profileOv.headline ?? baseProfile.headline}
              onChange={(e) => updateProfile({ headline: e.target.value })}
            />
          </Field>
          <Field label="Hero Floating Pill (Top Word)">
            <input
              type="text"
              className={INPUT_CLASS}
              value={profileOv.heroShowcaseBadge?.top ?? baseProfile.heroShowcaseBadge.top}
              onChange={(e) =>
                updateProfile({
                  heroShowcaseBadge: {
                    ...(profileOv.heroShowcaseBadge || baseProfile.heroShowcaseBadge),
                    top: e.target.value,
                  },
                })
              }
            />
          </Field>
          <Field label="Hero Floating Pill (Bottom Word)">
            <input
              type="text"
              className={INPUT_CLASS}
              value={profileOv.heroShowcaseBadge?.bottom ?? baseProfile.heroShowcaseBadge.bottom}
              onChange={(e) =>
                updateProfile({
                  heroShowcaseBadge: {
                    ...(profileOv.heroShowcaseBadge || baseProfile.heroShowcaseBadge),
                    bottom: e.target.value,
                  },
                })
              }
            />
          </Field>
        </div>

        <Field label="Hero Bio Description">
          <textarea
            rows={3}
            className={INPUT_CLASS}
            value={profileOv.heroDescription ?? baseProfile.heroDescription}
            onChange={(e) => updateProfile({ heroDescription: e.target.value })}
          />
        </Field>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Typewriter Rotating Roles" hint="One role per line">
            <textarea
              rows={5}
              className={INPUT_CLASS}
              value={rolesValue}
              onChange={(e) =>
                updateProfile({
                  animatedRoles: e.target.value
                    .split('\n')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
          <Field label="Professional Interests" hint="Comma separated">
            <textarea
              rows={5}
              className={INPUT_CLASS}
              value={interestsValue}
              onChange={(e) =>
                updateProfile({
                  professionalInterests: e.target.value
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
        </div>

        {/* Resume PDF Direct GitHub Upload */}
        <div className="rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-[var(--color-text)]">
                Replace Resume PDF (public/assets/Ajij-Shaikh-Resume.pdf)
              </h3>
              <p className="mt-0.5 text-xs text-[var(--color-text-secondary)]">
                Uploads immediately to GitHub (max 2.5 MB PDF) without waiting for Publish Overrides.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]">
              {isUploadingPdf ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Uploading PDF...</span>
                </>
              ) : (
                <>
                  <FileUp className="h-3.5 w-3.5" />
                  <span>Choose & Upload PDF</span>
                </>
              )}
              <input
                type="file"
                accept="application/pdf,.pdf"
                className="sr-only"
                disabled={isUploadingPdf}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onUploadResumePdf(file);
                  }
                  e.target.value = '';
                }}
              />
            </label>
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'links') {
    return (
      <div className="space-y-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email Address">
            <input
              type="email"
              className={INPUT_CLASS}
              value={socialOv.email ?? baseProfile.social.email ?? ''}
              onChange={(e) => updateSocial({ email: e.target.value.trim() || null })}
            />
          </Field>
          <Field label="Location">
            <input
              type="text"
              className={INPUT_CLASS}
              value={profileOv.location ?? baseProfile.location}
              onChange={(e) => updateProfile({ location: e.target.value })}
            />
          </Field>
          <Field label="GitHub URL">
            <input
              type="url"
              className={INPUT_CLASS}
              value={socialOv.github ?? baseProfile.social.github ?? ''}
              onChange={(e) => updateSocial({ github: e.target.value.trim() || null })}
            />
          </Field>
          <Field label="LinkedIn URL">
            <input
              type="url"
              className={INPUT_CLASS}
              value={socialOv.linkedin ?? baseProfile.social.linkedin ?? ''}
              onChange={(e) => updateSocial({ linkedin: e.target.value.trim() || null })}
            />
          </Field>
          <Field label="HackerRank Profile URL">
            <input
              type="url"
              className={INPUT_CLASS}
              value={socialOv.hackerrank ?? baseProfile.social.hackerrank ?? ''}
              onChange={(e) => updateSocial({ hackerrank: e.target.value.trim() || null })}
            />
          </Field>
          <Field label="Unstop Profile URL">
            <input
              type="url"
              className={INPUT_CLASS}
              value={socialOv.unstop ?? baseProfile.social.unstop ?? ''}
              onChange={(e) => updateSocial({ unstop: e.target.value.trim() || null })}
            />
          </Field>
          <Field label="YouTube Channel URL (Optional)">
            <input
              type="url"
              className={INPUT_CLASS}
              value={socialOv.youtube ?? baseProfile.social.youtube ?? ''}
              onChange={(e) => updateSocial({ youtube: e.target.value.trim() || null })}
            />
          </Field>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Contact Closing Heading">
            <input
              type="text"
              className={INPUT_CLASS}
              value={overrides.contactClosing?.heading ?? 'Have Something in Mind?'}
              onChange={(e) =>
                onChange({
                  ...overrides,
                  contactClosing: { ...overrides.contactClosing, heading: e.target.value },
                })
              }
            />
          </Field>
          <Field label="Contact Closing Message">
            <input
              type="text"
              className={INPUT_CLASS}
              value={
                overrides.contactClosing?.description ??
                "Let's discuss ideas, explore opportunities and build something meaningful."
              }
              onChange={(e) =>
                onChange({
                  ...overrides,
                  contactClosing: { ...overrides.contactClosing, description: e.target.value },
                })
              }
            />
          </Field>
        </div>
      </div>
    );
  }

  if (activeTab === 'education') {
    const introParagraphs = (aboutOv.introParagraphs || baseAboutData.introParagraphs).join('\n\n');
    const priorList = eduOv.priorQualifications || baseEducationData.priorQualifications;

    return (
      <div className="space-y-6">
        <div className="space-y-4">
          <h3 className="text-sm font-bold text-[var(--color-text)]">About Page Introduction</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Intro Heading">
              <input
                type="text"
                className={INPUT_CLASS}
                value={aboutOv.introHeading ?? baseAboutData.introHeading}
                onChange={(e) => updateAbout({ introHeading: e.target.value })}
              />
            </Field>
            <Field label="Career Goal Card Value">
              <input
                type="text"
                className={INPUT_CLASS}
                value={
                  aboutOv.infoCards?.find((c) => c.id === 'goal')?.value ??
                  baseAboutData.infoCards.find((c) => c.id === 'goal')?.value ??
                  ''
                }
                onChange={(e) => {
                  const rest = (aboutOv.infoCards || []).filter((c) => c.id !== 'goal');
                  updateAbout({ infoCards: [...rest, { id: 'goal', value: e.target.value }] });
                }}
              />
            </Field>
          </div>
          <Field label="About Paragraphs" hint="Separate paragraphs with a blank line">
            <textarea
              rows={5}
              className={INPUT_CLASS}
              value={introParagraphs}
              onChange={(e) =>
                updateAbout({
                  introParagraphs: e.target.value
                    .split(/\n\s*\n/)
                    .map((p) => p.trim())
                    .filter(Boolean),
                })
              }
            />
          </Field>
        </div>

        <hr className="border-[var(--color-border)]" />

        <div className="space-y-4">
          <h3 className="text-sm font-bold text-[var(--color-text)]">University & Qualifications</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="College / University">
              <input
                type="text"
                className={INPUT_CLASS}
                value={eduMainOv.institution ?? baseEducationData.mainProfile.institution}
                onChange={(e) =>
                  updateEducation({ mainProfile: { ...eduMainOv, institution: e.target.value } })
                }
              />
            </Field>
            <Field label="Degree & Branch">
              <input
                type="text"
                className={INPUT_CLASS}
                value={eduMainOv.degree ?? baseEducationData.mainProfile.degree}
                onChange={(e) =>
                  updateEducation({ mainProfile: { ...eduMainOv, degree: e.target.value } })
                }
              />
            </Field>
            <Field label="Expected Graduation">
              <input
                type="text"
                className={INPUT_CLASS}
                value={eduMainOv.endDate ?? baseEducationData.mainProfile.endDate ?? ''}
                onChange={(e) =>
                  updateEducation({
                    mainProfile: {
                      ...eduMainOv,
                      endDate: e.target.value,
                      academicYearReference: e.target.value,
                    },
                  })
                }
              />
            </Field>
            <Field label="Academic Performance Label">
              <input
                type="text"
                className={INPUT_CLASS}
                value={eduMainOv.scoreLabel ?? baseEducationData.mainProfile.scoreLabel ?? ''}
                onChange={(e) =>
                  updateEducation({ mainProfile: { ...eduMainOv, scoreLabel: e.target.value } })
                }
              />
            </Field>
          </div>

          <Field label="University Description">
            <textarea
              rows={2}
              className={INPUT_CLASS}
              value={eduMainOv.description ?? baseEducationData.mainProfile.description}
              onChange={(e) =>
                updateEducation({ mainProfile: { ...eduMainOv, description: e.target.value } })
              }
            />
          </Field>

          <div className="grid gap-3 sm:grid-cols-2">
            {priorList.map((qual, idx) => (
              <div
                key={qual.id}
                className="space-y-2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
              >
                <div className="text-xs font-bold text-[var(--color-primary)]">
                  Prior Record #{idx + 1}
                </div>
                <input
                  type="text"
                  className={INPUT_CLASS}
                  value={qual.title}
                  onChange={(e) => {
                    const updated = [...priorList];
                    updated[idx] = { ...qual, title: e.target.value };
                    updateEducation({ priorQualifications: updated });
                  }}
                />
                <input
                  type="text"
                  className={INPUT_CLASS}
                  placeholder="Grade / Score"
                  value={qual.score || ''}
                  onChange={(e) => {
                    const updated = [...priorList];
                    updated[idx] = { ...qual, score: e.target.value || null };
                    updateEducation({ priorQualifications: updated });
                  }}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (activeTab === 'projects') {
    const projectsOv = overrides.projects || {};
    const hiddenSet = new Set(projectsOv.hiddenSlugs || []);
    const customList = projectsOv.custom || [];
    const selectedBase = baseProjectsData.find((p) => p.slug === selectedProjectSlug);
    const activePatch = projectsOv.overrides?.[selectedProjectSlug] || {};

    const updateProjectPatch = (slug: string, patch: Record<string, unknown>) => {
      onChange({
        ...overrides,
        projects: {
          ...projectsOv,
          overrides: {
            ...(projectsOv.overrides || {}),
            [slug]: { ...(projectsOv.overrides?.[slug] || {}), ...patch },
          },
        },
      });
    };

    const toggleHiddenSlug = (slug: string) => {
      const nextHidden = hiddenSet.has(slug)
        ? (projectsOv.hiddenSlugs || []).filter((s) => s !== slug)
        : [...(projectsOv.hiddenSlugs || []), slug];
      onChange({ ...overrides, projects: { ...projectsOv, hiddenSlugs: nextHidden } });
    };

    const handleAddCustomProject = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newProject.title.trim() || !newProject.shortDescription.trim()) return;
      const slug =
        (newProject.slug || newProject.title)
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '') || `project-${Date.now()}`;
      const technologies = newProjectTechText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean);
      const created: CustomProjectInput = {
        ...newProject,
        slug,
        title: newProject.title.trim(),
        shortDescription: newProject.shortDescription.trim(),
        technologies: technologies.length > 0 ? technologies : [newProject.category],
        liveUrl: newProject.liveUrl?.trim() || null,
        githubUrl: newProject.githubUrl?.trim() || null,
      };
      onChange({
        ...overrides,
        projects: {
          ...projectsOv,
          custom: [created, ...customList],
        },
      });
      setNewProject({
        slug: '',
        title: '',
        shortDescription: '',
        category: 'AI / ML',
        technologies: [],
        status: 'Completed',
        featuredOnHome: true,
        liveUrl: '',
        githubUrl: '',
      });
      setNewProjectTechText('');
    };

    return (
      <div className="space-y-6">
        {/* Edit Existing Built-In Project */}
        <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-bold text-[var(--color-text)]">Edit Existing Project</h3>
            <select
              value={selectedProjectSlug}
              onChange={(e) => setSelectedProjectSlug(e.target.value)}
              className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-sm text-[var(--color-text)]"
            >
              {baseProjectsData.map((proj) => (
                <option key={proj.slug} value={proj.slug}>
                  {proj.title} {hiddenSet.has(proj.slug) ? '(Hidden)' : ''}
                </option>
              ))}
            </select>
          </div>

          {selectedBase && (
            <div className="space-y-3">
              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Title">
                  <input
                    type="text"
                    className={INPUT_CLASS}
                    value={activePatch.title ?? selectedBase.title}
                    onChange={(e) => updateProjectPatch(selectedBase.slug, { title: e.target.value })}
                  />
                </Field>
                <Field label="Status">
                  <select
                    className={INPUT_CLASS}
                    value={activePatch.status ?? selectedBase.status}
                    onChange={(e) =>
                      updateProjectPatch(selectedBase.slug, { status: e.target.value as ProjectStatus })
                    }
                  >
                    {PROJECT_STATUSES.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Live Demo URL">
                  <input
                    type="url"
                    className={INPUT_CLASS}
                    placeholder="https://..."
                    value={activePatch.liveUrl !== undefined ? activePatch.liveUrl || '' : selectedBase.liveUrl || ''}
                    onChange={(e) =>
                      updateProjectPatch(selectedBase.slug, { liveUrl: e.target.value.trim() || null })
                    }
                  />
                </Field>
                <Field label="GitHub Repository URL">
                  <input
                    type="url"
                    className={INPUT_CLASS}
                    placeholder="https://github.com/..."
                    value={
                      activePatch.githubUrl !== undefined
                        ? activePatch.githubUrl || ''
                        : selectedBase.githubUrl || ''
                    }
                    onChange={(e) =>
                      updateProjectPatch(selectedBase.slug, { githubUrl: e.target.value.trim() || null })
                    }
                  />
                </Field>
              </div>

              <Field label="Short Description">
                <textarea
                  rows={2}
                  className={INPUT_CLASS}
                  value={activePatch.shortDescription ?? selectedBase.shortDescription}
                  onChange={(e) =>
                    updateProjectPatch(selectedBase.slug, { shortDescription: e.target.value })
                  }
                />
              </Field>

              <Field label="Technologies" hint="Comma separated">
                <input
                  type="text"
                  className={INPUT_CLASS}
                  value={(activePatch.technologies ?? selectedBase.technologies).join(', ')}
                  onChange={(e) =>
                    updateProjectPatch(selectedBase.slug, {
                      technologies: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />
              </Field>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={hiddenSet.has(selectedBase.slug)}
                    onChange={() => toggleHiddenSlug(selectedBase.slug)}
                  />
                  <span>Hide this project from website</span>
                </label>
              </div>
            </div>
          )}
        </div>

        {/* Custom Added Projects List */}
        {customList.length > 0 && (
          <div className="space-y-2.5">
            <h3 className="text-sm font-bold text-[var(--color-text)]">
              Custom Projects Added ({customList.length})
            </h3>
            {customList.map((proj, idx) => (
              <div
                key={proj.slug}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-4 py-3"
              >
                <div>
                  <div className="text-sm font-bold text-[var(--color-text)]">{proj.title}</div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    /projects/{proj.slug} • {proj.category} • {proj.status}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onChange({
                      ...overrides,
                      projects: {
                        ...projectsOv,
                        custom: customList.filter((_, i) => i !== idx),
                      },
                    })
                  }
                  className="inline-flex items-center gap-1 rounded-full border border-red-300 bg-white/80 px-3 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Remove</span>
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Add New Project Form */}
        <form
          onSubmit={handleAddCustomProject}
          className="space-y-3 rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-4 sm:p-5"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]">
            <Plus className="h-4 w-4" />
            <span>Add New Project</span>
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Project Title *">
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="e.g. Smart Resume Analyzer"
                value={newProject.title}
                onChange={(e) => setNewProject((p) => ({ ...p, title: e.target.value }))}
              />
            </Field>
            <Field label="Category & Status">
              <div className="grid grid-cols-2 gap-2">
                <select
                  className={INPUT_CLASS}
                  value={newProject.category}
                  onChange={(e) =>
                    setNewProject((p) => ({ ...p, category: e.target.value as ProjectCategory }))
                  }
                >
                  {PROJECT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  className={INPUT_CLASS}
                  value={newProject.status}
                  onChange={(e) =>
                    setNewProject((p) => ({ ...p, status: e.target.value as ProjectStatus }))
                  }
                >
                  {PROJECT_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </Field>
            <Field label="Live Demo URL">
              <input
                type="url"
                className={INPUT_CLASS}
                placeholder="https://..."
                value={newProject.liveUrl || ''}
                onChange={(e) => setNewProject((p) => ({ ...p, liveUrl: e.target.value }))}
              />
            </Field>
            <Field label="GitHub Repo URL">
              <input
                type="url"
                className={INPUT_CLASS}
                placeholder="https://github.com/Ajijars/..."
                value={newProject.githubUrl || ''}
                onChange={(e) => setNewProject((p) => ({ ...p, githubUrl: e.target.value }))}
              />
            </Field>
          </div>
          <Field label="Technologies" hint="Comma separated">
            <input
              type="text"
              className={INPUT_CLASS}
              placeholder="Python, FastAPI, React, Tailwind CSS"
              value={newProjectTechText}
              onChange={(e) => setNewProjectTechText(e.target.value)}
            />
          </Field>
          <Field label="Short Description *">
            <textarea
              rows={2}
              className={INPUT_CLASS}
              placeholder="Concise summary shown on project cards..."
              value={newProject.shortDescription}
              onChange={(e) => setNewProject((p) => ({ ...p, shortDescription: e.target.value }))}
            />
          </Field>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Project to Draft</span>
          </button>
        </form>
      </div>
    );
  }

  if (activeTab === 'skills') {
    const skillsOv = overrides.skills || {};
    const customSkills = skillsOv.custom || [];
    const achOv = overrides.achievements || {};
    const customAch = achOv.custom || [];

    const handleAddSkill = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newSkill.name.trim() || !newSkill.description.trim()) return;
      const id =
        newSkill.name
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '') || `skill-${Date.now()}`;
      onChange({
        ...overrides,
        skills: {
          ...skillsOv,
          custom: [
            ...customSkills,
            {
              ...newSkill,
              id,
              name: newSkill.name.trim(),
              categories: [newSkill.primaryCategory],
              usage: newSkill.usage.trim() || 'Practical project & exploratory workflow.',
            },
          ],
        },
      });
      setNewSkill({
        id: '',
        name: '',
        primaryCategory: 'ai-ml',
        categories: ['ai-ml'],
        iconKey: 'ml',
        description: '',
        usage: '',
        relatedProjectSlugs: [],
      });
    };

    const handleAddAchievement = (e: React.FormEvent) => {
      e.preventDefault();
      if (!newAchievement.title.trim() || !newAchievement.description.trim()) return;
      const id =
        newAchievement.title
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9-]+/g, '-')
          .replace(/^-|-$/g, '') || `cred-${Date.now()}`;
      const categoryTagMap: Record<AchievementCategory, AchievementFilterId> = {
        'Technical Certifications': 'technical',
        'Data Science & Analytics': 'analytics',
        'AI & Machine Learning': 'ai-ml',
        'Competitions & Hackathons': 'achievements',
        'Cloud Computing': 'cloud',
        'Professional Development': 'professional',
      };
      onChange({
        ...overrides,
        achievements: {
          ...achOv,
          custom: [
            {
              ...newAchievement,
              id,
              title: newAchievement.title.trim(),
              issuer: newAchievement.issuer?.trim() || null,
              verificationUrl: newAchievement.verificationUrl?.trim() || null,
              filterTags: [categoryTagMap[newAchievement.category] || 'technical'],
            },
            ...customAch,
          ],
        },
      });
      setNewAchievement({
        id: '',
        title: '',
        type: 'Certification',
        issuer: '',
        issueDate: '2026',
        description: '',
        category: 'Technical Certifications',
        filterTags: ['technical'],
        technologies: [],
        certificateFilePath: null,
        certificateFileType: null,
        certificateId: null,
        verificationUrl: null,
        status: 'Completed',
        featured: false,
      });
    };

    return (
      <div className="space-y-6">
        <p className="text-xs text-[var(--color-text-muted)]">
          Currently tracking {baseSkillsData.length + customSkills.length} skills and{' '}
          {baseAchievementsData.length + customAch.length} achievement/certification records.
        </p>

        {/* Add Custom Skill */}
        <form
          onSubmit={handleAddSkill}
          className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <Plus className="h-4 w-4 text-[var(--color-primary)]" />
            <span>Add New Skill</span>
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Skill Name *">
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="e.g. FastAPI"
                value={newSkill.name}
                onChange={(e) => setNewSkill((s) => ({ ...s, name: e.target.value }))}
              />
            </Field>
            <Field label="Category">
              <select
                className={INPUT_CLASS}
                value={newSkill.primaryCategory}
                onChange={(e) =>
                  setNewSkill((s) => ({
                    ...s,
                    primaryCategory: e.target.value as SkillCategoryId,
                  }))
                }
              >
                {skillCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <Field label="Short Description *">
            <input
              type="text"
              className={INPUT_CLASS}
              placeholder="High-performance Python API framework..."
              value={newSkill.description}
              onChange={(e) => setNewSkill((s) => ({ ...s, description: e.target.value }))}
            />
          </Field>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Skill to Draft</span>
          </button>

          {customSkills.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-2">
              {customSkills.map((skill, idx) => (
                <span
                  key={skill.id}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]"
                >
                  <span>{skill.name}</span>
                  <button
                    type="button"
                    aria-label={`Remove ${skill.name}`}
                    onClick={() =>
                      onChange({
                        ...overrides,
                        skills: {
                          ...skillsOv,
                          custom: customSkills.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="text-red-600 hover:text-red-800"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          )}
        </form>

        {/* Add Custom Achievement / Certification */}
        <form
          onSubmit={handleAddAchievement}
          className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4"
        >
          <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <Plus className="h-4 w-4 text-[var(--color-primary)]" />
            <span>Add New Achievement or Certification</span>
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Title *">
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="e.g. AWS Cloud Practitioner"
                value={newAchievement.title}
                onChange={(e) => setNewAchievement((a) => ({ ...a, title: e.target.value }))}
              />
            </Field>
            <Field label="Issuer">
              <input
                type="text"
                className={INPUT_CLASS}
                placeholder="e.g. Amazon Web Services / Coursera"
                value={newAchievement.issuer || ''}
                onChange={(e) => setNewAchievement((a) => ({ ...a, issuer: e.target.value }))}
              />
            </Field>
            <Field label="Category">
              <select
                className={INPUT_CLASS}
                value={newAchievement.category}
                onChange={(e) =>
                  setNewAchievement((a) => ({
                    ...a,
                    category: e.target.value as AchievementCategory,
                  }))
                }
              >
                {ACHIEVEMENT_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Status & Year">
              <div className="grid grid-cols-2 gap-2">
                <select
                  className={INPUT_CLASS}
                  value={newAchievement.status}
                  onChange={(e) =>
                    setNewAchievement((a) => ({
                      ...a,
                      status: e.target.value as CredentialStatus,
                    }))
                  }
                >
                  {CREDENTIAL_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  className={INPUT_CLASS}
                  placeholder="2026"
                  value={newAchievement.issueDate || ''}
                  onChange={(e) =>
                    setNewAchievement((a) => ({ ...a, issueDate: e.target.value }))
                  }
                />
              </div>
            </Field>
          </div>
          <Field label="Verification URL (Optional)">
            <input
              type="url"
              className={INPUT_CLASS}
              placeholder="https://..."
              value={newAchievement.verificationUrl || ''}
              onChange={(e) =>
                setNewAchievement((a) => ({ ...a, verificationUrl: e.target.value }))
              }
            />
          </Field>
          <Field label="Description *">
            <textarea
              rows={2}
              className={INPUT_CLASS}
              placeholder="Verified completion summary..."
              value={newAchievement.description}
              onChange={(e) =>
                setNewAchievement((a) => ({ ...a, description: e.target.value }))
              }
            />
          </Field>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add Achievement to Draft</span>
          </button>

          {customAch.length > 0 && (
            <div className="space-y-2 pt-2">
              {customAch.map((item, idx) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between rounded-xl border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-2 text-xs"
                >
                  <span className="font-semibold text-[var(--color-text)]">{item.title}</span>
                  <button
                    type="button"
                    onClick={() =>
                      onChange({
                        ...overrides,
                        achievements: {
                          ...achOv,
                          custom: customAch.filter((_, i) => i !== idx),
                        },
                      })
                    }
                    className="font-semibold text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </form>
      </div>
    );
  }

  // Raw JSON Inspector / Reset
  const formattedJson = jsonText || JSON.stringify(overrides, null, 2);
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className={LABEL_CLASS}>
          Raw <code className="font-mono">src/data/overrides.json</code> Payload
        </p>
        <button
          type="button"
          onClick={() => {
            onChange({});
            setJsonText('{}');
            setJsonError(null);
          }}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-red-400 hover:text-red-600"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reset All Overrides</span>
        </button>
      </div>
      <textarea
        rows={14}
        className={`${INPUT_CLASS} font-mono text-xs`}
        value={formattedJson}
        onChange={(e) => {
          setJsonText(e.target.value);
          try {
            const parsed = JSON.parse(e.target.value);
            if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
              setJsonError('Root JSON value must be an object.');
              return;
            }
            setJsonError(null);
            onChange(parsed as PortfolioOverrides);
          } catch {
            setJsonError('Invalid JSON syntax.');
          }
        }}
      />
      {jsonError && <p className="text-xs font-medium text-red-600">{jsonError}</p>}
    </div>
  );
};
