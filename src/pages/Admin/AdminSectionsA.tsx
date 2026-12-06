import React from 'react';
import {
  Award,
  Briefcase,
  CheckCircle2,
  FolderGit2,
  Globe,
  ShieldCheck,
  Sparkles,
  User,
} from 'lucide-react';
import { baseProfile, type AvatarPosition } from '../../data/profile';
import { baseAboutData } from '../../data/about';
import { baseProjectsData } from '../../data/projects';
import { baseSkillsData } from '../../data/skills';
import { baseAchievementsData } from '../../data/achievements';
import { baseExperienceData } from '../../data/experience';
import {
  applyAchievementOverrides,
  applyProfileOverrides,
  applyProjectOverrides,
  applySkillOverrides,
  type PortfolioOverrides,
} from '../../data/overrides';
import { Field, INPUT_CLASS } from './AdminPrimitives';
import { PhotoManagerCard } from './PhotoManagerCard';
import type { AdminDiagnosticsInfo, AdminStatusInfo, AdminTabId } from './types';

function splitCsv(val: string): string[] {
  return val
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
}

interface OverviewProps {
  status: AdminStatusInfo;
  diagnostics: AdminDiagnosticsInfo | null;
  overrides: PortfolioOverrides;
  isDirty: boolean;
  onSelectTab: (tab: AdminTabId) => void;
}

