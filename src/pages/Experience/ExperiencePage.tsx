import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BookOpen,
  Briefcase,
  Building2,
  CheckCircle2,
  ChevronDown,
  Clock,
  Compass,
  ExternalLink,
  FolderGit2,
  Info,
  Layers,
  MapPin,
  MessageSquare,
  Puzzle,
  RefreshCw,
  Sparkles,
  TrendingUp,
  Users,
} from 'lucide-react';
import {
  experienceData,
  ExperienceStatus,
} from '../../data/experience';
import { profile } from '../../data/profile';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

const growthIconMap = {
  puzzle: Puzzle,
  bookOpen: BookOpen,
  users: Users,
  messageSquare: MessageSquare,
  refreshCw: RefreshCw,
  trendingUp: TrendingUp,
};

const statusBadgeStyle: Record<ExperienceStatus, string> = {
  Completed:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/40',
  Ongoing:
    'bg-[var(--color-mint)] text-[var(--color-primary)] border-[var(--color-border-emerald)]',
  'Offer Received':
    'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-700/40',
  'Application in Progress':
    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-700/40',
};

const internshipStatusFilters: ('All' | ExperienceStatus)[] = [
  'All',
  'Completed',
  'Ongoing',
  'Offer Received',
  'Application in Progress',
];

