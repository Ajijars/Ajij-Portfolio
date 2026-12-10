import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  Code2,
  Cpu,
  ExternalLink,
  FolderGit2,
  GitCompare,
  Github,
  Layers,
  RotateCcw,
  Search,
  Sparkles,
  Wifi,
  X,
} from 'lucide-react';
import {
  allProjectTechnologies,
  findProjectBySlug,
  ProjectCategory,
  projectFilterCategories,
  ProjectRecord,
  projectsData,
} from '../../data/projects';
import { sanitizeHref } from '../../data/overrides';
import { profile } from '../../data/profile';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { ProjectThumbnail } from '../../components/Visuals/ProjectThumbnails';
import { ProjectDetailsModal } from '../../components/Modals/ProjectDetailsModal';
import { ProjectComparisonPanel } from '../../components/Projects/ProjectComparisonPanel';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

const categoryIconMap: Record<'All' | ProjectCategory, React.ReactNode> = {
  All: <Layers className="h-3.5 w-3.5" />,
  'Web Development': <Code2 className="h-3.5 w-3.5" />,
  'Data Analytics': <BarChart3 className="h-3.5 w-3.5" />,
  Python: <Code2 className="h-3.5 w-3.5" />,
  'AI / ML': <Cpu className="h-3.5 w-3.5" />,
  IoT: <Wifi className="h-3.5 w-3.5" />,
  Cloud: <Layers className="h-3.5 w-3.5" />,
};

