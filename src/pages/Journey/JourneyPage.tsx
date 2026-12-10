import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BookOpen,
  ChevronDown,
  Compass,
  FolderGit2,
  GraduationCap,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Target,
  X,
} from 'lucide-react';
import {
  JourneyCategory,
  journeyData,
  journeyFilterCategories,
  JourneyMilestone,
} from '../../data/journey';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

const categoryColorStyle: Record<JourneyMilestone['category'], string> = {
  Education:
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/40',
  Learning:
    'bg-[var(--color-mint-soft)] text-[var(--color-primary)] border-[var(--color-border-emerald)]',
  Projects:
    'bg-teal-50 text-teal-800 border-teal-200 dark:bg-teal-950/60 dark:text-teal-300 dark:border-teal-700/40',
  Achievement:
    'bg-[var(--color-mint)] text-[var(--color-primary)] border-[var(--color-border-emerald)]',
};

const categoryIconMap: Record<JourneyMilestone['category'], React.ReactNode> = {
  Education: <GraduationCap className="h-4 w-4" />,
  Learning: <BookOpen className="h-4 w-4" />,
  Projects: <FolderGit2 className="h-4 w-4" />,
  Achievement: <Award className="h-4 w-4" />,
};

export const JourneyPage: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'All' | JourneyCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(
    journeyData.milestones[0]?.id ?? null,
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: journeyData.milestones.length };
    journeyFilterCategories.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = journeyData.milestones.filter((m) =>
          m.filterCategories.includes(cat),
        ).length;
      }
    });
    return counts;
  }, []);

  const filteredMilestones = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return journeyData.milestones.filter((m) => {
      const matchesCat =
        selectedCategory === 'All' || m.filterCategories.includes(selectedCategory);
      const matchesSearch =
        !q ||
        m.title.toLowerCase().includes(q) ||
        m.shortDescription.toLowerCase().includes(q) ||
        m.technologies.some((t) => t.toLowerCase().includes(q)) ||
        m.category.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [selectedCategory, searchQuery]);

  const resetFilters = () => {
    setSelectedCategory('All');
    setSearchQuery('');
  };

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="journey" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <Compass className="h-3.5 w-3.5" />
                <span>{journeyData.heroBadge}</span>
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                My{' '}
                <span className="relative inline-block">
                  <GradientText>Journey</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                {journeyData.heroSubtitle}
              </p>
            </Reveal>

            {/* Minimal Progress Path SVG Motif (No fictional characters) */}
            <Reveal delay={0.1} className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <div className="glass-card flex items-center gap-4 rounded-3xl p-5">
                <svg viewBox="0 0 84 64" fill="none" className="h-14 w-18 shrink-0" aria-hidden="true">
                  <rect x="4" y="4" width="76" height="56" rx="14" fill="var(--color-mint)" />
                  <path
                    d="M16 44 C30 44 34 22 48 26 C58 29 60 18 68 18"
                    stroke="#087443"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                  />
                  <circle cx="16" cy="44" r="4" fill="#064E3B" />
                  <circle cx="42" cy="28" r="4" fill="#087443" />
                  <circle cx="68" cy="18" r="4.5" fill="#10B981" />
                </svg>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
                    Milestone Story
                  </div>
                  <div className="mt-0.5 text-base font-bold text-[var(--color-text)]">
                    {journeyData.milestones.length} Journey Chapters
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    Select any milestone to expand
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider variant="floating" className="mt-8" />
      </section>

      {/* ==================== INTERACTIVE JOURNEY TIMELINE ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Filters + Search Bar */}
          <Reveal>
            <div className="space-y-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    Journey Timeline
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Explore milestones across education, technical learning, projects, and
                    achievements.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search milestones or tech..."
                    aria-label="Search journey milestones"
                    className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pr-9 pl-10 text-sm text-[var(--color-text)] shadow-[var(--shadow-xs)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear milestone search"
                      className="absolute top-1/2 right-3 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Category Filter Tabs */}
              <div
                role="tablist"
                aria-label="Filter journey milestones by category"
                className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
              >
                {journeyFilterCategories.map((cat) => {
                  const isActive = selectedCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                        isActive
                          ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                      }`}
                    >
                      <span>{cat}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--color-section-bg)] text-[var(--color-text-muted)]'
                        }`}
                      >
                        {categoryCounts[cat] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Compact Quick-Jump Chapter Strip */}
              {filteredMilestones.length > 0 && (
                <div className="no-scrollbar flex items-center gap-2 overflow-x-auto pt-1">
                  <span className="shrink-0 text-[11px] font-semibold tracking-wider text-[var(--color-text-muted)] uppercase">
                    Jump to:
                  </span>
                  {filteredMilestones.map((m) => (
                    <a
                      key={m.id}
                      href={`#milestone-${m.id}`}
                      onClick={() => setExpandedId(m.id)}
                      className={`shrink-0 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-colors ${
                        expandedId === m.id
                          ? 'border-[var(--color-primary)] bg-[var(--color-mint)] text-[var(--color-primary)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      {m.stepNumber}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </Reveal>

          {/* Timeline Content */}
          <div className="mt-10">
            <AnimatePresence mode="wait">
              {filteredMilestones.length === 0 ? (
                <motion.div
                  key="journey-empty"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.15 }}
                  className="glass-card mx-auto max-w-lg rounded-3xl p-10 text-center"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <Compass className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[var(--color-text)]">
                    No matching milestones found
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                    Reset filters to browse the full timeline from engineering foundations to
                    DATA SPRINT 2026.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Show All Milestones</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  key={`timeline-${selectedCategory}-${searchQuery}`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="relative"
                >
                  {/* Central Connecting Line (Desktop lg+) / Left Line (Mobile & Tablet) */}
                  <div
                    aria-hidden="true"
                    className="absolute top-2 bottom-2 left-5 w-[2px] bg-gradient-to-b from-[#087443] via-[#10B981] to-[#D1FAE5] lg:left-1/2 lg:-translate-x-1/2"
                  />

                  <div className="space-y-7 lg:space-y-10">
                    {filteredMilestones.map((milestone, idx) => {
                      const isLeftDesktop = idx % 2 === 0;
                      const isExpanded = expandedId === milestone.id;

                      return (
                        <div
                          id={`milestone-${milestone.id}`}
                          key={milestone.id}
                          className={`relative flex items-start pl-14 lg:pl-0 ${
                            isLeftDesktop ? 'lg:justify-start' : 'lg:justify-end'
                          }`}
                        >
                          {/* Timeline Node Marker */}
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedId(isExpanded ? null : milestone.id)
                            }
                            aria-label={`Select milestone ${milestone.title}`}
                            className={`absolute top-5 left-1 z-10 flex h-8 w-8 items-center justify-center rounded-full border-2 border-white font-mono text-xs font-bold transition-transform hover:scale-110 lg:left-1/2 lg:h-10 lg:w-10 lg:-translate-x-1/2 dark:border-[#070E0B] ${
                              isExpanded
                                ? 'bg-[var(--color-button)] text-white ring-4 ring-[var(--color-mint)]'
                                : 'bg-[var(--color-surface)] text-[var(--color-primary)] shadow-sm ring-2 ring-[var(--color-border-emerald)]'
                            }`}
                          >
                            {milestone.stepNumber}
                          </button>

                          {/* Milestone Card */}
                          <div
                            className={`w-full lg:w-[calc(50%-2.5rem)] ${
                              isLeftDesktop ? 'lg:mr-auto' : 'lg:ml-auto'
                            }`}
                          >
                            <article
                              className={`glass-card overflow-hidden rounded-3xl p-5 transition-all sm:p-6 ${
                                isExpanded ? 'ring-2 ring-[var(--color-primary)]' : ''
                              }`}
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-2">
                                  <span
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${
                                      categoryColorStyle[milestone.category]
                                    }`}
                                  >
                                    {categoryIconMap[milestone.category]}
                                    <span>{milestone.category}</span>
                                  </span>
                                  {(milestone.date || milestone.period) && (
                                    <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-0.5 font-mono text-[11px] font-medium text-[var(--color-text-muted)]">
                                      {milestone.date ?? milestone.period}
                                    </span>
                                  )}
                                </div>

                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedId(isExpanded ? null : milestone.id)
                                  }
                                  aria-expanded={isExpanded}
                                  aria-label={`Toggle milestone details for ${milestone.title}`}
                                  className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                                >
                                  <span>{isExpanded ? 'Less' : 'Details'}</span>
                                  <ChevronDown
                                    className={`h-3.5 w-3.5 transition-transform ${
                                      isExpanded ? 'rotate-180' : ''
                                    }`}
                                  />
                                </button>
                              </div>

                              <h3 className="mt-3 text-lg font-bold text-[var(--color-text)] sm:text-xl">
                                {milestone.title}
                              </h3>

                              <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                {milestone.shortDescription}
                              </p>

                              {/* Compact Tech Preview when collapsed */}
                              {!isExpanded && milestone.technologies.length > 0 && (
                                <div className="mt-3.5 flex flex-wrap gap-1.5">
                                  {milestone.technologies.map((tech) => (
                                    <span
                                      key={tech}
                                      className="rounded-lg bg-[var(--color-mint-soft)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--color-primary)]"
                                    >
                                      {tech}
                                    </span>
                                  ))}
                                </div>
                              )}

                              {/* Expanded Inline Milestone Detail Panel */}
                              <AnimatePresence initial={false}>
                                {isExpanded && (
                                  <motion.div
                                    initial={{ opacity: 0, height: 0 }}
                                    animate={{ opacity: 1, height: 'auto' }}
                                    exit={{ opacity: 0, height: 0 }}
                                    transition={{ duration: 0.22 }}
                                    className="overflow-hidden"
                                  >
                                    <div className="mt-4 space-y-4 border-t border-[var(--color-border)] pt-4">
                                      <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                                        {milestone.expandedDescription}
                                      </p>

                                      {milestone.technologies.length > 0 && (
                                        <div>
                                          <div className="text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
                                            Technologies &amp; Topics
                                          </div>
                                          <div className="mt-2 flex flex-wrap gap-1.5">
                                            {milestone.technologies.map((tech) => (
                                              <span
                                                key={tech}
                                                className="rounded-lg bg-[var(--color-mint)] px-2.5 py-1 font-mono text-xs font-semibold text-[var(--color-primary)]"
                                              >
                                                {tech}
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {milestone.relatedProjects.length > 0 && (
                                        <div>
                                          <div className="text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
                                            Related Project Concepts
                                          </div>
                                          <div className="mt-2 flex flex-wrap gap-2">
                                            {milestone.relatedProjects.map((proj) => (
                                              <Link
                                                key={proj.slug}
                                                to={`/projects?project=${proj.slug}`}
                                                className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-mint-soft)]"
                                              >
                                                <Layers className="h-3 w-3" />
                                                <span>{proj.title}</span>
                                              </Link>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      {milestone.relatedAchievements.length > 0 && (
                                        <div>
                                          <div className="text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
                                            Achievement
                                          </div>
                                          <div className="mt-1.5 flex flex-wrap gap-2">
                                            {milestone.relatedAchievements.map((ach) => (
                                              <span
                                                key={ach}
                                                className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]"
                                              >
                                                <Award className="h-3.5 w-3.5" />
                                                <span>{ach}</span>
                                              </span>
                                            ))}
                                          </div>
                                        </div>
                                      )}

                                      <div className="pt-1">
                                        <Link
                                          to={milestone.internalRoute.to}
                                          className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--color-primary)] hover:underline"
                                        >
                                          <span>{milestone.internalRoute.label}</span>
                                          <ArrowRight className="h-3.5 w-3.5" />
                                        </Link>
                                      </div>
                                    </div>
                                  </motion.div>
                                )}
                              </AnimatePresence>
                            </article>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ==================== FUTURE DIRECTION: WHAT'S NEXT? ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                <Target className="h-3.5 w-3.5" />
                <span>Future Direction</span>
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {journeyData.futureDirection.heading}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                {journeyData.futureDirection.description}
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {journeyData.futureDirection.focusAreas.map((area, idx) => (
              <Reveal key={area.id} delay={idx * 0.05}>
                <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-5">
                  <div>
                    <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-mint)] text-[var(--color-primary)]">
                      <Sparkles className="h-4 w-4" />
                    </span>
                    <h3 className="mt-3 text-sm font-bold text-[var(--color-text)]">
                      {area.title}
                    </h3>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                    {area.subtitle}
                  </p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CLOSING SECTION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              <h2 className="text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {journeyData.closing.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                {journeyData.closing.description}
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <span>Explore My Projects</span>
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
    </div>
  );
};
