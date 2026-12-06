import React, { useMemo, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Award,
  FileUp,
  Loader2,
  Plus,
  RotateCcw,
} from 'lucide-react';
import {
  baseProjectsData,
  type ProjectCategory,
  type ProjectStatus,
  type ProjectThumbnailVariant,
} from '../../data/projects';
import {
  baseSkillsData,
  type SkillCategoryId,
  skillCategories,
  type SkillFamiliarity,
  type SkillItem,
} from '../../data/skills';
import {
  type AchievementCategory,
  type AchievementFilterId,
  baseAchievementsData,
  type CredentialRecord,
  type CredentialStatus,
} from '../../data/achievements';
import type { CustomProjectInput, PortfolioOverrides } from '../../data/overrides';
import { ConfirmActionButton, Field, INPUT_CLASS, moveOrderItem } from './AdminPrimitives';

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

const PROJECT_THUMBS: ProjectThumbnailVariant[] = [
  'vyapaar',
  'eurekax',
  'aqi',
  'movie',
  'travel',
  'mentor',
  'queue',
  'pollution',
  'marketplace',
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

const SKILL_FAMILIARITY: SkillFamiliarity[] = [
  'Working Knowledge',
  'Practicing',
  'Familiar',
  'Learning',
];

function splitCsv(val: string): string[] {
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

function splitLines(val: string): string[] {
  return val
    .split('\n')
    .map((s) => s.trim())
    .filter(Boolean);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const AdminProjectsTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ overrides, onChange }) => {
  const projSection = overrides.projects || {};
  const hiddenSlugs = new Set(projSection.hiddenSlugs || []);
  const customList = projSection.custom || [];
  const baseOverridesMap = projSection.overrides || {};

  const activeProjects = useMemo(() => {
    const visibleBase = baseProjectsData
      .filter((p) => !hiddenSlugs.has(p.slug))
      .map((p) => {
        const patch = baseOverridesMap[p.slug];
        return {
          slug: p.slug,
          title: patch?.title ?? p.title,
          category: patch?.category ?? p.category,
          status: patch?.status ?? p.status,
          shortDescription: patch?.shortDescription ?? p.shortDescription,
          technologies: patch?.technologies ?? p.technologies,
          featuredOnHome: patch?.featuredOnHome ?? p.featuredOnHome,
          spotlight: patch?.spotlight ?? p.spotlight,
          thumbnailVariant: patch?.thumbnailVariant ?? p.thumbnailVariant,
          githubUrl: patch?.githubUrl !== undefined ? patch.githubUrl : p.githubUrl,
          liveUrl: patch?.liveUrl !== undefined ? patch.liveUrl : p.liveUrl,
          overview: patch?.overview ?? p.details.overview,
          problemStatement: patch?.problemStatement ?? p.details.problemStatement,
          proposedSolution: patch?.proposedSolution ?? p.details.proposedSolution,
          keyFeatures: patch?.keyFeatures ?? p.details.keyFeatures,
          architectureSummary: patch?.architectureSummary ?? p.caseStudy.architecture.summary,
          challengesAndLearnings:
            patch?.challengesAndLearnings ?? p.details.challengesAndLearnings,
          isCustom: false,
        };
      });

    const visibleCustom = customList
      .filter((c) => !hiddenSlugs.has(c.slug))
      .map((c) => ({
        slug: c.slug,
        title: c.title,
        category: c.category,
        status: c.status,
        shortDescription: c.shortDescription,
        technologies: c.technologies,
        featuredOnHome: Boolean(c.featuredOnHome),
        spotlight: Boolean(c.spotlight),
        thumbnailVariant: c.thumbnailVariant || 'vyapaar',
        githubUrl: c.githubUrl || null,
        liveUrl: c.liveUrl || null,
        overview: c.overview || c.shortDescription,
        problemStatement: c.problemStatement || '',
        proposedSolution: c.proposedSolution || '',
        keyFeatures: c.keyFeatures || [],
        architectureSummary: c.architectureSummary || '',
        challengesAndLearnings: c.challengesAndLearnings || [],
        isCustom: true,
      }));

    const combined = [...visibleCustom, ...visibleBase];
    if (projSection.order && projSection.order.length > 0) {
      const orderMap = new Map(projSection.order.map((s, idx) => [s, idx]));
      return [...combined].sort((a, b) => {
        const ia = orderMap.get(a.slug) ?? Number.MAX_SAFE_INTEGER;
        const ib = orderMap.get(b.slug) ?? Number.MAX_SAFE_INTEGER;
        return ia - ib;
      });
    }
    return combined;
  }, [projSection, customList, baseOverridesMap]);

  const [selectedSlug, setSelectedSlug] = useState<string>(activeProjects[0]?.slug || '');
  const current =
    activeProjects.find((p) => p.slug === selectedSlug) || activeProjects[0] || null;

  const [newProject, setNewProject] = useState<CustomProjectInput>({
    slug: '',
    title: '',
    shortDescription: '',
    category: 'AI / ML',
    technologies: [],
    status: 'Completed',
    thumbnailVariant: 'vyapaar',
    githubUrl: '',
    liveUrl: '',
    featuredOnHome: true,
    overview: '',
    problemStatement: '',
    proposedSolution: '',
    keyFeatures: [],
  });
  const [newProjError, setNewProjError] = useState<string | null>(null);

  const updateSelected = (patch: Partial<CustomProjectInput>) => {
    if (!current) return;
    if (current.isCustom) {
      onChange({
        ...overrides,
        projects: {
          ...projSection,
          custom: customList.map((c) => (c.slug === current.slug ? { ...c, ...patch } : c)),
        },
      });
    } else {
      onChange({
        ...overrides,
        projects: {
          ...projSection,
          overrides: {
            ...baseOverridesMap,
            [current.slug]: {
              ...baseOverridesMap[current.slug],
              ...patch,
            },
          },
        },
      });
    }
  };

  const handleReorder = (slug: string, dir: 'up' | 'down') => {
    const currentOrder = activeProjects.map((p) => p.slug);
    const nextOrder = moveOrderItem(currentOrder, slug, dir);
    onChange({
      ...overrides,
      projects: { ...projSection, order: nextOrder },
    });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Ordered Project Directory */}
        <div className="space-y-2.5 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-[var(--color-text)]">
              Portfolio Projects ({activeProjects.length})
            </h3>
            <span className="text-[11px] text-[var(--color-text-muted)]">Select or reorder</span>
          </div>
          <div className="max-h-[480px] space-y-2 overflow-y-auto pr-1">
            {activeProjects.map((proj, idx) => {
              const isSelected = proj.slug === current?.slug;
              return (
                <div
                  key={proj.slug}
                  className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition-colors ${
                    isSelected
                      ? 'border-[var(--color-primary)] bg-[var(--color-mint-soft)]'
                      : 'border-[var(--color-border)] bg-[var(--color-section-bg)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedSlug(proj.slug)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="truncate text-xs font-bold text-[var(--color-text)]">
                        {proj.title}
                      </span>
                      {proj.isCustom && (
                        <span className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">
                          Custom
                        </span>
                      )}
                    </div>
                    <div className="text-[11px] text-[var(--color-text-muted)]">
                      {proj.category} • {proj.status}
                    </div>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => handleReorder(proj.slug, 'up')}
                      aria-label={`Move ${proj.title} up`}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-[var(--color-text-secondary)] disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === activeProjects.length - 1}
                      onClick={() => handleReorder(proj.slug, 'down')}
                      aria-label={`Move ${proj.title} down`}
                      className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] p-1 text-[var(--color-text-secondary)] disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Selected Project Editor */}
        <div className="lg:col-span-7">
          {current ? (
            <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-[var(--color-text)]">
                    Edit: {current.title}
                  </h3>
                  <p className="font-mono text-[11px] text-[var(--color-text-muted)]">
                    /projects/{current.slug}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {!current.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextMap = { ...baseOverridesMap };
                        delete nextMap[current.slug];
                        onChange({
                          ...overrides,
                          projects: { ...projSection, overrides: nextMap },
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset Base</span>
                    </button>
                  )}
                  <ConfirmActionButton
                    label={current.isCustom ? 'Delete Project' : 'Hide Project'}
                    confirmLabel={current.isCustom ? 'Confirm Delete?' : 'Confirm Hide?'}
                    onConfirm={() => {
                      if (current.isCustom) {
                        onChange({
                          ...overrides,
                          projects: {
                            ...projSection,
                            custom: customList.filter((c) => c.slug !== current.slug),
                          },
                        });
                      } else {
                        onChange({
                          ...overrides,
                          projects: {
                            ...projSection,
                            hiddenSlugs: [...new Set([...(projSection.hiddenSlugs || []), current.slug])],
                          },
                        });
                      }
                      const remaining = activeProjects.filter((p) => p.slug !== current.slug);
                      setSelectedSlug(remaining[0]?.slug || '');
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-3.5 sm:grid-cols-2">
                <Field label="Title">
                  <input
                    type="text"
                    value={current.title}
                    onChange={(e) => updateSelected({ title: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Status">
                  <select
                    value={current.status}
                    onChange={(e) => updateSelected({ status: e.target.value as ProjectStatus })}
                    className={INPUT_CLASS}
                  >
                    {PROJECT_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Category">
                  <select
                    value={current.category}
                    onChange={(e) => updateSelected({ category: e.target.value as ProjectCategory })}
                    className={INPUT_CLASS}
                  >
                    {PROJECT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Card Visual Theme">
                  <select
                    value={current.thumbnailVariant}
                    onChange={(e) =>
                      updateSelected({ thumbnailVariant: e.target.value as ProjectThumbnailVariant })
                    }
                    className={INPUT_CLASS}
                  >
                    {PROJECT_THUMBS.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="GitHub Repo URL">
                  <input
                    type="url"
                    value={current.githubUrl || ''}
                    onChange={(e) => updateSelected({ githubUrl: e.target.value.trim() || null })}
                    placeholder="https://github.com/..."
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Live Demo URL">
                  <input
                    type="url"
                    value={current.liveUrl || ''}
                    onChange={(e) => updateSelected({ liveUrl: e.target.value.trim() || null })}
                    placeholder="https://..."
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>

              <Field label="Technologies" hint="Comma separated">
                <input
                  type="text"
                  value={current.technologies.join(', ')}
                  onChange={(e) => updateSelected({ technologies: splitCsv(e.target.value) })}
                  className={INPUT_CLASS}
                />
              </Field>

              <Field label="Short Card Description">
                <textarea
                  rows={2}
                  value={current.shortDescription}
                  onChange={(e) => updateSelected({ shortDescription: e.target.value })}
                  className={INPUT_CLASS}
                />
              </Field>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Problem Statement">
                  <textarea
                    rows={2}
                    value={current.problemStatement}
                    onChange={(e) => updateSelected({ problemStatement: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Proposed Solution">
                  <textarea
                    rows={2}
                    value={current.proposedSolution}
                    onChange={(e) => updateSelected({ proposedSolution: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Key Features" hint="One per line">
                  <textarea
                    rows={3}
                    value={current.keyFeatures.join('\n')}
                    onChange={(e) => updateSelected({ keyFeatures: splitLines(e.target.value) })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Architecture / Challenges" hint="Architecture summary">
                  <textarea
                    rows={3}
                    value={current.architectureSummary}
                    onChange={(e) => updateSelected({ architectureSummary: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap gap-5 pt-1 text-xs">
                <label className="flex items-center gap-2 font-semibold text-[var(--color-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={current.featuredOnHome}
                    onChange={(e) => updateSelected({ featuredOnHome: e.target.checked })}
                  />
                  <span>Featured Flag</span>
                </label>
                <label className="flex items-center gap-2 font-semibold text-[var(--color-text-secondary)]">
                  <input
                    type="checkbox"
                    checked={current.spotlight}
                    onChange={(e) => updateSelected({ spotlight: e.target.checked })}
                  />
                  <span>Spotlight Banner on /projects</span>
                </label>
              </div>
            </div>
          ) : (
            <div className="rounded-2xl border border-[var(--color-border)] p-8 text-center text-xs text-[var(--color-text-muted)]">
              No active projects visible. Add a project below or restore hidden projects.
            </div>
          )}
        </div>
      </div>

      {/* Add New Project Card */}
      <div className="space-y-4 rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)]/35 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]">
          <Plus className="h-4 w-4" />
          <span>Add New Project Case Study</span>
        </h3>
        {newProjError && (
          <div className="rounded-xl border border-red-300 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
            {newProjError}
          </div>
        )}
        <div className="grid gap-3.5 sm:grid-cols-3">
          <Field label="Project Title *">
            <input
              type="text"
              value={newProject.title}
              onChange={(e) => {
                const title = e.target.value;
                setNewProject((prev) => ({
                  ...prev,
                  title,
                  slug: prev.slug || slugify(title),
                }));
              }}
              placeholder="e.g. Sales Forecasting Engine"
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="URL Slug *" hint="Lowercase kebab-case">
            <input
              type="text"
              value={newProject.slug}
              onChange={(e) => setNewProject({ ...newProject, slug: slugify(e.target.value) })}
              placeholder="sales-forecasting-engine"
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Category">
            <select
              value={newProject.category}
              onChange={(e) =>
                setNewProject({ ...newProject, category: e.target.value as ProjectCategory })
              }
              className={INPUT_CLASS}
            >
              {PROJECT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select
              value={newProject.status}
              onChange={(e) =>
                setNewProject({ ...newProject, status: e.target.value as ProjectStatus })
              }
              className={INPUT_CLASS}
            >
              {PROJECT_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="GitHub URL">
            <input
              type="url"
              value={newProject.githubUrl || ''}
              onChange={(e) => setNewProject({ ...newProject, githubUrl: e.target.value })}
              placeholder="https://github.com/..."
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Live Demo URL">
            <input
              type="url"
              value={newProject.liveUrl || ''}
              onChange={(e) => setNewProject({ ...newProject, liveUrl: e.target.value })}
              placeholder="https://..."
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="Technologies" hint="Comma separated">
          <input
            type="text"
            value={newProject.technologies.join(', ')}
            onChange={(e) =>
              setNewProject({ ...newProject, technologies: splitCsv(e.target.value) })
            }
            placeholder="Python, Scikit-learn, FastAPI"
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Summary Description *">
          <textarea
            rows={2}
            value={newProject.shortDescription}
            onChange={(e) => setNewProject({ ...newProject, shortDescription: e.target.value })}
            placeholder="Concise description of what it solves..."
            className={INPUT_CLASS}
          />
        </Field>
        <button
          type="button"
          onClick={() => {
            setNewProjError(null);
            const cleanSlug = slugify(newProject.slug || newProject.title);
            if (!newProject.title.trim() || !newProject.shortDescription.trim() || !cleanSlug) {
              setNewProjError('Title, URL slug, and summary description are required.');
              return;
            }
            const exists = [...baseProjectsData, ...customList].some((p) => p.slug === cleanSlug);
            if (exists) {
              setNewProjError(`A project with slug "${cleanSlug}" already exists. Choose a unique slug.`);
              return;
            }
            const entry: CustomProjectInput = { ...newProject, slug: cleanSlug };
            onChange({
              ...overrides,
              projects: {
                ...projSection,
                custom: [entry, ...customList],
              },
            });
            setSelectedSlug(cleanSlug);
            setNewProject({
              slug: '',
              title: '',
              shortDescription: '',
              category: 'AI / ML',
              technologies: [],
              status: 'Completed',
              thumbnailVariant: 'vyapaar',
              githubUrl: '',
              liveUrl: '',
              featuredOnHome: true,
              overview: '',
              problemStatement: '',
              proposedSolution: '',
              keyFeatures: [],
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-5 py-2 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Project to Draft</span>
        </button>
      </div>
    </div>
  );
};

export const AdminSkillsTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ overrides, onChange }) => {
  const skillsSection = overrides.skills || {};
  const hiddenIds = new Set(skillsSection.hiddenIds || []);
  const customSkills = skillsSection.custom || [];
  const baseMap = skillsSection.overrides || {};

  const activeSkills = useMemo(() => {
    const baseMerged = baseSkillsData
      .filter((s) => !hiddenIds.has(s.id))
      .map((s) => ({
        ...s,
        ...(baseMap[s.id] || {}),
        isCustom: false,
      }));
    const customMerged = customSkills
      .filter((s) => !hiddenIds.has(s.id))
      .map((s) => ({ ...s, isCustom: true }));
    const combined = [...baseMerged, ...customMerged];
    if (skillsSection.order && skillsSection.order.length > 0) {
      const orderMap = new Map(skillsSection.order.map((id, idx) => [id, idx]));
      return [...combined].sort((a, b) => {
        const ia = orderMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
        const ib = orderMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
        return ia - ib;
      });
    }
    return combined;
  }, [skillsSection, customSkills, baseMap]);

  const [selectedId, setSelectedId] = useState<string>(activeSkills[0]?.id || '');
  const current = activeSkills.find((s) => s.id === selectedId) || activeSkills[0] || null;

  const [newSkill, setNewSkill] = useState<SkillItem>({
    id: '',
    name: '',
    primaryCategory: 'ai-ml',
    categories: ['ai-ml'],
    iconKey: 'brain',
    description: '',
    usage: '',
    familiarity: 'Practicing',
    relatedProjectSlugs: [],
  });

  const updateSelected = (patch: Partial<SkillItem>) => {
    if (!current) return;
    if (current.isCustom) {
      onChange({
        ...overrides,
        skills: {
          ...skillsSection,
          custom: customSkills.map((s) => (s.id === current.id ? { ...s, ...patch } : s)),
        },
      });
    } else {
      onChange({
        ...overrides,
        skills: {
          ...skillsSection,
          overrides: {
            ...baseMap,
            [current.id]: { ...baseMap[current.id], ...patch },
          },
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          <h3 className="text-sm font-bold text-[var(--color-text)]">
            Technical Skills ({activeSkills.length})
          </h3>
          <div className="max-h-[420px] space-y-1.5 overflow-y-auto pr-1">
            {activeSkills.map((sk, idx) => {
              const isSelected = sk.id === current?.id;
              return (
                <div
                  key={sk.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                    isSelected
                      ? 'border-[var(--color-primary)] bg-[var(--color-mint-soft)]'
                      : 'border-[var(--color-border)] bg-[var(--color-section-bg)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(sk.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-bold text-[var(--color-text)]">
                      {sk.name}
                    </div>
                    <div className="text-[10px] text-[var(--color-text-muted)]">
                      {sk.primaryCategory} • {sk.learningStatus || sk.familiarity || 'Practicing'}
                    </div>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onChange({
                          ...overrides,
                          skills: {
                            ...skillsSection,
                            order: moveOrderItem(
                              activeSkills.map((s) => s.id),
                              sk.id,
                              'up',
                            ),
                          },
                        })
                      }
                      aria-label={`Move ${sk.name} up`}
                      className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-1 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === activeSkills.length - 1}
                      onClick={() =>
                        onChange({
                          ...overrides,
                          skills: {
                            ...skillsSection,
                            order: moveOrderItem(
                              activeSkills.map((s) => s.id),
                              sk.id,
                              'down',
                            ),
                          },
                        })
                      }
                      aria-label={`Move ${sk.name} down`}
                      className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-1 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          {current && (
            <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--color-text)]">
                  Edit Skill: {current.name}
                </h3>
                <div className="flex items-center gap-2">
                  {!current.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextMap = { ...baseMap };
                        delete nextMap[current.id];
                        onChange({ ...overrides, skills: { ...skillsSection, overrides: nextMap } });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  )}
                  <ConfirmActionButton
                    label={current.isCustom ? 'Delete' : 'Hide'}
                    confirmLabel="Confirm?"
                    onConfirm={() => {
                      if (current.isCustom) {
                        onChange({
                          ...overrides,
                          skills: {
                            ...skillsSection,
                            custom: customSkills.filter((s) => s.id !== current.id),
                          },
                        });
                      } else {
                        onChange({
                          ...overrides,
                          skills: {
                            ...skillsSection,
                            hiddenIds: [...new Set([...(skillsSection.hiddenIds || []), current.id])],
                          },
                        });
                      }
                      setSelectedId(activeSkills.find((s) => s.id !== current.id)?.id || '');
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Skill Name">
                  <input
                    type="text"
                    value={current.name}
                    onChange={(e) => updateSelected({ name: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Primary Category">
                  <select
                    value={current.primaryCategory}
                    onChange={(e) =>
                      updateSelected({
                        primaryCategory: e.target.value as SkillCategoryId,
                        categories: [e.target.value as SkillCategoryId],
                      })
                    }
                    className={INPUT_CLASS}
                  >
                    {skillCategories.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.title}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Familiarity Stage" hint="Qualitative, no percentage">
                  <select
                    value={current.familiarity || 'Practicing'}
                    onChange={(e) =>
                      updateSelected({ familiarity: e.target.value as SkillFamiliarity })
                    }
                    className={INPUT_CLASS}
                  >
                    {SKILL_FAMILIARITY.map((f) => (
                      <option key={f} value={f}>
                        {f}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Learning Tag" hint="Optional (e.g. Currently Exploring)">
                  <input
                    type="text"
                    value={current.learningStatus || ''}
                    onChange={(e) =>
                      updateSelected({ learningStatus: e.target.value || undefined })
                    }
                    placeholder="Currently Exploring"
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>
              <Field label="Description">
                <textarea
                  rows={2}
                  value={current.description}
                  onChange={(e) => updateSelected({ description: e.target.value })}
                  className={INPUT_CLASS}
                />
              </Field>
              <Field label="How Used in Portfolio">
                <input
                  type="text"
                  value={current.usage}
                  onChange={(e) => updateSelected({ usage: e.target.value })}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
          )}
        </div>
      </div>

      {/* Add Custom Skill */}
      <div className="space-y-4 rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)]/35 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]">
          <Plus className="h-4 w-4" />
          <span>Add New Skill</span>
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Skill Name *">
            <input
              type="text"
              value={newSkill.name}
              onChange={(e) => setNewSkill({ ...newSkill, name: e.target.value })}
              placeholder="e.g. Apache Airflow"
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Category">
            <select
              value={newSkill.primaryCategory}
              onChange={(e) =>
                setNewSkill({
                  ...newSkill,
                  primaryCategory: e.target.value as SkillCategoryId,
                  categories: [e.target.value as SkillCategoryId],
                })
              }
              className={INPUT_CLASS}
            >
              {skillCategories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.title}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Usage Context">
            <input
              type="text"
              value={newSkill.usage}
              onChange={(e) => setNewSkill({ ...newSkill, usage: e.target.value })}
              placeholder="ETL pipeline orchestration"
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="Description *">
          <input
            type="text"
            value={newSkill.description}
            onChange={(e) => setNewSkill({ ...newSkill, description: e.target.value })}
            placeholder="Concise description of usage..."
            className={INPUT_CLASS}
          />
        </Field>
        <button
          type="button"
          onClick={() => {
            if (!newSkill.name.trim() || !newSkill.description.trim()) return;
            const id = slugify(newSkill.name) || `skill-${Date.now()}`;
            onChange({
              ...overrides,
              skills: {
                ...skillsSection,
                custom: [{ ...newSkill, id }, ...customSkills],
              },
            });
            setSelectedId(id);
            setNewSkill({
              id: '',
              name: '',
              primaryCategory: 'ai-ml',
              categories: ['ai-ml'],
              iconKey: 'brain',
              description: '',
              usage: '',
              familiarity: 'Practicing',
              relatedProjectSlugs: [],
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Skill to Draft</span>
        </button>
      </div>
    </div>
  );
};

export const AdminAchievementsTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
  onUploadCertificate: (file: File) => Promise<{ filePath: string; fileType: 'image' | 'pdf' } | null>;
  isUploadingCert: boolean;
}> = ({ overrides, onChange, onUploadCertificate, isUploadingCert }) => {
  const achSection = overrides.achievements || {};
  const hiddenIds = new Set(achSection.hiddenIds || []);
  const customList = achSection.custom || [];
  const baseMap = achSection.overrides || {};

  const activeRecords = useMemo(() => {
    const baseMerged = baseAchievementsData
      .filter((a) => !hiddenIds.has(a.id))
      .map((a) => ({
        ...a,
        ...(baseMap[a.id] || {}),
        isCustom: false,
      }));
    const customMerged = customList
      .filter((a) => !hiddenIds.has(a.id))
      .map((a) => ({ ...a, isCustom: true }));
    const combined = [...customMerged, ...baseMerged];
    if (achSection.order && achSection.order.length > 0) {
      const orderMap = new Map(achSection.order.map((id, idx) => [id, idx]));
      return [...combined].sort((a, b) => {
        const ia = orderMap.get(a.id) ?? Number.MAX_SAFE_INTEGER;
        const ib = orderMap.get(b.id) ?? Number.MAX_SAFE_INTEGER;
        return ia - ib;
      });
    }
    return combined;
  }, [achSection, customList, baseMap]);

  const [selectedId, setSelectedId] = useState<string>(activeRecords[0]?.id || '');
  const current = activeRecords.find((a) => a.id === selectedId) || activeRecords[0] || null;

  const [newAch, setNewAch] = useState<CredentialRecord>({
    id: '',
    title: '',
    type: 'Certification',
    issuer: '',
    issueDate: '',
    description: '',
    category: 'Technical Certifications',
    filterTags: ['technical'],
    technologies: [],
    certificateFilePath: null,
    certificateFileType: null,
    certificateId: null,
    verificationUrl: null,
    status: 'Completed',
  });

  const updateSelected = (patch: Partial<CredentialRecord>) => {
    if (!current) return;
    if (current.isCustom) {
      onChange({
        ...overrides,
        achievements: {
          ...achSection,
          custom: customList.map((a) => (a.id === current.id ? { ...a, ...patch } : a)),
        },
      });
    } else {
      onChange({
        ...overrides,
        achievements: {
          ...achSection,
          overrides: {
            ...baseMap,
            [current.id]: { ...baseMap[current.id], ...patch },
          },
        },
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-2.5 lg:col-span-5">
          <h3 className="text-sm font-bold text-[var(--color-text)]">
            Achievements &amp; Certifications ({activeRecords.length})
          </h3>
          <div className="max-h-[440px] space-y-1.5 overflow-y-auto pr-1">
            {activeRecords.map((rec, idx) => {
              const isSelected = rec.id === current?.id;
              return (
                <div
                  key={rec.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border p-2.5 ${
                    isSelected
                      ? 'border-[var(--color-primary)] bg-[var(--color-mint-soft)]'
                      : 'border-[var(--color-border)] bg-[var(--color-section-bg)]'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(rec.id)}
                    className="min-w-0 flex-1 text-left"
                  >
                    <div className="truncate text-xs font-bold text-[var(--color-text)]">
                      {rec.title}
                    </div>
                    <div className="text-[10px] text-[var(--color-text-muted)]">
                      {rec.issuer || rec.type} • {rec.status}
                    </div>
                  </button>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() =>
                        onChange({
                          ...overrides,
                          achievements: {
                            ...achSection,
                            order: moveOrderItem(
                              activeRecords.map((r) => r.id),
                              rec.id,
                              'up',
                            ),
                          },
                        })
                      }
                      aria-label={`Move ${rec.title} up`}
                      className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-1 disabled:opacity-30"
                    >
                      <ArrowUp className="h-3 w-3" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === activeRecords.length - 1}
                      onClick={() =>
                        onChange({
                          ...overrides,
                          achievements: {
                            ...achSection,
                            order: moveOrderItem(
                              activeRecords.map((r) => r.id),
                              rec.id,
                              'down',
                            ),
                          },
                        })
                      }
                      aria-label={`Move ${rec.title} down`}
                      className="rounded border border-[var(--color-border)] bg-[var(--color-surface)] p-1 disabled:opacity-30"
                    >
                      <ArrowDown className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-7">
          {current && (
            <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[var(--color-text)]">
                  Edit: {current.title}
                </h3>
                <div className="flex items-center gap-2">
                  {!current.isCustom && (
                    <button
                      type="button"
                      onClick={() => {
                        const nextMap = { ...baseMap };
                        delete nextMap[current.id];
                        onChange({
                          ...overrides,
                          achievements: { ...achSection, overrides: nextMap },
                        });
                      }}
                      className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)]"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Reset</span>
                    </button>
                  )}
                  <ConfirmActionButton
                    label={current.isCustom ? 'Delete' : 'Hide'}
                    confirmLabel="Confirm?"
                    onConfirm={() => {
                      if (current.isCustom) {
                        onChange({
                          ...overrides,
                          achievements: {
                            ...achSection,
                            custom: customList.filter((a) => a.id !== current.id),
                          },
                        });
                      } else {
                        onChange({
                          ...overrides,
                          achievements: {
                            ...achSection,
                            hiddenIds: [...new Set([...(achSection.hiddenIds || []), current.id])],
                          },
                        });
                      }
                      setSelectedId(activeRecords.find((a) => a.id !== current.id)?.id || '');
                    }}
                  />
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <Field label="Title">
                  <input
                    type="text"
                    value={current.title}
                    onChange={(e) => updateSelected({ title: e.target.value })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Issuer / Organization">
                  <input
                    type="text"
                    value={current.issuer || ''}
                    onChange={(e) => updateSelected({ issuer: e.target.value || null })}
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Category">
                  <select
                    value={current.category}
                    onChange={(e) =>
                      updateSelected({ category: e.target.value as AchievementCategory })
                    }
                    className={INPUT_CLASS}
                  >
                    {ACHIEVEMENT_CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Status">
                  <select
                    value={current.status}
                    onChange={(e) =>
                      updateSelected({ status: e.target.value as CredentialStatus })
                    }
                    className={INPUT_CLASS}
                  >
                    {CREDENTIAL_STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                </Field>
                <Field label="Date / Year">
                  <input
                    type="text"
                    value={current.issueDate || ''}
                    onChange={(e) => updateSelected({ issueDate: e.target.value || null })}
                    placeholder="2026"
                    className={INPUT_CLASS}
                  />
                </Field>
                <Field label="Verification URL">
                  <input
                    type="url"
                    value={current.verificationUrl || ''}
                    onChange={(e) => updateSelected({ verificationUrl: e.target.value || null })}
                    placeholder="https://coursera.org/share/..."
                    className={INPUT_CLASS}
                  />
                </Field>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3 text-xs">
                <div>
                  <div className="font-semibold text-[var(--color-text)]">
                    Certificate Asset ({current.certificateFilePath || 'None uploaded'})
                  </div>
                  <div className="text-[11px] text-[var(--color-text-muted)]">
                    PDF, JPG, PNG, or WebP up to 2 MB
                  </div>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-[var(--color-button)] px-3.5 py-1.5 font-semibold text-white hover:bg-[var(--color-button-hover)]">
                  {isUploadingCert ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileUp className="h-3.5 w-3.5" />
                  )}
                  <span>Upload Certificate</span>
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp"
                    disabled={isUploadingCert}
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      e.target.value = '';
                      if (!f) return;
                      const uploaded = await onUploadCertificate(f);
                      if (uploaded) {
                        updateSelected({
                          certificateFilePath: uploaded.filePath,
                          certificateFileType: uploaded.fileType,
                        });
                      }
                    }}
                    className="hidden"
                  />
                </label>
              </div>

              <Field label="Description">
                <textarea
                  rows={2}
                  value={current.description}
                  onChange={(e) => updateSelected({ description: e.target.value })}
                  className={INPUT_CLASS}
                />
              </Field>
            </div>
          )}
        </div>
      </div>

      {/* Add Achievement / Certification */}
      <div className="space-y-4 rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)]/35 p-5">
        <h3 className="flex items-center gap-2 text-sm font-bold text-[var(--color-primary)]">
          <Award className="h-4 w-4" />
          <span>Add Achievement or Certification</span>
        </h3>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Title *">
            <input
              type="text"
              value={newAch.title}
              onChange={(e) => setNewAch({ ...newAch, title: e.target.value })}
              placeholder="e.g. Google Data Analytics"
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Issuer / Organization">
            <input
              type="text"
              value={newAch.issuer || ''}
              onChange={(e) => setNewAch({ ...newAch, issuer: e.target.value })}
              placeholder="Coursera / Google"
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Status">
            <select
              value={newAch.status}
              onChange={(e) =>
                setNewAch({ ...newAch, status: e.target.value as CredentialStatus })
              }
              className={INPUT_CLASS}
            >
              {CREDENTIAL_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Category">
            <select
              value={newAch.category}
              onChange={(e) =>
                setNewAch({ ...newAch, category: e.target.value as AchievementCategory })
              }
              className={INPUT_CLASS}
            >
              {ACHIEVEMENT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Date / Year">
            <input
              type="text"
              value={newAch.issueDate || ''}
              onChange={(e) => setNewAch({ ...newAch, issueDate: e.target.value })}
              placeholder="2026"
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Verification URL">
            <input
              type="url"
              value={newAch.verificationUrl || ''}
              onChange={(e) => setNewAch({ ...newAch, verificationUrl: e.target.value })}
              placeholder="https://..."
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="Description *">
          <textarea
            rows={2}
            value={newAch.description}
            onChange={(e) => setNewAch({ ...newAch, description: e.target.value })}
            placeholder="Details about achievement or credential..."
            className={INPUT_CLASS}
          />
        </Field>
        <button
          type="button"
          onClick={() => {
            if (!newAch.title.trim() || !newAch.description.trim()) return;
            const tagMap: Record<AchievementCategory, AchievementFilterId> = {
              'Technical Certifications': 'technical',
              'Data Science & Analytics': 'analytics',
              'AI & Machine Learning': 'ai-ml',
              'Competitions & Hackathons': 'achievements',
              'Cloud Computing': 'cloud',
              'Professional Development': 'professional',
            };
            const id = slugify(newAch.title) || `cred-${Date.now()}`;
            onChange({
              ...overrides,
              achievements: {
                ...achSection,
                custom: [
                  {
                    ...newAch,
                    id,
                    filterTags: [tagMap[newAch.category]],
                  },
                  ...customList,
                ],
              },
            });
            setSelectedId(id);
            setNewAch({
              id: '',
              title: '',
              type: 'Certification',
              issuer: '',
              issueDate: '',
              description: '',
              category: 'Technical Certifications',
              filterTags: ['technical'],
              technologies: [],
              certificateFilePath: null,
              certificateFileType: null,
              certificateId: null,
              verificationUrl: null,
              status: 'Completed',
            });
          }}
          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
        >
          <Plus className="h-3.5 w-3.5" />
          <span>Add Achievement to Draft</span>
        </button>
      </div>
    </div>
  );
};