export const ExperiencePage: React.FC = () => {
  const [selectedInternshipFilter, setSelectedInternshipFilter] = useState<
    'All' | ExperienceStatus
  >('All');
  const [expandedCardId, setExpandedCardId] = useState<string | null>(null);

  const filteredInternships = useMemo(() => {
    if (selectedInternshipFilter === 'All') return experienceData.internshipRecords;
    return experienceData.internshipRecords.filter(
      (item) => item.status === selectedInternshipFilter,
    );
  }, [selectedInternshipFilter]);

  const statusCounts = useMemo(() => {
    const counts: Record<string, number> = {
      All: experienceData.internshipRecords.length,
    };
    (['Completed', 'Ongoing', 'Offer Received', 'Application in Progress'] as ExperienceStatus[]).forEach(
      (st) => {
        counts[st] = experienceData.internshipRecords.filter((r) => r.status === st).length;
      },
    );
    return counts;
  }, []);

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="experience" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <Briefcase className="h-3.5 w-3.5" />
                <span>{experienceData.heroBadge}</span>
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                Professional{' '}
                <span className="relative inline-block">
                  <GradientText>{experienceData.heroHeading}</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                {experienceData.heroSubtitle}
              </p>
            </Reveal>

            {/* Minimal Geometric Timeline SVG Card (No human avatar) */}
            <Reveal delay={0.1} className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <div className="glass-card flex items-center gap-4 rounded-3xl p-5">
                <svg viewBox="0 0 72 72" fill="none" className="h-14 w-14 shrink-0" aria-hidden="true">
                  <rect x="6" y="6" width="60" height="60" rx="16" fill="var(--color-mint)" />
                  <path
                    d="M22 48 L22 24"
                    stroke="#087443"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                  <circle cx="22" cy="48" r="4" fill="#064E3B" />
                  <circle cx="22" cy="36" r="4" fill="#087443" />
                  <circle cx="22" cy="24" r="4.5" fill="#10B981" />
                  <rect x="33" y="21" width="22" height="6" rx="3" fill="#087443" />
                  <rect x="33" y="33" width="18" height="6" rx="3" fill="#10B981" fillOpacity="0.6" />
                  <rect x="33" y="45" width="14" height="6" rx="3" fill="#064E3B" fillOpacity="0.4" />
                </svg>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
                    Transparency First
                  </div>
                  <div className="mt-0.5 text-base font-bold text-[var(--color-text)]">
                    Verified Statuses Only
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    Projects &amp; applications separated
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider variant="liquid" className="mt-8" />
      </section>

      {/* ==================== PROFESSIONAL EXPERIENCE TIMELINE ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  Career Timeline
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  Professional Experience Timeline
                </h2>
              </div>
            </div>
          </Reveal>

          <div className="mt-8">
            {experienceData.professionalExperiences.length === 0 ? (
              <Reveal>
                <div className="glass-panel rounded-[2rem] p-7 sm:p-10">
                  <div className="grid items-center gap-6 lg:grid-cols-12">
                    <div className="space-y-3 lg:col-span-8">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                        <Compass className="h-3.5 w-3.5" />
                        <span>Early Career Foundation</span>
                      </span>
                      <h3 className="text-xl font-bold text-[var(--color-text)] sm:text-2xl">
                        {experienceData.professionalEmptyState.heading}
                      </h3>
                      <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                        {experienceData.professionalEmptyState.description}
                      </p>

                      <div className="flex flex-wrap gap-3 pt-2">
                        <Link
                          to="/projects"
                          className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-colors hover:bg-[var(--color-button-hover)]"
                        >
                          <span>Explore Projects</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                        <Link
                          to="/skills"
                          className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                        >
                          <span>View Technical Skills</span>
                        </Link>
                      </div>
                    </div>

                    {/* Minimal Editable Schema Preview Block */}
                    <div className="rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-5 lg:col-span-4">
                      <div className="font-mono text-[11px] font-bold text-[var(--color-primary)] uppercase">
                        Editable Record Ready
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        Verified roles, responsibilities, technologies, and dates can be added
                        anytime in{' '}
                        <code className="rounded bg-[var(--color-mint)] px-1 py-0.5 font-mono text-[var(--color-primary)]">
                          src/data/experience.ts
                        </code>
                        .
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            ) : (
              <div className="relative space-y-5 border-l-2 border-[var(--color-mint)] pl-6 sm:pl-8">
                {experienceData.professionalExperiences.map((item) => (
                  <Reveal key={item.id}>
                    <article className="glass-card relative rounded-2xl p-6">
                      <span
                        aria-hidden="true"
                        className="absolute top-7 -left-[33px] h-4 w-4 rounded-full border-2 border-white bg-[var(--color-primary)] sm:-left-[41px]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <h3 className="text-lg font-bold text-[var(--color-text)]">
                            {item.role} — {item.organization}
                          </h3>
                          <div className="mt-1 flex flex-wrap gap-3 text-xs text-[var(--color-text-muted)]">
                            <span>{item.type}</span>
                            {item.startDate && (
                              <span>
                                {item.startDate} – {item.endDate ?? 'Present'}
                              </span>
                            )}
                            {item.location && (
                              <span className="inline-flex items-center gap-1">
                                <MapPin className="h-3 w-3" />
                                {item.location}
                              </span>
                            )}
                          </div>
                        </div>
                        <span
                          className={`rounded-full border px-3 py-0.5 text-xs font-semibold ${
                            statusBadgeStyle[item.status]
                          }`}
                        >
                          {item.status}
                        </span>
                      </div>
                      <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
                        {item.description}
                      </p>
                      {item.responsibilities.length > 0 && (
                        <ul className="mt-3 space-y-1.5">
                          {item.responsibilities.map((resp) => (
                            <li
                              key={resp}
                              className="flex items-start gap-2 text-xs text-[var(--color-text-secondary)]"
                            >
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                              <span>{resp}</span>
                            </li>
                          ))}
                        </ul>
                      )}
                      {item.supportingLinks.length > 0 && (
                        <div className="mt-4 flex flex-wrap gap-2">
                          {item.supportingLinks.map((lnk) => (
                            <a
                              key={lnk.url}
                              href={lnk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                            >
                              <span>{lnk.label}</span>
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          ))}
                        </div>
                      )}
                    </article>
                  </Reveal>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ==================== INTERNSHIP EXPERIENCE & APPLICATION STATUS ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Status Tracking</span>
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  Internship Experience
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
                  Completed or ongoing internships appear strictly when verified. Applications and
                  onboarding communications are separated clearly as{' '}
                  <strong className="text-[var(--color-text)]">Application in Progress</strong>.
                </p>
              </div>
            </div>

            {/* Filter Pills */}
            <div
              role="tablist"
              aria-label="Filter internship records by verified status"
              className="no-scrollbar mt-6 flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
            >
              {internshipStatusFilters.map((status) => {
                const isActive = selectedInternshipFilter === status;
                return (
                  <button
                    key={status}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setSelectedInternshipFilter(status)}
                    className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                      isActive
                        ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    <span>{status}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                        isActive
                          ? 'bg-white/20 text-white'
                          : 'bg-[var(--color-section-bg)] text-[var(--color-text-muted)]'
                      }`}
                    >
                      {statusCounts[status] ?? 0}
                    </span>
                  </button>
                );
              })}
            </div>
          </Reveal>

          <div className="mt-7">
            <AnimatePresence mode="wait">
              {filteredInternships.length === 0 ? (
                <motion.div
                  key={`internship-empty-${selectedInternshipFilter}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="glass-card rounded-3xl p-8 text-center"
                >
                  <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <Info className="h-5 w-5" />
                  </div>
                  <h3 className="mt-3 text-base font-bold text-[var(--color-text)]">
                    No Verified &ldquo;{selectedInternshipFilter}&rdquo; Internships Yet
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-lg text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    No records have been confirmed under this status. Applications are kept strictly
                    in <span className="font-semibold">Application in Progress</span> until
                    completion or start details are verified.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedInternshipFilter('All')}
                    className="mt-4 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white hover:bg-[var(--color-button-hover)]"
                  >
                    View All Statuses
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key={`internship-list-${selectedInternshipFilter}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  className="relative space-y-4 border-l-2 border-[var(--color-mint)] pl-6 sm:pl-8"
                >
                  {filteredInternships.map((record) => {
                    const isExpanded = expandedCardId === record.id;
                    return (
                      <article
                        key={record.id}
                        className="glass-card relative rounded-2xl p-5 sm:p-6"
                      >
                        <span
                          aria-hidden="true"
                          className="absolute top-7 -left-[33px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-[var(--color-primary)] sm:-left-[41px] dark:border-[#070E0B]"
                        />

                        <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
                          <div className="flex items-start gap-3.5">
                            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] font-mono text-sm font-bold text-[var(--color-primary)]">
                              {record.company.slice(0, 2).toUpperCase()}
                            </span>
                            <div>
                              <h3 className="text-lg font-bold text-[var(--color-text)]">
                                {record.company}
                                {record.role ? ` — ${record.role}` : ''}
                              </h3>
                              <div className="mt-0.5 flex flex-wrap items-center gap-3 text-xs text-[var(--color-text-muted)]">
                                {record.duration && (
                                  <span className="inline-flex items-center gap-1">
                                    <Clock className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                                    {record.duration}
                                  </span>
                                )}
                                {record.location && (
                                  <span className="inline-flex items-center gap-1">
                                    <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                                    {record.location}
                                  </span>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-full border px-3 py-1 text-xs font-semibold ${
                                statusBadgeStyle[record.status]
                              }`}
                            >
                              {record.status}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setExpandedCardId(isExpanded ? null : record.id)
                              }
                              aria-expanded={isExpanded}
                              aria-label={`Toggle details for ${record.company}`}
                              className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                            >
                              <ChevronDown
                                className={`h-4 w-4 transition-transform ${
                                  isExpanded ? 'rotate-180' : ''
                                }`}
                              />
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                          {record.contextNote}
                        </p>

                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="mt-4 overflow-hidden border-t border-[var(--color-border)] pt-4 text-xs text-[var(--color-text-muted)]"
                          >
                            {record.responsibilities.length > 0 ? (
                              <ul className="space-y-1.5">
                                {record.responsibilities.map((r) => (
                                  <li key={r} className="flex items-start gap-2">
                                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                                    <span>{r}</span>
                                  </li>
                                ))}
                              </ul>
                            ) : (
                              <p>
                                Responsibilities, verified role title, dates, and supporting
                                documents are left blank intentionally until confirmed.
                              </p>
                            )}
                          </motion.div>
                        )}
                      </article>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ==================== PRACTICAL TECHNICAL EXPOSURE ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <FolderGit2 className="h-3.5 w-3.5" />
                  <span>Project-Based Exposure</span>
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  {experienceData.technicalExposureHeading}
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
                  {experienceData.technicalExposureSubtitle}
                </p>
              </div>
              <Link
                to="/projects"
                className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                <span>Explore all projects</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-5 md:grid-cols-2">
            {experienceData.technicalExposure.map((area, idx) => (
              <Reveal key={area.id} delay={idx * 0.06}>
                <div className="glass-card flex h-full flex-col justify-between rounded-3xl p-6">
                  <div>
                    <span className="font-mono text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                      {area.categoryLabel}
                    </span>
                    <h3 className="mt-1.5 text-xl font-bold text-[var(--color-text)]">
                      {area.title}
                    </h3>
                    <div className="mt-4 flex flex-wrap gap-2">
                      {area.technologies.map((tech) => (
                        <span
                          key={tech}
                          className="rounded-lg bg-[var(--color-mint-soft)] px-3 py-1 font-mono text-xs font-medium text-[var(--color-primary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="mt-5 border-t border-[var(--color-border)] pt-4">
                    <Link
                      to={area.linkTo}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      <Layers className="h-3.5 w-3.5" />
                      <span>{area.linkLabel}</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== GROWING THROUGH EXPERIENCE ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Professional Development</span>
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {experienceData.growthHeading}
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-text-secondary)]">
                {experienceData.growthSubtitle}
              </p>
            </div>
          </Reveal>

          <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {experienceData.growthThemes.map((theme, idx) => {
              const Icon = growthIconMap[theme.icon];
              return (
                <Reveal key={theme.id} delay={idx * 0.05}>
                  <div className="glass-card flex h-full items-start gap-3.5 rounded-2xl p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <div>
                      <h3 className="text-base font-bold text-[var(--color-text)]">
                        {theme.title}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {theme.note}
                      </p>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== CLOSING SECTION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              {experienceData.availabilityBadge && (
                <span className="mb-4 inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  {experienceData.availabilityBadge}
                </span>
              )}
              <h2 className="text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {experienceData.closing.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                {experienceData.closing.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <span>View My Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <span>Contact Me</span>
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                <Link to="/about" className="transition-colors hover:text-[var(--color-primary)]">
                  About {profile.name}
                </Link>
                <Link to="/skills" className="transition-colors hover:text-[var(--color-primary)]">
                  Technical Skills
                </Link>
                <Link to="/education" className="transition-colors hover:text-[var(--color-primary)]">
                  Education &amp; Coursework
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
