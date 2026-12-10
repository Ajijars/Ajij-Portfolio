import React, { useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Cpu,
  ExternalLink,
  Github,
  Image as ImageIcon,
  Layers,
  Lightbulb,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
  Target,
  Users,
  Wrench,
  X,
  ZoomIn,
} from 'lucide-react';
import {
  CaseStudyFeatureIcon,
  findProjectBySlug,
  ProjectGalleryItem,
  projectsData,
} from '../../data/projects';
import { sanitizeHref } from '../../data/overrides';
import { useDialogA11y } from '../../hooks/useDialogA11y';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { ProjectThumbnail } from '../../components/Visuals/ProjectThumbnails';
import { SkillIcon } from '../../components/Visuals/SkillIcon';
import { NotFoundPage } from '../NotFound/NotFoundPage';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';

const featureIconMap: Record<CaseStudyFeatureIcon, React.ReactNode> = {
  map: <MapPin className="h-5 w-5" />,
  compass: <Compass className="h-5 w-5" />,
  users: <Users className="h-5 w-5" />,
  barChart: <BarChart3 className="h-5 w-5" />,
  clock: <Clock className="h-5 w-5" />,
  cpu: <Cpu className="h-5 w-5" />,
  shield: <ShieldCheck className="h-5 w-5" />,
  layers: <Layers className="h-5 w-5" />,
  search: <Search className="h-5 w-5" />,
  sparkles: <Sparkles className="h-5 w-5" />,
};