export const ProjectsPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState<'All' | ProjectCategory>('All');
  const [selectedStatus, setSelectedStatus] = useState<'All' | 'Completed' | 'Concept'>('All');
  const [selectedTech, setSelectedTech] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'featured' | 'completed-first' | 'title-asc'>('featured');
  const [searchQuery, setSearchQuery] = useState('');
  const [compareSlugs, setCompareSlugs] = useState<string[]>([]);
  const [activeProject, setActiveProject] = useState<ProjectRecord | null>(null);

  // Sync URL query param (?project=slug) with Project Details modal
  useEffect(() => {
    const slug = searchParams.get('project');
    if (slug) {
      const matched = findProjectBySlug(slug);
      if (matched) setActiveProject(matched);
    }
  }, [searchParams]);

  const openProjectDetails = (project: ProjectRecord) => {
    setActiveProject(project);
    setSearchParams({ project: project.slug });
  };

  const closeProjectDetails = () => {
    setActiveProject(null);
    if (searchParams.has('project')) {
      const next = new URLSearchParams(searchParams);
      next.delete('project');
      setSearchParams(next);
    }
  };

  const spotlightProject = useMemo(
    () => projectsData.find((p) => p.spotlight) || projectsData[0],
    [],
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: projectsData.length };
    projectFilterCategories.forEach((cat) => {
      if (cat !== 'All') {
        counts[cat] = projectsData.filter(
          (p) => p.category === cat || p.categories.includes(cat),
        ).length;
      }
    });
    return counts;
  }, []);

  const statusCounts = useMemo(() => {
    const completed = projectsData.filter((p) => p.status === 'Completed').length;
    return {
      All: projectsData.length,
      Completed: completed,
      Concept: projectsData.length - completed,
    };
  }, []);

  const completedSlugs = useMemo(
    () => projectsData.filter((p) => p.status === 'Completed').slice(0, 3).map((p) => p.slug),
    [],
  );

  const toggleCompareSlug = (slug: string) => {
    setCompareSlugs((prev) => {
      if (prev.includes(slug)) return prev.filter((item) => item !== slug);
      if (prev.length >= 3) return [...prev.slice(1), slug];
      return [...prev, slug];
    });
  };

  const comparedProjects = useMemo(
    () =>
      compareSlugs
        .map((slug) => projectsData.find((p) => p.slug === slug))
        .filter((p): p is ProjectRecord => Boolean(p)),
    [compareSlugs],
  );

  const filteredProjects = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const matched = projectsData.filter((project) => {
      const matchesCategory =
        selectedCategory === 'All' ||
        project.category === selectedCategory ||
        project.categories.includes(selectedCategory);

      const matchesStatus =
        selectedStatus === 'All' ||
        (selectedStatus === 'Completed'
          ? project.status === 'Completed'
          : project.status !== 'Completed');

      const matchesTech =
        selectedTech === 'All' || project.technologies.includes(selectedTech);

      const matchesQuery =
        !q ||
        project.title.toLowerCase().includes(q) ||
        project.shortDescription.toLowerCase().includes(q) ||
        project.technologies.some((t) => t.toLowerCase().includes(q)) ||
        project.category.toLowerCase().includes(q);

      return matchesCategory && matchesStatus && matchesTech && matchesQuery;
    });

    if (sortBy === 'completed-first') {
      return [...matched].sort(
        (a, b) =>
          Number(b.status === 'Completed') - Number(a.status === 'Completed') ||
          Number(b.featuredOnHome) - Number(a.featuredOnHome),
      );
    }
    if (sortBy === 'title-asc') {
      return [...matched].sort((a, b) => a.title.localeCompare(b.title));
    }
    return matched;
  }, [selectedCategory, selectedStatus, selectedTech, searchQuery, sortBy]);

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedStatus !== 'All' ||
    selectedTech !== 'All' ||
    sortBy !== 'featured' ||
    searchQuery.trim() !== '';

  const resetFilters = () => {
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSelectedTech('All');
    setSortBy('featured');
    setSearchQuery('');
  };

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="projects" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-7">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <FolderGit2 className="h-3.5 w-3.5" />
                <span>{profile.name} &bull; Portfolio</span>
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                My{' '}
                <span className="relative inline-block">
                  <GradientText>Projects</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                Turning ideas into practical solutions through code, creativity and continuous
                experimentation.
              </p>
            </Reveal>

            {/* Compact Developer Laptop + Analytics Hero SVG (Matches Reference Mockup) */}
            <Reveal delay={0.1} className="hidden lg:col-span-5 lg:block">
              <div className="relative mx-auto max-w-sm">
                <svg viewBox="0 0 340 200" fill="none" className="w-full" aria-hidden="true">
                  <ellipse cx="170" cy="172" rx="135" ry="16" fill="var(--color-mint)" fillOpacity="0.65" />
                  {/* Potted Plant */}
                  <rect x="44" y="132" width="24" height="28" rx="6" fill="#064E3B" />
                  <path d="M56 132 C42 114 40 94 56 84 C68 96 66 114 56 132 Z" fill="#10B981" />
                  <path d="M56 132 C72 118 78 102 68 92 C58 102 54 118 56 132 Z" fill="#087443" />
                  {/* Laptop Screen */}
                  <rect x="92" y="48" width="152" height="102" rx="12" fill="#064E3B" />
                  <rect x="100" y="56" width="136" height="84" rx="7" fill="#0A2E22" />
                  <text
                    x="168"
                    y="108"
                    textAnchor="middle"
                    fill="#34D399"
                    fontSize="28"
                    fontWeight="700"
                    fontFamily="monospace"
                  >
                    &lt;/&gt;
                  </text>
                  {/* Laptop Base */}
                  <path d="M74 150 H262 L272 162 H64 Z" fill="#CBD5E1" />
                  <rect x="148" y="152" width="40" height="4" rx="2" fill="#94A3B8" />
                  {/* Floating Chart Card */}
                  <rect
                    x="228"
                    y="24"
                    width="88"
                    height="62"
                    rx="12"
                    fill="var(--color-surface)"
                    stroke="var(--color-border-emerald)"
                    strokeWidth="2"
                  />
                  {[18, 28, 22, 34, 40].map((h, i) => (
                    <rect
                      key={i}
                      x={242 + i * 13}
                      y={74 - h}
                      width="8"
                      height={h}
                      rx="2.5"
                      fill={i >= 3 ? 'var(--color-primary)' : '#34D399'}
                    />
                  ))}
                </svg>
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider variant="floating" className="mt-4" />
      </section>

      {/* ==================== FEATURED PROJECT SPOTLIGHT ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-panel overflow-hidden rounded-[2rem] p-6 sm:p-8 lg:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-6">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                      <Sparkles className="h-3.5 w-3.5" />
                      <span>Featured Spotlight</span>
                    </span>
                    <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]">
                      {spotlightProject.status}
                    </span>
                  </div>

                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    {spotlightProject.title}
                  </h2>

                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                    {spotlightProject.shortDescription}
                  </p>

                  <div className="flex flex-wrap gap-2">
                    {spotlightProject.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-lg bg-[var(--color-mint-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--color-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => openProjectDetails(spotlightProject)}
                      className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                    >
                      <span>Quick Preview</span>
                      <ArrowRight className="h-4 w-4" />
                    </button>

                    <Link
                      to={`/projects/${spotlightProject.slug}`}
                      className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-mint)]"
                    >
                      <span>Case Study</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>

                    {sanitizeHref(spotlightProject.githubUrl) && (
                      <a
                        href={sanitizeHref(spotlightProject.githubUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                      >
                        <Github className="h-4 w-4" />
                        <span>GitHub</span>
                      </a>
                    )}

                    {sanitizeHref(spotlightProject.liveUrl) && (
                      <a
                        href={sanitizeHref(spotlightProject.liveUrl)!}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                      >
                        <ExternalLink className="h-4 w-4" />
                        <span>Live Demo</span>
                      </a>
                    )}
                  </div>
                </div>

                {/* Dashboard-style Preview Container */}
                <div className="lg:col-span-6">
                  <div className="overflow-hidden rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-surface)] p-3 shadow-[var(--shadow-md)]">
                    <ProjectThumbnail variant={spotlightProject.thumbnailVariant} />
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== FILTERABLE PROJECT COLLECTION ==================== */}
      <section className="py-14 sm:py-18">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Controls Header: Search + Category Pills + Tech Filters */}
          <Reveal>
            <div className="space-y-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    Project Collection
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Editable portfolio records spanning web, analytics, Python, and IoT concepts.
                  </p>
                </div>

                {/* Search, Sort & Comparison Bar */}
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative w-full sm:w-64">
                    <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--color-text-muted)]" />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Search projects or stack..."
                      aria-label="Search projects"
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

                  <select
                    aria-label="Sort projects"
                    value={sortBy}
                    onChange={(e) =>
                      setSortBy(e.target.value as 'featured' | 'completed-first' | 'title-asc')
                    }
                    className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-xs font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] focus:border-[var(--color-primary)] focus:outline-none"
                  >
                    <option value="featured">Sort: Featured</option>
                    <option value="completed-first">Sort: Completed First</option>
                    <option value="title-asc">Sort: A – Z</option>
                  </select>

                  {completedSlugs.length >= 2 && (
                    <button
                      type="button"
                      onClick={() =>
                        setCompareSlugs((prev) =>
                          prev.length === completedSlugs.length &&
                          completedSlugs.every((s) => prev.includes(s))
                            ? []
                            : completedSlugs,
                        )
                      }
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                        compareSlugs.length > 0
                          ? 'border-[var(--color-primary)] bg-[var(--color-mint)] text-[var(--color-primary)]'
                          : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                      }`}
                    >
                      <GitCompare className="h-3.5 w-3.5" />
                      <span>
                        {compareSlugs.length > 0
                          ? `Comparing (${compareSlugs.length}/3)`
                          : `Compare Completed (${completedSlugs.length})`}
                      </span>
                    </button>
                  )}
                </div>
              </div>

              {/* Status Filter Row (Completed vs Concept clarity) */}
              <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by build status">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">Status:</span>
                {(['All', 'Completed', 'Concept'] as const).map((statusOption) => {
                  const active = selectedStatus === statusOption;
                  return (
                    <button
                      key={statusOption}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setSelectedStatus(statusOption)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition-colors ${
                        active
                          ? 'bg-[var(--color-button)] text-white'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
                      }`}
                    >
                      <span>{statusOption}</span>
                      <span className="font-mono text-[10px] opacity-80">
                        {statusCounts[statusOption]}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Category Filter Bar (Horizontally scrollable on mobile, wraps nicely on tablet+) */}
              <div
                role="tablist"
                aria-label="Filter projects by category"
                className="no-scrollbar flex items-center gap-2 overflow-x-auto pb-1 sm:flex-wrap"
              >
                {projectFilterCategories.map((category) => {
                  const isActive = selectedCategory === category;
                  return (
                    <button
                      key={category}
                      type="button"
                      role="tab"
                      aria-selected={isActive}
                      onClick={() => setSelectedCategory(category)}
                      className={`inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition-all sm:text-sm ${
                        isActive
                          ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                      }`}
                    >
                      {categoryIconMap[category]}
                      <span>{category}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                          isActive
                            ? 'bg-white/20 text-white'
                            : 'bg-[var(--color-section-bg)] text-[var(--color-text-muted)]'
                        }`}
                      >
                        {categoryCounts[category] ?? 0}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Technology Sub-Filter Pills */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                  Technology:
                </span>
                <button
                  type="button"
                  onClick={() => setSelectedTech('All')}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                    selectedTech === 'All'
                      ? 'bg-[var(--color-mint)] font-semibold text-[var(--color-primary)]'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-section-bg)]'
                  }`}
                >
                  All Tech
                </button>
                {allProjectTechnologies.map((tech) => (
                  <button
                    key={tech}
                    type="button"
                    onClick={() => setSelectedTech(tech === selectedTech ? 'All' : tech)}
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs transition-colors ${
                      selectedTech === tech
                        ? 'bg-[var(--color-mint)] font-semibold text-[var(--color-primary)]'
                        : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
                    }`}
                  >
                    {tech}
                  </button>
                ))}

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="ml-auto inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Reset</span>
                  </button>
                )}
              </div>
            </div>
          </Reveal>

          {/* Side-by-Side Comparison Matrix */}
          <ProjectComparisonPanel
            projects={comparedProjects}
            onRemove={(slug) => setCompareSlugs((prev) => prev.filter((item) => item !== slug))}
            onClear={() => setCompareSlugs([])}
          />

          {/* Filtered Grid or Empty State */}
          <div className="mt-8">
            <AnimatePresence mode="popLayout">
              {filteredProjects.length === 0 ? (
                <motion.div
                  key="empty-projects"
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="glass-card mx-auto max-w-lg rounded-3xl p-10 text-center"
                >
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <FolderGit2 className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-[var(--color-text)]">
                    No matching projects found
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                    No projects currently match{' '}
                    <span className="font-semibold text-[var(--color-primary)]">
                      {selectedCategory !== 'All' ? selectedCategory : 'your filter'}
                    </span>
                    . New experiments and entries can be added anytime in{' '}
                    <code className="font-mono text-xs">src/data/projects.ts</code>.
                  </p>
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="mt-5 inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                  >
                    <RotateCcw className="h-4 w-4" />
                    <span>Show All Projects</span>
                  </button>
                </motion.div>
              ) : (
                <motion.div
                  layout
                  className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"
                >
                  {filteredProjects.map((project) => (
                    <motion.article
                      layout
                      key={project.id}
                      initial={{ opacity: 0, scale: 0.97 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.25 }}
                      className="glass-card group flex h-full flex-col overflow-hidden rounded-3xl p-5"
                    >
                      {/* Thumbnail Preview */}
                      <div className="relative overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)]">
                        <div className="transition-transform duration-500 ease-out group-hover:scale-[1.05]">
                          <ProjectThumbnail variant={project.thumbnailVariant} />
                        </div>
                        <span className="absolute top-3 left-3 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)] shadow-sm backdrop-blur-sm dark:bg-[#0D1A14]/90">
                          {project.category}
                        </span>
                        <span className="absolute top-3 right-3 rounded-full border border-[var(--color-border)] bg-white/90 px-2.5 py-0.5 text-[10px] font-medium text-[var(--color-text-secondary)] backdrop-blur-sm dark:bg-[#0D1A14]/90">
                          {project.status}
                        </span>
                      </div>

                      {/* Card Content */}
                      <div className="mt-5 flex flex-1 flex-col">
                        <h3 className="text-lg font-bold text-[var(--color-text)] transition-colors group-hover:text-[var(--color-primary)]">
                          {project.title}
                        </h3>
                        <p className="mt-2 flex-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                          {project.shortDescription}
                        </p>

                        {/* Tech Badges */}
                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {project.technologies.map((tech) => (
                            <span
                              key={tech}
                              className="rounded-lg bg-[var(--color-mint-soft)] px-2.5 py-1 font-mono text-[11px] font-medium text-[var(--color-primary)]"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>

                        {/* Actions */}
                        <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-[var(--color-border)] pt-4">
                          <Link
                            to={`/projects/${project.slug}`}
                            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                          >
                            <span>View Details</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>

                          <button
                            type="button"
                            onClick={() => openProjectDetails(project)}
                            className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                          >
                            <span>Quick View</span>
                          </button>

                          <button
                            type="button"
                            aria-pressed={compareSlugs.includes(project.slug)}
                            aria-label={`Compare ${project.title}`}
                            onClick={() => toggleCompareSlug(project.slug)}
                            className={`inline-flex items-center gap-1 rounded-full border px-3 py-2 text-xs font-semibold transition-colors ${
                              compareSlugs.includes(project.slug)
                                ? 'border-[var(--color-primary)] bg-[var(--color-mint)] text-[var(--color-primary)]'
                                : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                            }`}
                          >
                            <GitCompare className="h-3.5 w-3.5" />
                            <span>{compareSlugs.includes(project.slug) ? 'Selected' : 'Compare'}</span>
                          </button>

                          {sanitizeHref(project.githubUrl) && (
                            <a
                              href={sanitizeHref(project.githubUrl)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                            >
                              <Github className="h-3.5 w-3.5" />
                              <span>GitHub</span>
                            </a>
                          )}

                          {sanitizeHref(project.liveUrl) && (
                            <a
                              href={sanitizeHref(project.liveUrl)!}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border)] px-3 py-2 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                            >
                              <ExternalLink className="h-3.5 w-3.5" />
                              <span>Live</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </motion.article>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* ==================== CALL TO ACTION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              <h2 className="text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                Have an Interesting Idea?
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                I&apos;m always interested in exploring new ideas and building meaningful technology
                solutions.
              </p>
              <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <span>Contact Me</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <Link
                  to="/skills"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <span>Explore My Skills</span>
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                <Link to="/about" className="transition-colors hover:text-[var(--color-primary)]">
                  About {profile.name}
                </Link>
                <Link to="/experience" className="transition-colors hover:text-[var(--color-primary)]">
                  Experience &amp; Exposure
                </Link>
                {profile.social.github && (
                  <a
                    href={profile.social.github}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Repositories on GitHub
                  </a>
                )}
                {profile.social.linkedin && (
                  <a
                    href={profile.social.linkedin}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Connect on LinkedIn
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* Project Details Modal */}
      <ProjectDetailsModal project={activeProject} onClose={closeProjectDetails} />
    </div>
  );
};
