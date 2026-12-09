import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Brain,
  Cloud,
  Code2,
  Database,
  Download,
  FolderGit2,
  Globe,
  Layers,
  RotateCcw,
  Search,
  Server,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  currentlyExploringSkills,
  getSkillStage,
  SkillCategoryId,
  skillCategories,
  SkillItem,
  SkillStageFilter,
  skillsData,
} from '../../data/skills';
import { profile } from '../../data/profile';
import { projectsData } from '../../data/projects';
import { useUI } from '../../context/UIContext';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { SkillIcon } from '../../components/Visuals/SkillIcon';
import { SkillDetailsModal } from '../../components/Modals/SkillDetailsModal';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

const categoryIconMap: Record<SkillCategoryId, React.ReactNode> = {
  programming: <Code2 className="h-5 w-5" />,
  frontend: <Globe className="h-5 w-5" />,
  backend: <Server className="h-5 w-5" />,
  databases: <Database className="h-5 w-5" />,
  analytics: <BarChart3 className="h-5 w-5" />,
  'ai-ml': <Brain className="h-5 w-5" />,
  'cloud-devops': <Cloud className="h-5 w-5" />,
  tools: <Wrench className="h-5 w-5" />,
};

const smallFilterIconMap: Record<'all' | SkillCategoryId, React.ReactNode> = {
  all: <Layers className="h-3.5 w-3.5" />,
  programming: <Code2 className="h-3.5 w-3.5" />,
  frontend: <Globe className="h-3.5 w-3.5" />,
  backend: <Server className="h-3.5 w-3.5" />,
  databases: <Database className="h-3.5 w-3.5" />,
  analytics: <BarChart3 className="h-3.5 w-3.5" />,
  'ai-ml': <Brain className="h-3.5 w-3.5" />,
  'cloud-devops': <Cloud className="h-3.5 w-3.5" />,
  tools: <Wrench className="h-3.5 w-3.5" />,
};

const skillProjectConnections = [
  {
    skillId: 'python',
    skillLabel: 'Python',
    projectSlug: 'travel-itinerary-planner',
    context: 'Geolocation scripting & destination sequencing with Geopy',
  },
  {
    skillId: 'power-bi',
    skillLabel: 'Power BI',
    projectSlug: 'movie-analytics-dashboard',
    context: 'Interactive KPI exploration & multi-chart movie analytics',
  },
  {
    skillId: 'react',
    skillLabel: 'React & Web Stack',
    projectSlug: 'mentor-connect-app',
    context: 'Student-senior mentorship interface & database workflow',
  },
  {
    skillId: 'rest-apis',
    skillLabel: 'IoT & Telemetry APIs',
    projectSlug: 'air-pollution-micro-monitoring-network',
    context: 'ESP8266 localized sensor readings streamed to ThingSpeak',
  },
];

