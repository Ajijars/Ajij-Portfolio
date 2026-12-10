import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Calendar,
  ExternalLink,
  Eye,
  FileText,
  FileWarning,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import {
  AchievementFilterId,
  achievementFilterTabs,
  achievementsData,
  categoryOverviews,
  CredentialRecord,
  learningMilestones,
} from '../../data/achievements';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { CertificateViewerModal } from '../../components/Modals/CertificateViewerModal';
import { sanitizeHref } from '../../data/overrides';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

const statusBadgeStyle: Record<string, string> = {
  Achievement:
    'bg-[var(--color-mint)] text-[var(--color-primary)] border-[var(--color-border-emerald)]',
  Completed:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/40',
  Participation:
    'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-700/40',
  'In Progress':
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700/40',
};

export const AchievementsPage: React.FC = () => {
  const [activeFilter, setActiveFilter] = useState<AchievementFilterId>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewerRecord, setViewerRecord] = useState<CredentialRecord | null>(null);
  const recordsSectionRef = useRef<HTMLElement | null>(null);
  const prefersReduced = useReducedMotion();

  const featuredAchievement = useMemo(
    () => achievementsData.find((item) => item.featured) ?? achievementsData[0],
    [],
  );

  const filterCounts = useMemo(() => {
    const counts: Record<string, number> = { all: achievementsData.length };
    achievementFilterTabs.forEach((tab) => {
      if (tab.id !== 'all') {
        counts[tab.id] = achievementsData.filter((item) =>
          item.filterTags.includes(tab.id),
        ).length;
      }
    });
    return counts;
  }, []);

  const filteredRecords = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return achievementsData.filter((item) => {
      const matchesTab = activeFilter === 'all' || item.filterTags.includes(activeFilter);
      const matchesQuery =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        (item.issuer && item.issuer.toLowerCase().includes(q)) ||
        (item.event && item.event.toLowerCase().includes(q));
      return matchesTab && matchesQuery;
    });
  }, [activeFilter, searchQuery]);

  const datedTimelineEntries = useMemo(() => {
    return achievementsData
      .filter((item) => Boolean(item.issueDate))
      .sort((a, b) => (b.sortOrder ?? 0) - (a.sortOrder ?? 0));
  }, []);

  const resetFilters = () => {
    setActiveFilter('all');
    setSearchQuery('');
  };

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="achievements" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <Trophy className="h-3.5 w-3.5" />
                <span>Achievements &amp; Certifications</span>
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                Achievements &amp;{' '}
                <span className="relative inline-block">
                  <GradientText>Certifications</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                Recognizing milestones, learning experiences and achievements throughout my
                technology journey.
              </p>
            </Reveal>

            {/* Minimal Trophy Crest Summary Card */}
            <Reveal delay={0.1} className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <div className="glass-card flex items-center gap-4 rounded-3xl p-5">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                  <Award className="h-7 w-7" />
                </span>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
                    Verified Highlights
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-[var(--color-text)]">
                    {featuredAchievement.recognition || featuredAchievement.status}
                    {featuredAchievement.issueDate ? ` ${featuredAchievement.issueDate}` : ''}
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    {achievementsData.length} documented records
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider variant="floating" className="mt-8" />
      </section>

      {/* ==================== FEATURED ACHIEVEMENT ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-panel relative overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:p-10">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute -top-20 -right-16 h-64 w-64 rounded-full bg-[#34D399]/20 blur-3xl"
              />

              <div className="relative grid items-center gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Featured Achievement</span>
                    </span>
                    <span className="rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                      {featuredAchievement.recognition}
                    </span>
                    {featuredAchievement.issueDate && (
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]">
                        <Calendar className="h-3 w-3 text-[var(--color-primary)]" />
                        <span>{featuredAchievement.issueDate}</span>
                      </span>
                    )}
                  </div>

                  <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl">
                    {featuredAchievement.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                    {featuredAchievement.description}
                  </p>

                  <div className="grid gap-3 pt-1 sm:grid-cols-2">
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
                      <div className="text-[11px] font-medium text-[var(--color-text-muted)]">
                        Recognition
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[var(--color-text)]">
                        {featuredAchievement.recognition}
                      </div>
                    </div>
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-3">
                      <div className="text-[11px] font-medium text-[var(--color-text-muted)]">
                        Event
                      </div>
                      <div className="mt-0.5 text-sm font-bold text-[var(--color-text)]">
                        {featuredAchievement.event}
                      </div>
                    </div>
                  </div>

                  {featuredAchievement.issuer && (
                    <div className="inline-flex items-center gap-2 text-xs font-medium text-[var(--color-text-secondary)]">
                      <ShieldCheck className="h-4 w-4 text-[var(--color-primary)]" />
                      <span>Organizer: {featuredAchievement.issuer}</span>
                    </div>
                  )}

                  <div className="pt-2">
                    <button
                      type="button"
                      onClick={() => setViewerRecord(featuredAchievement)}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                    >
                      <Eye className="h-4 w-4" />
                      <span>
                        {featuredAchievement.certificateFilePath
                          ? 'View Certificate Proof'
                          : 'View Achievement Details'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Proof Preview / Minimal Recognition Crest */}
                <div className="lg:col-span-5">
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[var(--shadow-sm)]">
                    {sanitizeHref(featuredAchievement.certificateFilePath) ? (
                      <img
                        src={sanitizeHref(featuredAchievement.certificateFilePath)!}
                        alt={featuredAchievement.title}
                        loading="lazy"
                        decoding="async"
                        className="max-h-56 w-full rounded-xl object-contain"
                      />
                    ) : (
                      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] px-5 py-8 text-center">
                        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                          <Trophy className="h-7 w-7" />
                        </div>
                        <div className="mt-3 text-sm font-bold text-[var(--color-text)]">
                          {featuredAchievement.event || featuredAchievement.title}
                        </div>
                        <div className="mt-1 text-xs font-semibold text-[var(--color-primary)]">
                          {featuredAchievement.recognition || featuredAchievement.status}
                        </div>
                        <p className="mt-2 text-[11px] leading-relaxed text-[var(--color-text-muted)]">
                          Certificate image / proof file not uploaded yet. Add file path in{' '}
                          <code className="font-mono">src/data/achievements.ts</code>.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== FILTERABLE RECORDS & CERTIFICATE GALLERY ==================== */}
      <section ref={recordsSectionRef} className="py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="space-y-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    Records &amp; Certificate Gallery
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Verified milestones and editable credential slots. Only authentic records and
                    files are displayed.
                  </p>
                </div>

                {/* Search Box */}
                <div className="relative w-full md:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search achievements or orgs..."
                    aria-label="Search achievements and certifications"
                    className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pr-9 pl-10 text-sm text-[var(--color-text)] shadow-[var(--shadow-xs)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear search"
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter achievements and certifications"
                className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
              >
                {achievementFilterTabs.map((tab) => {
                  const isActive = activeFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setActiveFilter(tab.id)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                        isActive
                          ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--color-section-bg)] text-[var(--color-text-muted)]'
                        }`}
                      >
                        {filterCounts[tab.id] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </Reveal>

          {/* Filtered Grid or Empty State */}
          <div className="mt-8">
            <AnimatePresence mode="wait">
              {filteredRecords.length === 0 ? (
                <motion.div
                  key="achievements-empty"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="glass-card mx-auto max-w-lg rounded-3xl p-10 text-center"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <FileWarning className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[var(--color-text)]">
                    No Verified Entries in This Category Yet
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                    Certificate files and credentials for this filter have not been added yet. You
                    can add verified certificates anytime in{' '}
                    <code className="font-mono text-xs">src/data/achievements.ts</code>.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Show All Records</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key={`grid-${activeFilter}-${searchQuery}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                  {filteredRecords.map((record) => (
                    <article
                      key={record.id}
                      className="glass-card group flex h-full flex-col rounded-3xl p-5"
                    >
                      {/* Thumbnail / Proof Status Box */}
                      <div className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)]">
                        {sanitizeHref(record.certificateFilePath) && record.certificateFileType !== 'pdf' ? (
                          <img
                            src={sanitizeHref(record.certificateFilePath)!}
                            alt={record.title}
                            loading="lazy"
                            decoding="async"
                            className="h-40 w-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                        ) : (
                          <div className="flex h-40 flex-col items-center justify-center px-4 text-center">
                            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                              {record.certificateFilePath ? (
                                <FileText className="h-5 w-5" />
                              ) : (
                                <Award className="h-5 w-5" />
                              )}
                            </span>
                            <span className="mt-2.5 text-xs font-semibold text-[var(--color-text)]">
                              {record.certificateFilePath
                                ? 'Original PDF Attached'
                                : 'Certificate File Not Yet Uploaded'}
                            </span>
                            <span className="mt-0.5 text-[11px] text-[var(--color-text-muted)]">
                              {record.type} • {record.category}
                            </span>
                          </div>
                        )}

                        <span
                          className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                            statusBadgeStyle[record.status] ?? ''
                          }`}
                        >
                          {record.status}
                        </span>
                      </div>

                      {/* Body */}
                      <div className="mt-4 flex flex-1 flex-col">
                        <h3 className="text-lg font-bold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                          {record.title}
                        </h3>

                        {(record.issuer || record.issueDate) && (
                          <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-xs text-[var(--color-text-muted)]">
                            {record.issuer && <span>{record.issuer}</span>}
                            {record.issueDate && (
                              <span className="inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3 text-[var(--color-primary)]" />
                                {record.issueDate}
                              </span>
                            )}
                          </div>
                        )}

                        <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                          {record.description}
                        </p>

                        {record.technologies.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {record.technologies.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-lg bg-[var(--color-mint-soft)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--color-primary)]"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}

                        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-4">
                          <button
                            type="button"
                            onClick={() => setViewerRecord(record)}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View Certificate</span>
                          </button>

                          {sanitizeHref(record.verificationUrl) && (
                            <a
                              href={sanitizeHref(record.verificationUrl)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] hover:border-[var(--color-primary)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Verify</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </article>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ==================== CERTIFICATE CATEGORIES OVERVIEW ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                Credential Structure
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                Certificate Categories
              </h2>
              <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                Select any category below to filter records by domain.
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categoryOverviews.map((cat, idx) => (
              <Reveal key={cat.title} delay={idx * 0.05}>
                <button
                  type="button"
                  onClick={() => {
                    setActiveFilter(cat.id);
                    recordsSectionRef.current?.scrollIntoView({
                      behavior: prefersReduced ? 'auto' : 'smooth',
                      block: 'start',
                    });
                  }}
                  className="glass-card flex h-full w-full flex-col items-start rounded-2xl p-5 text-left transition-all hover:-translate-y-0.5"
                >
                  <div className="flex w-full items-center justify-between">
                    <h3 className="text-base font-bold text-[var(--color-text)]">{cat.title}</h3>
                    <span className="rounded-full bg-[var(--color-mint)] px-2.5 py-0.5 font-mono text-xs font-semibold text-[var(--color-primary)]">
                      {filterCounts[cat.id] ?? 0}
                    </span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {cat.description}
                  </p>
                </button>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== TIMELINE & LEARNING NEVER STOPS ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          {/* Chronological Timeline (Verified Dated Records Only) */}
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                <Calendar className="h-3.5 w-3.5" />
                <span>Chronological Log</span>
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                Achievement Timeline
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Only milestones with verified dates appear in this timeline. Additional dated
                certifications and competition records populate automatically when added.
              </p>
            </Reveal>

            <div className="lg:col-span-7">
              <div className="relative space-y-4 border-l-2 border-[var(--color-mint)] pl-6">
                {datedTimelineEntries.map((entry) => (
                  <Reveal key={entry.id}>
                    <div className="glass-card relative rounded-2xl p-5">
                      <span
                        aria-hidden="true"
                        className="absolute top-6 -left-[33px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-[var(--color-primary)] dark:border-[#070E0B]"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                          {entry.issueDate}
                        </span>
                        <span className="rounded-full bg-[var(--color-mint-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                          {entry.status}
                        </span>
                      </div>
                      <h3 className="mt-1.5 text-base font-bold text-[var(--color-text)]">
                        {entry.title}
                      </h3>
                      <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                        {entry.description}
                      </p>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </div>

          {/* Learning Never Stops */}
          <div>
            <Reveal>
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Continuous Growth</span>
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  Learning Never Stops
                </h2>
                <p className="mx-auto mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)] sm:text-base">
                  Every certification and achievement represents another step in my journey of
                  continuous learning and technical growth.
                </p>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-4 sm:grid-cols-2">
              {learningMilestones.map((milestone, idx) => (
                <Reveal key={milestone.id} delay={idx * 0.06}>
                  <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-base font-bold text-[var(--color-text)]">
                        {milestone.title}
                      </h3>
                      <span
                        className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${
                          statusBadgeStyle[milestone.status] ?? ''
                        }`}
                      >
                        {milestone.status}
                      </span>
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {milestone.note}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CLOSING SECTION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              <h2 className="text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                More to Learn. More to Achieve.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                I&apos;m continuously working toward improving my technical knowledge, gaining
                practical experience and exploring new opportunities.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/skills"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <span>Explore Technical Skills</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <span>Contact Me</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Certificate Viewer Modal */}
      <CertificateViewerModal record={viewerRecord} onClose={() => setViewerRecord(null)} />
    </div>
  );
};