export const ProjectCaseStudyPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = findProjectBySlug(slug);
  const [lightboxItem, setLightboxItem] = useState<ProjectGalleryItem | null>(null);
  const lightboxRef = useRef<HTMLDivElement | null>(null);

  useDialogA11y(Boolean(lightboxItem), lightboxRef, () => setLightboxItem(null));

  // 404 / Project Not Found state
  if (!project) {
    return (
      <NotFoundPage
        badgeText="Project Not Found"
        heading="Project Not Found"
        description={`No project case study matches "${slug ?? ''}". Explore existing projects or return to the homepage below.`}
      />
    );
  }

  const currentIdx = projectsData.findIndex((p) => p.id === project.id);
  const prevProject =
    currentIdx > 0 ? projectsData[currentIdx - 1] : projectsData[projectsData.length - 1];
  const nextProject =
    currentIdx < projectsData.length - 1 ? projectsData[currentIdx + 1] : projectsData[0];

  const relatedProjects = project.caseStudy.relatedSlugs
    .map((relSlug) => projectsData.find((p) => p.slug === relSlug))
    .filter((p): p is NonNullable<typeof p> => Boolean(p && p.id !== project.id))
    .slice(0, 3);

  const { caseStudy } = project;

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== HERO & BREADCRUMB ==================== */}
      <section className="relative overflow-hidden pt-6 pb-0 sm:pt-10">
        <PageAmbientBackdrop preset="projects" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Breadcrumb Navigation */}
          <nav
            aria-label="Breadcrumb"
            className="flex flex-wrap items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]"
          >
            <Link to="/" className="hover:text-[var(--color-primary)]">
              Home
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <Link to="/projects" className="hover:text-[var(--color-primary)]">
              Projects
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
            <span className="font-semibold text-[var(--color-primary)]">{project.title}</span>
          </nav>

          <div className="mt-6 grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="space-y-4 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  {project.category}
                </span>
                <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)]">
                  Status: {project.status}
                </span>
              </div>

              <h1 className="text-3xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                {project.title}
                <SwooshUnderline className="mt-1.5 h-3 max-w-[200px]" />
              </h1>

              <p className="max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                {project.shortDescription}
              </p>

              {/* Tech Stack Badges */}
              <div className="flex flex-wrap gap-2 pt-1">
                {project.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-lg bg-[var(--color-mint-soft)] px-3 py-1 font-mono text-xs font-semibold text-[var(--color-primary)]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              {/* Action Buttons (External URLs only when genuinely configured) */}
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/projects"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Projects</span>
                </Link>

                {sanitizeHref(project.githubUrl) && (
                  <a
                    href={sanitizeHref(project.githubUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub Repository</span>
                  </a>
                )}

                {sanitizeHref(project.liveUrl) && (
                  <a
                    href={sanitizeHref(project.liveUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-colors hover:bg-[var(--color-button-hover)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            </Reveal>

            {/* Visual Preview */}
            <Reveal delay={0.1} className="lg:col-span-5">
              <div className="glass-card overflow-hidden rounded-3xl p-4">
                {project.screenshots.length > 0 ? (
                  <img
                    src={project.screenshots[0]}
                    alt={`${project.title} preview`}
                    loading="eager"
                    decoding="async"
                    className="max-h-64 w-full rounded-2xl object-cover"
                  />
                ) : (
                  <ProjectThumbnail variant={project.thumbnailVariant} />
                )}
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider className="mt-8" />
      </section>

      {/* ==================== PROJECT OVERVIEW ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                Overview
              </span>
              <h2 className="mt-3 text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                Project Overview
              </h2>
            </div>

            <div className="mt-7 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {[
                { label: 'What It Is', value: caseStudy.overview.whatItIs },
                { label: 'Why Created', value: caseStudy.overview.whyCreated },
                { label: 'Intended Users', value: caseStudy.overview.intendedUsers },
                { label: 'Primary Objective', value: caseStudy.overview.primaryObjective },
              ].map((item) => (
                <div key={item.label} className="glass-card rounded-2xl p-5">
                  <div className="font-mono text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
                    {item.label}
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {item.value}
                  </p>
                </div>
              ))}
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== PROBLEM STATEMENT & SOLUTION ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-14 px-4 sm:px-6 lg:px-8">
          {/* Problem Statement */}
          <Reveal>
            <div className="grid gap-8 lg:grid-cols-12">
              <div className="lg:col-span-4">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <Target className="h-3.5 w-3.5" />
                  <span>Problem Statement</span>
                </span>
                <h2 className="mt-3 text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                  The Challenge
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {caseStudy.problem.whyUseful}
                </p>
              </div>

              <div className="grid gap-4 sm:grid-cols-3 lg:col-span-8">
                {[
                  { title: 'Existing Challenge', body: caseStudy.problem.existingChallenge },
                  { title: 'User Difficulties', body: caseStudy.problem.userDifficulties },
                  { title: 'Current Limitations', body: caseStudy.problem.existingLimitations },
                ].map((card) => (
                  <div key={card.title} className="glass-card rounded-2xl p-5">
                    <h3 className="text-sm font-bold text-[var(--color-text)]">{card.title}</h3>
                    <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      {card.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>

          {/* Solution & Workflow */}
          <Reveal>
            <div className="glass-card rounded-[2rem] border border-[var(--color-border-emerald)] p-6 sm:p-8">
              <div className="grid gap-8 lg:grid-cols-12">
                <div className="space-y-4 lg:col-span-6">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                    <Lightbulb className="h-3.5 w-3.5" />
                    <span>Proposed Solution</span>
                  </span>
                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    How It Approaches the Problem
                  </h2>
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {caseStudy.solution.proposedApproach}
                  </p>
                  <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
                    <strong>UX Focus:</strong> {caseStudy.solution.userExperience}
                  </p>

                  {/* Workflow Steps */}
                  <div className="pt-2">
                    <div className="text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                      Core Workflow
                    </div>
                    <ol className="mt-2.5 space-y-2">
                      {caseStudy.solution.mainWorkflow.map((step, idx) => (
                        <li
                          key={step}
                          className="flex items-start gap-2.5 text-sm text-[var(--color-text-secondary)]"
                        >
                          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--color-mint)] font-mono text-[11px] font-bold text-[var(--color-primary)]">
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                </div>

                {/* Implemented vs Planned Separation */}
                <div className="space-y-4 lg:col-span-6">
                  <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-5">
                    <div className="text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                      Implemented Features
                    </div>
                    {caseStudy.solution.implementedFeatures.length > 0 ? (
                      <ul className="mt-2.5 space-y-1.5">
                        {caseStudy.solution.implementedFeatures.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs text-[var(--color-text-secondary)]"
                          >
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="mt-2 text-xs text-[var(--color-text-muted)]">
                        Currently documented as a <strong>{project.status}</strong>; implemented
                        production builds are not claimed yet.
                      </p>
                    )}
                  </div>

                  {caseStudy.solution.plannedFeatures.length > 0 && (
                    <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5">
                      <div className="text-xs font-bold tracking-wider text-[var(--color-text)] uppercase">
                        Planned / Proposed Functionality
                      </div>
                      <ul className="mt-2.5 space-y-1.5">
                        {caseStudy.solution.plannedFeatures.map((feat) => (
                          <li
                            key={feat}
                            className="flex items-start gap-2 text-xs text-[var(--color-text-secondary)]"
                          >
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" />
                            <span>{feat}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== KEY FEATURES & TECH STACK ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          {/* Key Features */}
          <div>
            <Reveal>
              <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                Key Features
              </h2>
            </Reveal>

            <div className="mt-7 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {caseStudy.features.map((feat, idx) => (
                <Reveal key={feat.title} delay={idx * 0.06}>
                  <div className="glass-card flex h-full flex-col rounded-2xl p-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                      {featureIconMap[feat.icon]}
                    </span>
                    <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">
                      {feat.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                      {feat.description}
                    </p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Categorized Technology Stack (Strictly genuine project technologies) */}
          <div>
            <Reveal>
              <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                Technology Stack
              </h2>
              <p className="mt-1.5 text-sm text-[var(--color-text-secondary)]">
                Technologies genuinely associated with {project.title}.
              </p>
            </Reveal>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {caseStudy.categorizedTechStack.map((group) => (
                <Reveal key={group.category}>
                  <div className="glass-card h-full rounded-2xl p-5">
                    <div className="font-mono text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                      {group.category}
                    </div>
                    <div className="mt-3.5 flex flex-wrap gap-2.5">
                      {group.items.map((tech) => (
                        <div
                          key={tech.name}
                          className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2"
                        >
                          {tech.iconKey && <SkillIcon iconKey={tech.iconKey} size="sm" />}
                          <span className="text-xs font-semibold text-[var(--color-text)]">
                            {tech.name}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== ARCHITECTURE, GALLERY & PROCESS ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          {/* Architecture & Workflow */}
          <Reveal>
            <div className="glass-card rounded-3xl p-6 sm:p-8">
              <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                Architecture &amp; Workflow
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
                {caseStudy.architecture.summary}
              </p>

              {caseStudy.architecture.available && caseStudy.architecture.nodes ? (
                <div className="mt-6 grid gap-4 md:grid-cols-3">
                  {caseStudy.architecture.nodes.map((node, i) => (
                    <div
                      key={node.label}
                      className="relative rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-5"
                    >
                      <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                        STAGE 0{i + 1}
                      </span>
                      <h3 className="mt-1 text-base font-bold text-[var(--color-text)]">
                        {node.label}
                      </h3>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {node.role}
                      </p>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  <strong>Editable Architecture Placeholder:</strong>{' '}
                  {caseStudy.architecture.placeholderNote ||
                    'System architecture diagram is omitted until implementation details are finalized.'}
                </div>
              )}
            </div>
          </Reveal>

          {/* Screenshots & Gallery */}
          <Reveal>
            <div>
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    Screenshots &amp; Visual Preview
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Authentic visual previews and conceptual gallery.
                  </p>
                </div>
              </div>

              {project.gallery.length > 0 ? (
                <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {project.gallery.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      className="glass-card group overflow-hidden rounded-2xl text-left"
                    >
                      <div className="relative aspect-video overflow-hidden bg-[var(--color-section-bg)]">
                        <img
                          src={item.src}
                          alt={item.alt}
                          loading="lazy"
                          decoding="async"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                        <span className="absolute right-3 bottom-3 flex h-8 w-8 items-center justify-center rounded-full bg-black/60 text-white opacity-0 transition-opacity group-hover:opacity-100">
                          <ZoomIn className="h-4 w-4" />
                        </span>
                      </div>
                      <div className="p-4">
                        <div className="text-xs font-semibold text-[var(--color-text)]">
                          {item.caption}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <div className="glass-card mt-6 grid items-center gap-6 rounded-3xl p-6 sm:grid-cols-12">
                  <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-3 sm:col-span-5">
                    <ProjectThumbnail variant={project.thumbnailVariant} />
                  </div>
                  <div className="space-y-2 sm:col-span-7">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                      <ImageIcon className="h-3.5 w-3.5" />
                      <span>No Fake Screenshots Generated</span>
                    </span>
                    <h3 className="text-lg font-bold text-[var(--color-text)]">
                      Conceptual Preview Only
                    </h3>
                    <p className="text-xs leading-relaxed text-[var(--color-text-secondary)]">
                      Because {project.title} is currently recorded as{' '}
                      <strong>{project.status}</strong>, genuine application screenshots have not
                      been added yet. Real images added to{' '}
                      <code className="font-mono">gallery</code> in{' '}
                      <code className="font-mono">src/data/projects.ts</code> automatically render
                      with click-to-enlarge lightbox support.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </Reveal>

          {/* Development Process & Challenges/Learnings */}
          <div className="grid gap-8 lg:grid-cols-12">
            {/* Development Process */}
            <Reveal className="lg:col-span-5">
              <div className="glass-card h-full rounded-3xl p-6">
                <h2 className="text-xl font-extrabold text-[var(--color-text)]">
                  Development Process
                </h2>
                <div className="mt-5 space-y-4 border-l-2 border-[var(--color-mint)] pl-5">
                  {caseStudy.developmentProcess.map((step) => (
                    <div key={step.stage} className="relative">
                      <span
                        aria-hidden="true"
                        className="absolute top-1.5 -left-[25px] h-2.5 w-2.5 rounded-full bg-[var(--color-primary)]"
                      />
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--color-text)]">
                          {step.stage}
                        </h3>
                        <span className="rounded-full bg-[var(--color-mint-soft)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">
                          {step.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {step.summary}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>

            {/* Challenges, Solutions & Key Learnings */}
            <Reveal delay={0.08} className="lg:col-span-7">
              <div className="grid gap-4 sm:grid-cols-1">
                <div className="glass-card rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <Wrench className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>Challenges &amp; Solutions</span>
                  </div>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    <div>
                      <div className="text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
                        Challenges
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[var(--color-text-secondary)]">
                        {caseStudy.challengesAndLearnings.challenges.map((c) => (
                          <li key={c}>• {c}</li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <div className="text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
                        Solutions
                      </div>
                      <ul className="mt-1.5 space-y-1 text-xs text-[var(--color-text-secondary)]">
                        {caseStudy.challengesAndLearnings.solutions.map((s) => (
                          <li key={s}>• {s}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>Key Learnings</span>
                  </div>
                  <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {caseStudy.challengesAndLearnings.keyLearnings.map((l) => (
                      <li key={l} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                        <span>{l}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ==================== RELATED PROJECTS & PREV/NEXT NAVIGATION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {relatedProjects.length > 0 && (
            <div>
              <Reveal>
                <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                  Related Projects
                </h2>
              </Reveal>

              <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {relatedProjects.map((rel) => (
                  <Reveal key={rel.id}>
                    <article className="glass-card group flex h-full flex-col overflow-hidden rounded-3xl p-5">
                      <div className="overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)]">
                        <div className="transition-transform duration-300 group-hover:scale-105">
                          <ProjectThumbnail variant={rel.thumbnailVariant} />
                        </div>
                      </div>
                      <h3 className="mt-4 text-lg font-bold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                        {rel.title}
                      </h3>
                      <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {rel.shortDescription}
                      </p>
                      <div className="mt-4">
                        <Link
                          to={`/projects/${rel.slug}`}
                          className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                        >
                          <span>View Project</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      </div>
                    </article>
                  </Reveal>
                ))}
              </div>
            </div>
          )}

          {/* Previous / Next Navigation Bar */}
          <div className="grid gap-4 border-t border-[var(--color-border)] pt-8 sm:grid-cols-3">
            <Link
              to={`/projects/${prevProject.slug}`}
              className="glass-card group flex items-center gap-3 rounded-2xl p-4"
            >
              <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--color-primary)] transition-transform group-hover:-translate-x-0.5" />
              <div className="min-w-0">
                <div className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase">
                  Previous Project
                </div>
                <div className="truncate text-sm font-bold text-[var(--color-text)]">
                  {prevProject.title}
                </div>
              </div>
            </Link>

            <Link
              to="/projects"
              className="glass-card flex items-center justify-center rounded-2xl p-4 text-sm font-semibold text-[var(--color-primary)]"
            >
              All Projects
            </Link>

            <Link
              to={`/projects/${nextProject.slug}`}
              className="glass-card group flex items-center justify-end gap-3 rounded-2xl p-4 text-right"
            >
              <div className="min-w-0">
                <div className="text-[10px] font-semibold text-[var(--color-text-muted)] uppercase">
                  Next Project
                </div>
                <div className="truncate text-sm font-bold text-[var(--color-text)]">
                  {nextProject.title}
                </div>
              </div>
              <ArrowRight className="h-4 w-4 shrink-0 text-[var(--color-primary)] transition-transform group-hover:translate-x-0.5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Gallery Image Lightbox Modal */}
      <AnimatePresence>
        {lightboxItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
            onClick={() => setLightboxItem(null)}
          >
            <motion.div
              ref={lightboxRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label={lightboxItem.alt}
              initial={{ scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.96, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="relative max-w-4xl overflow-hidden rounded-3xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 shadow-[var(--shadow-lg)]"
            >
              <button
                type="button"
                data-autofocus
                onClick={() => setLightboxItem(null)}
                aria-label="Close image lightbox"
                className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-black/60 text-white hover:bg-black/80"
              >
                <X className="h-4 w-4" />
              </button>
              <img
                src={lightboxItem.src}
                alt={lightboxItem.alt}
                decoding="async"
                className="max-h-[75vh] w-full rounded-2xl object-contain"
              />
              <p className="mt-3 text-center text-xs font-medium text-[var(--color-text-secondary)]">
                {lightboxItem.caption}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