export const SkillsPage: React.FC = () => {
  const { triggerResumeDownload } = useUI();
  const [selectedCategory, setSelectedCategory] = useState<'all' | SkillCategoryId>('all');
  const [selectedStage, setSelectedStage] = useState<SkillStageFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedSkill, setSelectedSkill] = useState<SkillItem | null>(null);
  const [activeExploringIdx, setActiveExploringIdx] = useState(0);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { all: skillsData.length };
    skillCategories.forEach((cat) => {
      counts[cat.id] = skillsData.filter((s) => s.categories.includes(cat.id)).length;
    });
    return counts;
  }, []);

  const filteredSkills = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return skillsData.filter((skill) => {
      const matchesCat =
        selectedCategory === 'all' || skill.categories.includes(selectedCategory);
      const stage = getSkillStage(skill);
      const matchesStage =
        selectedStage === 'all' ||
        (selectedStage === 'applied' && stage === 'Project & Coursework') ||
        (selectedStage === 'exploring' && stage === 'Active Exploration');
      const matchesSearch =
        !q ||
        skill.name.toLowerCase().includes(q) ||
        skill.description.toLowerCase().includes(q) ||
        skill.usage.toLowerCase().includes(q) ||
        skill.categories.some((c) => c.toLowerCase().includes(q));
      return matchesCat && matchesStage && matchesSearch;
    });
  }, [selectedCategory, selectedStage, searchQuery]);

  const showGroupedOverview =
    selectedCategory === 'all' && selectedStage === 'all' && searchQuery.trim() === '';

  const resetFilters = () => {
    setSelectedCategory('all');
    setSelectedStage('all');
    setSearchQuery('');
  };

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="skills" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <Layers className="h-3.5 w-3.5" />
                <span>{profile.name} &bull; Technical Stack</span>
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                Technical{' '}
                <span className="relative inline-block">
                  <GradientText>Skills</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                Technologies, tools and concepts I&apos;m exploring and using to build practical
                solutions.
              </p>

              <div className="mt-6 flex flex-wrap items-center gap-3">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <span>View Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={triggerResumeDownload}
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Resume</span>
                </button>
              </div>
            </Reveal>

            {/* Minimal Compact SVG Accent (Honors "Avoid a large, unnecessary hero illustration") */}
            <Reveal delay={0.1} className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <div className="glass-card relative flex items-center gap-4 rounded-3xl p-5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--color-mint)] font-mono text-xl font-bold text-[var(--color-primary)]">
                  &#123; &#125;
                </div>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
                    Organized Stack
                  </div>
                  <div className="mt-0.5 text-lg font-bold text-[var(--color-text)]">
                    {skillCategories.length} Core Domains
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    Click any skill for context &amp; projects
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider variant="layered" className="mt-8" />
      </section>

      {/* ==================== INTERACTIVE CATEGORY FILTER & SKILL GRID ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Controls Row */}
          <Reveal>
            <div className="space-y-4">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    Skills &amp; Ecosystem
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Filter by domain, search a specific tool, or select any card for details.
                  </p>
                </div>

                {/* Search Input */}
                <div className="relative w-full md:w-72">
                  <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search technologies..."
                    aria-label="Search technical skills"
                    className="w-full rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] py-2.5 pr-9 pl-10 text-sm text-[var(--color-text)] shadow-[var(--shadow-xs)] placeholder:text-[var(--color-text-muted)] focus:border-[var(--color-primary)] focus:outline-none"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery('')}
                      aria-label="Clear skill search"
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
                aria-label="Filter technical skills by category"
                className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={selectedCategory === 'all'}
                  onClick={() => setSelectedCategory('all')}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                    selectedCategory === 'all'
                      ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                      : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                  }`}
                >
                  {smallFilterIconMap.all}
                  <span>All Skills</span>
                  <span
                    className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      selectedCategory === 'all'
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--color-section-bg)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    {categoryCounts.all}
                  </span>
                </button>

                {skillCategories.map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(cat.id)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                        isActive
                          ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                      }`}
                    >
                      {smallFilterIconMap[cat.id]}
                      <span>{cat.filterLabel}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--color-section-bg)] text-[var(--color-text-muted)]'
                        }`}
                      >
                        {categoryCounts[cat.id]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Practical vs Active Learning Filter Distinction */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold text-[var(--color-text-muted)]">
                    Focus Distinction:
                  </span>
                  {(
                    [
                      { id: 'all', label: 'All Stages' },
                      { id: 'applied', label: 'Project & Coursework' },
                      { id: 'exploring', label: 'Active Exploration' },
                    ] as { id: SkillStageFilter; label: string }[]
                  ).map((stageTab) => (
                    <button
                      key={stageTab.id}
                      type="button"
                      onClick={() => setSelectedStage(stageTab.id)}
                      className={`rounded-full px-3 py-1 font-semibold transition-all ${
                        selectedStage === stageTab.id
                          ? 'bg-[var(--color-mint)] text-[var(--color-primary)] ring-1 ring-[var(--color-border-emerald)]'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      {stageTab.label}
                    </button>
                  ))}
                </div>

                <span className="text-[11px] text-[var(--color-text-muted)]">
                  Practical coursework &amp; active learning shown honestly without arbitrary scores.
                </span>
              </div>
            </div>
          </Reveal>

          {/* Main Skills Content */}
          <div className="mt-8">
            <AnimatePresence mode="wait">
              {showGroupedOverview ? (
                /* Category Panels View (Matches Reference Image Layout cleanly without duplicates) */
                <motion.div
                  key="grouped-overview"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.16 }}
                  className="grid gap-6 md:grid-cols-2 xl:grid-cols-3"
                >
                  {skillCategories.map((category) => {
                    const categorySkills = skillsData.filter(
                      (s) => s.primaryCategory === category.id,
                    );

                    return (
                      <section
                        key={category.id}
                        className="glass-card flex h-full flex-col rounded-3xl p-5 sm:p-6"
                      >
                        <div className="flex items-start gap-3.5">
                          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                            {categoryIconMap[category.id]}
                          </span>
                          <div>
                            <h3 className="text-lg font-bold text-[var(--color-text)]">
                              {category.title}
                            </h3>
                            <p className="mt-0.5 text-xs leading-relaxed text-[var(--color-text-muted)]">
                              {category.subtitle}
                            </p>
                          </div>
                        </div>

                        <div className="mt-5 grid grid-cols-3 gap-2.5 sm:grid-cols-3">
                          {categorySkills.map((skill) => {
                            const isExploring = Boolean(skill.learningStatus);
                            return (
                              <button
                                key={skill.id}
                                type="button"
                                onClick={() => setSelectedSkill(skill)}
                                className="group relative flex flex-col items-center rounded-2xl border border-transparent bg-[var(--color-section-bg)]/60 p-2.5 text-center transition-all hover:-translate-y-0.5 hover:border-[var(--color-border-emerald)] hover:bg-[var(--color-surface)] hover:shadow-[var(--shadow-xs)]"
                              >
                                <div className="transition-transform duration-200 group-hover:scale-105">
                                  <SkillIcon iconKey={skill.iconKey} size="md" />
                                </div>
                                <span className="mt-2 line-clamp-2 text-[11px] font-semibold leading-tight text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                                  {skill.shortLabel ?? skill.name}
                                </span>
                                {isExploring && (
                                  <span className="mt-1 rounded-full bg-[var(--color-mint-soft)] px-1.5 py-0.5 text-[9px] font-semibold text-[var(--color-primary)]">
                                    Exploring
                                  </span>
                                )}
                              </button>
                            );
                          })}
                        </div>
                      </section>
                    );
                  })}
                </motion.div>
              ) : filteredSkills.length === 0 ? (
                /* Empty Search State */
                <motion.div
                  key="skills-empty"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.16 }}
                  className="glass-card mx-auto max-w-lg rounded-3xl p-10 text-center"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <Search className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[var(--color-text)]">
                    No matching technologies found
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                    Try searching another keyword or resetting your active category filter.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Show All Skills</span>
                  </button>
                </motion.div>
              ) : (
                /* Filtered / Search Detailed Cards Grid */
                <motion.div
                  key={`filtered-${selectedCategory}-${searchQuery}`}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                  transition={{ duration: 0.16 }}
                  className="space-y-4"
                >
                  <div className="flex items-center justify-between text-xs text-[var(--color-text-muted)]">
                    <span>
                      Showing <strong className="text-[var(--color-text)]">{filteredSkills.length}</strong>{' '}
                      {filteredSkills.length === 1 ? 'technology' : 'technologies'}
                    </span>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      <RotateCcw className="h-3 w-3" />
                      <span>Back to all categories</span>
                    </button>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {filteredSkills.map((skill) => (
                      <button
                        key={skill.id}
                        type="button"
                        onClick={() => setSelectedSkill(skill)}
                        className="glass-card group flex h-full flex-col items-start rounded-2xl p-5 text-left"
                      >
                        <div className="flex w-full items-start justify-between gap-3">
                          <div className="flex items-center gap-3">
                            <SkillIcon iconKey={skill.iconKey} size="md" />
                            <div>
                              <h3 className="text-base font-bold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                                {skill.name}
                              </h3>
                              <span className="text-[11px] font-medium text-[var(--color-text-muted)]">
                                {skillCategories.find((c) => c.id === skill.primaryCategory)?.title}
                              </span>
                            </div>
                          </div>
                          {skill.relatedProjectSlugs.length > 0 && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[var(--color-mint-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">
                              <FolderGit2 className="h-3 w-3" />
                              <span>{skill.relatedProjectSlugs.length}</span>
                            </span>
                          )}
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                          {skill.description}
                        </p>

                        <div className="mt-3 flex w-full items-center justify-between gap-2 pt-1">
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${
                              skill.learningStatus
                                ? 'bg-[var(--color-mint-soft)] text-[var(--color-primary)]'
                                : 'border border-[var(--color-border)] text-[var(--color-text-muted)]'
                            }`}
                          >
                            {skill.learningStatus ?? getSkillStage(skill)}
                          </span>

                          <div className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)]">
                            <span>Details</span>
                            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                          </div>
                        </div>
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ==================== SKILL TO PROJECT CONNECTIONS ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <FolderGit2 className="h-3.5 w-3.5" />
                  <span>Applied in Projects</span>
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  How Skills Connect to Work
                </h2>
              </div>
              <Link
                to="/projects"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] hover:underline"
              >
                <span>Open full project gallery</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {skillProjectConnections.map((conn, idx) => {
              const project = projectsData.find((p) => p.slug === conn.projectSlug);
              if (!project) return null;
              return (
                <Reveal key={conn.projectSlug} delay={idx * 0.06}>
                  <Link
                    to={`/projects?project=${project.slug}`}
                    className="glass-card group flex items-center justify-between gap-4 rounded-2xl p-5"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                        <span className="rounded-md bg-[var(--color-mint)] px-2.5 py-0.5 text-[var(--color-primary)]">
                          {conn.skillLabel}
                        </span>
                        <ArrowRight className="h-3.5 w-3.5 text-[var(--color-text-muted)]" />
                        <span className="text-[var(--color-text)]">{project.title}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {conn.context}
                      </p>
                    </div>
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[var(--color-mint-soft)] text-[var(--color-primary)] transition-transform group-hover:translate-x-0.5">
                      <ArrowRight className="h-4 w-4" />
                    </span>
                  </Link>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== CURRENTLY EXPLORING ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Active Learning Tracks</span>
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                Currently Exploring
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-text-secondary)]">
                Ongoing study areas I&apos;m deepening through hands-on experimentation.
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.08} className="mt-8">
            <div className="flex flex-wrap justify-center gap-2.5">
              {currentlyExploringSkills.map((topic, idx) => {
                const active = idx === activeExploringIdx;
                return (
                  <button
                    key={topic.id}
                    type="button"
                    onClick={() => setActiveExploringIdx(idx)}
                    className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                      active
                        ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                    }`}
                  >
                    {topic.name}
                  </button>
                );
              })}
            </div>

            <motion.div
              key={currentlyExploringSkills[activeExploringIdx].id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.18 }}
              className="glass-card mx-auto mt-5 max-w-xl rounded-2xl px-5 py-4 text-center"
            >
              <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                {currentlyExploringSkills[activeExploringIdx].domain} • In Progress
              </span>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {currentlyExploringSkills[activeExploringIdx].note}
              </p>
            </motion.div>
          </Reveal>
        </div>
      </section>

      {/* ==================== CLOSING SECTION ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              <h2 className="text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                Skills Grow Through Building.
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                I&apos;m continuously learning, experimenting and applying new technologies through
                practical projects.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <span>Explore Projects</span>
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
                <Link to="/experience" className="transition-colors hover:text-[var(--color-primary)]">
                  Experience &amp; Internships
                </Link>
                <Link to="/skills/achievements" className="transition-colors hover:text-[var(--color-primary)]">
                  Achievements &amp; Certifications
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Lightweight Skill Details Modal */}
      <SkillDetailsModal skill={selectedSkill} onClose={() => setSelectedSkill(null)} />
    </div>
  );
};