export const AdminOverviewTab: React.FC<OverviewProps> = ({
  status,
  diagnostics,
  overrides,
  isDirty,
  onSelectTab,
}) => {
  const effectiveProfile = applyProfileOverrides(baseProfile);
  const projects = applyProjectOverrides(baseProjectsData);
  const skills = applySkillOverrides(baseSkillsData);
  const achievements = applyAchievementOverrides(baseAchievementsData);
  const completedProjects = projects.filter((p) => p.status === 'Completed').length;
  const verifiedProfExp =
    overrides.experience?.professionalExperiences?.length ??
    baseExperienceData.professionalExperiences.length;

  const cards = [
    {
      label: 'Projects',
      value: String(projects.length),
      sub: `${completedProjects} Completed • ${projects.length - completedProjects} Concepts/WIP`,
      icon: FolderGit2,
      tab: 'projects' as AdminTabId,
    },
    {
      label: 'Skills',
      value: String(skills.length),
      sub: 'Across 8 technical categories',
      icon: Sparkles,
      tab: 'skills' as AdminTabId,
    },
    {
      label: 'Achievements & Certs',
      value: String(achievements.length),
      sub: `${achievements.filter((a) => Boolean(a.certificateFilePath)).length} with attached files`,
      icon: Award,
      tab: 'achievements' as AdminTabId,
    },
    {
      label: 'Experience Records',
      value: `${verifiedProfExp} / ${(overrides.experience?.internshipRecords ?? baseExperienceData.internshipRecords).length}`,
      sub: 'Verified Roles / Active Apps',
      icon: Briefcase,
      tab: 'experience' as AdminTabId,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.label}
              type="button"
              onClick={() => onSelectTab(card.tab)}
              className="group rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-4 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)]"
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  {card.label}
                </span>
                <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <div className="mt-2 text-2xl font-extrabold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                {card.value}
              </div>
              <div className="mt-1 text-[11px] text-[var(--color-text-muted)]">{card.sub}</div>
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <User className="h-4 w-4 text-[var(--color-primary)]" />
            <span>Active Identity &amp; Portrait</span>
          </div>
          <div className="text-xs text-[var(--color-text-secondary)] space-y-1">
            <div>
              <strong>Name:</strong> {effectiveProfile.name}
            </div>
            <div>
              <strong>Headline:</strong> {effectiveProfile.headline}
            </div>
            <div>
              <strong>Portrait Mode:</strong>{' '}
              {effectiveProfile.avatarUrl
                ? `Custom Image (${effectiveProfile.avatarUrl})`
                : 'Abstract Developer Canvas (No photo uploaded)'}
            </div>
            <div>
              <strong>Draft State:</strong>{' '}
              {isDirty ? 'Pending uncommitted changes' : 'Synced with latest loaded overrides'}
            </div>
          </div>
          <div className="pt-1 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onSelectTab('profile')}
              className="rounded-full bg-[var(--color-button)] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
            >
              Manage Photo &amp; Profile
            </button>
            <button
              type="button"
              onClick={() => onSelectTab('settings')}
              className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
            >
              Website Settings
            </button>
          </div>
        </div>

        <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5 space-y-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
            <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
            <span>Platform &amp; Security Posture</span>
          </div>
          <div className="space-y-1.5 text-xs text-[var(--color-text-secondary)]">
            <div className="flex items-center gap-2">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${status.security?.usingPasswordHash ? 'text-emerald-600' : 'text-amber-500'}`}
              />
              <span>
                Auth Hash:{' '}
                {status.security?.usingPasswordHash
                  ? 'scrypt salted hash verified'
                  : 'Plaintext env fallback'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2
                className={`h-3.5 w-3.5 ${status.githubConfigured ? 'text-emerald-600' : 'text-amber-500'}`}
              />
              <span>
                GitHub CMS:{' '}
                {status.githubConfigured
                  ? `Connected (${status.githubTarget.owner}/${status.githubTarget.repo})`
                  : 'GITHUB_TOKEN missing'}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Globe className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              <span>
                Integrations: AI {diagnostics?.integrations.aiConfigured ? 'Ready' : 'Key needed'} •
                Contact {diagnostics?.integrations.contactConfigured ? 'Ready' : 'Key needed'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectTab('security')}
            className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
          >
            Open Security &amp; Health Diagnostics
          </button>
        </div>
      </div>
    </div>
  );
};

interface ProfileTabProps {
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
  onUploadPhoto: (base64Jpeg: string, position: AvatarPosition) => Promise<void>;
  onRemovePhoto: () => Promise<void>;
  isBusy: boolean;
}

export const AdminProfileTab: React.FC<ProfileTabProps> = ({
  overrides,
  onChange,
  onUploadPhoto,
  onRemovePhoto,
  isBusy,
}) => {
  const p = overrides.profile || {};
  const setProfile = (patch: Partial<NonNullable<PortfolioOverrides['profile']>>) =>
    onChange({ ...overrides, profile: { ...p, ...patch } });

  return (
    <div className="space-y-6">
      <PhotoManagerCard
        overrides={overrides}
        onChange={onChange}
        onUploadPhoto={onUploadPhoto}
        onRemovePhoto={onRemovePhoto}
        isBusy={isBusy}
      />

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full Name">
          <input
            type="text"
            value={p.name ?? baseProfile.name}
            onChange={(e) => setProfile({ name: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Brand / Navbar Logo Text">
          <input
            type="text"
            value={p.brandLogoText ?? baseProfile.brandLogoText}
            onChange={(e) => setProfile({ brandLogoText: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Headline / Role Focus">
          <input
            type="text"
            value={p.headline ?? baseProfile.headline}
            onChange={(e) => setProfile({ headline: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Sub-Headline">
          <input
            type="text"
            value={p.subHeadline ?? baseProfile.subHeadline}
            onChange={(e) => setProfile({ subHeadline: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Degree">
          <input
            type="text"
            value={p.degree ?? baseProfile.degree}
            onChange={(e) => setProfile({ degree: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Location">
          <input
            type="text"
            value={p.location ?? baseProfile.location}
            onChange={(e) => setProfile({ location: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="College / University">
          <input
            type="text"
            value={p.college ?? baseProfile.college}
            onChange={(e) => setProfile({ college: e.target.value })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Hero Floating Badge" hint="Shown beside portrait frame">
          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              placeholder="Top line (e.g. Data)"
              value={p.heroShowcaseBadge?.top ?? baseProfile.heroShowcaseBadge.top}
              onChange={(e) =>
                setProfile({
                  heroShowcaseBadge: {
                    ...p.heroShowcaseBadge,
                    top: e.target.value,
                  },
                })
              }
              className={INPUT_CLASS}
            />
            <input
              type="text"
              placeholder="Bottom line (e.g. Science)"
              value={p.heroShowcaseBadge?.bottom ?? baseProfile.heroShowcaseBadge.bottom}
              onChange={(e) =>
                setProfile({
                  heroShowcaseBadge: {
                    ...p.heroShowcaseBadge,
                    bottom: e.target.value,
                  },
                })
              }
              className={INPUT_CLASS}
            />
          </div>
        </Field>
      </div>

      <Field label="Tagline">
        <input
          type="text"
          value={p.tagline ?? baseProfile.tagline}
          onChange={(e) => setProfile({ tagline: e.target.value })}
          className={INPUT_CLASS}
        />
      </Field>

      <Field label="Hero Summary Paragraph">
        <textarea
          rows={3}
          value={p.heroDescription ?? baseProfile.heroDescription}
          onChange={(e) => setProfile({ heroDescription: e.target.value })}
          className={INPUT_CLASS}
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Animated Roles" hint="Comma separated">
          <input
            type="text"
            value={(p.animatedRoles ?? baseProfile.animatedRoles).join(', ')}
            onChange={(e) => setProfile({ animatedRoles: splitCsv(e.target.value) })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Focus Track / Interests" hint="Comma separated">
          <input
            type="text"
            value={(p.professionalInterests ?? baseProfile.professionalInterests).join(', ')}
            onChange={(e) => setProfile({ professionalInterests: splitCsv(e.target.value) })}
            className={INPUT_CLASS}
          />
        </Field>
      </div>
    </div>
  );
};

export const AdminAboutTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ overrides, onChange }) => {
  const a = overrides.about || {};
  const setAbout = (patch: Partial<NonNullable<PortfolioOverrides['about']>>) =>
    onChange({ ...overrides, about: { ...a, ...patch } });

  const effectiveWhoCards = baseAboutData.whoIAmCards.map((card) => {
    const patch = a.whoIAmCards?.find((c) => c.id === card.id);
    return patch ? { ...card, ...patch } : card;
  });

  const effectiveInterests = baseAboutData.personalInterests.map((item, idx) => {
    const patch = a.personalInterests?.[idx];
    return patch ? { ...item, ...patch } : item;
  });

  return (
    <div className="space-y-6">
      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <h3 className="text-sm font-bold text-[var(--color-text)]">About Page Narrative</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="About Hero Subtitle">
            <input
              type="text"
              value={a.heroSubtitle ?? baseAboutData.heroSubtitle}
              onChange={(e) => setAbout({ heroSubtitle: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="Intro Heading">
            <input
              type="text"
              value={a.introHeading ?? baseAboutData.introHeading}
              onChange={(e) => setAbout({ introHeading: e.target.value })}
              className={INPUT_CLASS}
            />
          </Field>
        </div>
        <Field label="Intro Paragraphs" hint="Separate paragraphs with a blank line">
          <textarea
            rows={5}
            value={(a.introParagraphs ?? baseAboutData.introParagraphs).join('\n\n')}
            onChange={(e) =>
              setAbout({
                introParagraphs: e.target.value
                  .split(/\n\s*\n/)
                  .map((s) => s.trim())
                  .filter(Boolean),
              })
            }
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <h3 className="text-sm font-bold text-[var(--color-text)]">
          Quick Info Cards &amp; Mindset Pillars
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {baseAboutData.infoCards.map((card) => {
            const currentVal = a.infoCards?.find((c) => c.id === card.id)?.value ?? card.value;
            return (
              <Field key={card.id} label={`Info Card: ${card.label}`}>
                <input
                  type="text"
                  value={currentVal}
                  onChange={(e) => {
                    const updated = baseAboutData.infoCards.map((orig) => ({
                      id: orig.id,
                      value:
                        orig.id === card.id
                          ? e.target.value
                          : a.infoCards?.find((x) => x.id === orig.id)?.value ?? orig.value,
                    }));
                    setAbout({ infoCards: updated });
                  }}
                  className={INPUT_CLASS}
                />
              </Field>
            );
          })}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {effectiveWhoCards.map((card) => (
            <div
              key={card.id}
              className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
            >
              <input
                type="text"
                value={card.title}
                aria-label={`Mindset title ${card.title}`}
                onChange={(e) => {
                  const next = effectiveWhoCards.map((c) =>
                    c.id === card.id
                      ? { id: c.id, title: e.target.value, description: c.description }
                      : { id: c.id, title: c.title, description: c.description },
                  );
                  setAbout({ whoIAmCards: next });
                }}
                className={INPUT_CLASS}
              />
              <textarea
                rows={2}
                value={card.description}
                aria-label={`Mindset description ${card.title}`}
                onChange={(e) => {
                  const next = effectiveWhoCards.map((c) =>
                    c.id === card.id
                      ? { id: c.id, title: c.title, description: e.target.value }
                      : { id: c.id, title: c.title, description: c.description },
                  );
                  setAbout({ whoIAmCards: next });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="space-y-4 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <h3 className="text-sm font-bold text-[var(--color-text)]">
          Outside the Editor &amp; Closing Banner
        </h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {effectiveInterests.map((item, idx) => (
            <div
              key={`${item.title}-${idx}`}
              className="space-y-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3.5"
            >
              <input
                type="text"
                value={item.title}
                onChange={(e) => {
                  const next = effectiveInterests.map((x, i) =>
                    i === idx
                      ? { title: e.target.value, subtitle: x.subtitle }
                      : { title: x.title, subtitle: x.subtitle },
                  );
                  setAbout({ personalInterests: next });
                }}
                className={INPUT_CLASS}
              />
              <input
                type="text"
                value={item.subtitle}
                onChange={(e) => {
                  const next = effectiveInterests.map((x, i) =>
                    i === idx
                      ? { title: x.title, subtitle: e.target.value }
                      : { title: x.title, subtitle: x.subtitle },
                  );
                  setAbout({ personalInterests: next });
                }}
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="About Closing Heading">
            <input
              type="text"
              value={a.closing?.heading ?? baseAboutData.closing.heading}
              onChange={(e) =>
                setAbout({ closing: { ...a.closing, heading: e.target.value } })
              }
              className={INPUT_CLASS}
            />
          </Field>
          <Field label="About Closing Description">
            <input
              type="text"
              value={a.closing?.description ?? baseAboutData.closing.description}
              onChange={(e) =>
                setAbout({ closing: { ...a.closing, description: e.target.value } })
              }
              className={INPUT_CLASS}
            />
          </Field>
        </div>
      </div>
    </div>
  );
};

export const AdminContactTab: React.FC<{
  overrides: PortfolioOverrides;
  onChange: (next: PortfolioOverrides) => void;
}> = ({ overrides, onChange }) => {
  const p = overrides.profile || {};
  const social = p.social || {};

  const setSocial = (patch: Partial<NonNullable<NonNullable<PortfolioOverrides['profile']>['social']>>) =>
    onChange({
      ...overrides,
      profile: { ...p, social: { ...social, ...patch } },
    });

  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Public Contact Email">
          <input
            type="email"
            value={social.email !== undefined ? social.email || '' : baseProfile.social.email || ''}
            onChange={(e) => setSocial({ email: e.target.value.trim() || null })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="GitHub Profile URL">
          <input
            type="url"
            value={social.github !== undefined ? social.github || '' : baseProfile.social.github || ''}
            onChange={(e) => setSocial({ github: e.target.value.trim() || null })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="LinkedIn Profile URL">
          <input
            type="url"
            value={social.linkedin !== undefined ? social.linkedin || '' : baseProfile.social.linkedin || ''}
            onChange={(e) => setSocial({ linkedin: e.target.value.trim() || null })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="HackerRank Profile URL">
          <input
            type="url"
            value={social.hackerrank !== undefined ? social.hackerrank || '' : baseProfile.social.hackerrank || ''}
            onChange={(e) => setSocial({ hackerrank: e.target.value.trim() || null })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Unstop Profile URL">
          <input
            type="url"
            value={social.unstop !== undefined ? social.unstop || '' : baseProfile.social.unstop || ''}
            onChange={(e) => setSocial({ unstop: e.target.value.trim() || null })}
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="YouTube Channel URL" hint="Leave empty if not public">
          <input
            type="url"
            value={social.youtube !== undefined ? social.youtube || '' : baseProfile.social.youtube || ''}
            onChange={(e) => setSocial({ youtube: e.target.value.trim() || null })}
            placeholder="https://youtube.com/..."
            className={INPUT_CLASS}
          />
        </Field>
      </div>

      <div className="space-y-3 rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
        <h3 className="text-sm font-bold text-[var(--color-text)]">Contact Page Closing Banner</h3>
        <Field label="Closing Heading">
          <input
            type="text"
            value={
              overrides.contactClosing?.heading ??
              "Always Happy to Connect, Collaborate & Discuss Ideas."
            }
            onChange={(e) =>
              onChange({
                ...overrides,
                contactClosing: { ...overrides.contactClosing, heading: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </Field>
        <Field label="Closing Description">
          <textarea
            rows={2}
            value={
              overrides.contactClosing?.description ??
              'Open to meaningful internship conversations, collaborative student projects, and learning opportunities.'
            }
            onChange={(e) =>
              onChange({
                ...overrides,
                contactClosing: { ...overrides.contactClosing, description: e.target.value },
              })
            }
            className={INPUT_CLASS}
          />
        </Field>
      </div>
    </div>
  );
};
