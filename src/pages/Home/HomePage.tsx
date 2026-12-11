import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import gsap from 'gsap';
import {
  ArrowRight,
  Award,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  FileText,
  FolderGit2,
  Github,
  Linkedin,
  Mail,
  Sparkles,
} from 'lucide-react';
import { profile } from '../../data/profile';
import { projectsData } from '../../data/projects';
import { educationData } from '../../data/education';
import { skillsData } from '../../data/skills';
import { sanitizeHref } from '../../data/overrides';
import { useUI } from '../../context/UIContext';
import {
  Reveal,
  SwooshUnderline,
  TypewriterRoles,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { PortraitOrAbstractFrame } from '../../components/Visuals/PortraitOrAbstractFrame';
import { HeroOrganicBackdrop } from '../../components/Visuals/HeroOrganicBackdrop';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

export const HomePage: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const { handleConfiguredAction, triggerResumeDownload } = useUI();
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
  const completedProjects = projectsData.filter((p) => p.status === 'Completed');
  const conceptProjects = projectsData.filter((p) => p.status !== 'Completed');

  useEffect(() => {
    if (prefersReduced || !heroSectionRef.current) return;
    const ctx = gsap.context(() => {
      gsap.from('.hero-stagger', {
        y: 16,
        opacity: 0,
        duration: 0.42,
        stagger: 0.04,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
      });
    }, heroSectionRef);

    return () => ctx.revert();
  }, [prefersReduced]);

  const handleHeroMouseMove = (e: React.MouseEvent<HTMLElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setParallax({ x: -nx * 18, y: -ny * 14 });
  };

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== MINIMALIST HERO SECTION ==================== */}
      <section
        ref={heroSectionRef}
        onMouseMove={handleHeroMouseMove}
        onMouseLeave={() => setParallax({ x: 0, y: 0 })}
        className="relative flex min-h-[100svh] flex-col justify-between overflow-hidden pt-6 pb-0 sm:pt-8 lg:pt-8"
      >
        {/* Multi-layer S-Shaped Organic Right Flow + Soft Mint Gradient Glow */}
        <HeroOrganicBackdrop parallaxX={parallax.x} parallaxY={parallax.y} />

        <div className="relative z-10 mx-auto flex w-full max-w-7xl flex-1 items-center px-4 pb-6 sm:px-6 sm:pb-8 lg:px-8">
          <div className="grid w-full items-center gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-16">
            {/* LEFT HERO COLUMN */}
            <div className="flex flex-col justify-center lg:col-span-6 xl:col-span-6">
              {/* Group 1: Greeting + Primary Identity */}
              <div className="space-y-4">
                <div className="hero-stagger inline-flex w-fit items-center gap-2 rounded-full border border-emerald-900/10 bg-white/90 px-4 py-1.5 text-xs font-bold tracking-[0.14em] text-[var(--color-primary)] uppercase shadow-[var(--shadow-xs)] backdrop-blur-md dark:border-emerald-400/20 dark:bg-emerald-950/75 dark:text-emerald-300">
                  <span className="h-2 w-2 rounded-full bg-[#10B981]" />
                  <span>Hello, I&apos;m</span>
                </div>

                <div className="hero-stagger">
                  <h1 className="text-4xl leading-[1.04] font-extrabold tracking-tight text-[#081B33] sm:text-5xl lg:text-[3.85rem] xl:text-[4.15rem] dark:text-slate-50">
                    {profile.firstName.toUpperCase()}{' '}
                    <span className="relative inline-block">
                      <GradientText>{profile.lastName.toUpperCase()}</GradientText>
                      <SwooshUnderline className="absolute -bottom-2.5 left-0 h-3.5" />
                    </span>
                  </h1>
                </div>
              </div>

              {/* Group 2: Academic Subtitle, Animated Roles & Short Bio */}
              <div className="mt-7 space-y-2.5 sm:mt-8">
                <p className="hero-stagger text-lg font-bold text-[#0F172A] sm:text-[1.35rem] dark:text-slate-100">
                  {profile.subHeadline}
                </p>

                <div className="hero-stagger flex min-h-[1.95rem] flex-wrap items-center text-base sm:text-lg">
                  <TypewriterRoles roles={profile.animatedRoles} />
                </div>

                <p className="hero-stagger max-w-[500px] pt-2 text-[15px] leading-7 text-slate-600 sm:text-base sm:leading-7 dark:text-slate-300">
                  {profile.heroDescription}
                </p>
              </div>

              {/* Group 3: Connect Social Row */}
              <div className="hero-stagger mt-7 sm:mt-8">
                <div className="flex flex-wrap items-center gap-3.5">
                  {profile.social.github ? (
                    <a
                      href={profile.social.github}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label="Ajij Shaikh on GitHub"
                      title="Open GitHub"
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:text-[var(--color-primary)] hover:shadow-[var(--shadow-md)] sm:text-sm dark:border-emerald-400/20 dark:bg-[#0D1A14]/88 dark:text-slate-100 dark:hover:text-emerald-300"
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleConfiguredAction(
                          profile.social.github,
                          'GitHub',
                          'src/data/profile.ts → social.github',
                        )
                      }
                      aria-label="GitHub"
                      title="GitHub link pending configuration"
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-[var(--shadow-md)] sm:text-sm dark:bg-[#0D1A14]/88"
                    >
                      <Github className="h-4 w-4" />
                      <span>GitHub</span>
                    </button>
                  )}

                  {profile.social.linkedin ? (
                    <a
                      href={profile.social.linkedin}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label="Ajij Shaikh on LinkedIn"
                      title="Open LinkedIn"
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:text-[var(--color-primary)] hover:shadow-[var(--shadow-md)] sm:text-sm dark:border-emerald-400/20 dark:bg-[#0D1A14]/88 dark:text-slate-100 dark:hover:text-emerald-300"
                    >
                      <Linkedin className="h-4 w-4" />
                      <span>LinkedIn</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleConfiguredAction(
                          profile.social.linkedin,
                          'LinkedIn',
                          'src/data/profile.ts → social.linkedin',
                        )
                      }
                      aria-label="LinkedIn"
                      title="LinkedIn link pending configuration"
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-[var(--shadow-md)] sm:text-sm dark:bg-[#0D1A14]/88"
                    >
                      <Linkedin className="h-4 w-4" />
                      <span>LinkedIn</span>
                    </button>
                  )}

                  {profile.social.email ? (
                    <a
                      href={`mailto:${profile.social.email}`}
                      aria-label="Email Ajij Shaikh"
                      title={profile.social.email}
                      className="inline-flex items-center gap-2 rounded-full border border-emerald-900/10 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[#0F172A] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:text-[var(--color-primary)] hover:shadow-[var(--shadow-md)] sm:text-sm dark:border-emerald-400/20 dark:bg-[#0D1A14]/88 dark:text-slate-100 dark:hover:text-emerald-300"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email</span>
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() =>
                        handleConfiguredAction(
                          null,
                          'Email',
                          'src/data/profile.ts → social.email',
                        )
                      }
                      aria-label="Email"
                      title="Email pending configuration"
                      className="inline-flex items-center gap-2 rounded-full border border-dashed border-slate-300 bg-white/92 px-5 py-2.5 text-xs font-semibold text-[var(--color-text-muted)] shadow-[var(--shadow-sm)] backdrop-blur-md transition-all duration-200 hover:-translate-y-0.5 hover:border-[#10B981] hover:shadow-[var(--shadow-md)] sm:text-sm dark:bg-[#0D1A14]/88"
                    >
                      <Mail className="h-4 w-4" />
                      <span>Email</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* RIGHT HERO COLUMN: Organic Portrait Integrating with Right Ribbon */}
            <div className="hero-stagger lg:col-span-6 lg:pl-4 xl:col-span-6 xl:pl-8">
              <PortraitOrAbstractFrame variant="home" />
            </div>
          </div>
        </div>

        <div className="relative z-10 mt-auto pb-6 sm:pb-5">
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => {
                const target = document.getElementById('recruiter-snapshot');
                if (target) {
                  target.scrollIntoView({ behavior: prefersReduced ? 'auto' : 'smooth' });
                } else {
                  window.scrollTo({
                    top: Math.max(140, Math.round(window.innerHeight * 0.25)),
                    behavior: prefersReduced ? 'auto' : 'smooth',
                  });
                }
              }}
              aria-label="Scroll down to recruiter overview and featured builds"
              className="group inline-flex flex-col items-center gap-0.5 rounded-full px-4 py-1 text-xs font-semibold text-[#0F172A] transition-colors hover:text-[var(--color-primary)] dark:bg-[#070E0B]/55 dark:text-slate-100 dark:backdrop-blur-md"
            >
              <span>Scroll</span>
              <ChevronDown className="h-4 w-4 animate-bounce text-[#0F172A] transition-colors group-hover:text-[var(--color-primary)] dark:text-emerald-300" />
            </button>
          </div>
        </div>
      </section>

      {/* ==================== RECRUITER SNAPSHOT & FEATURED COMPLETED BUILDS ==================== */}
      <WaveDivider variant="layered" />
      <section
        id="recruiter-snapshot"
        aria-label="Recruiter overview and completed projects"
        className="bg-[var(--color-section-bg)] py-14 sm:py-20"
      >
        <div className="mx-auto max-w-7xl space-y-12 px-4 sm:px-6 lg:px-8">
          {/* Header & Verified Identity Summary */}
          <Reveal>
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-3xl space-y-3">
                <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Recruiter Snapshot</span>
                </span>
                <h2 className="text-2xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-3xl lg:text-4xl">
                  Verified Engineering Profile &amp; Completed Builds
                </h2>
                <p className="text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                  <strong>{profile.name} (Shaikh Ajij Rafik)</strong> &mdash;{' '}
                  {educationData.mainProfile.degree} in {educationData.mainProfile.branch} at{' '}
                  <strong>{educationData.mainProfile.institution}</strong>,{' '}
                  {educationData.mainProfile.location} ({educationData.mainProfile.academicYearReference}
                  ). Focused on AI, Machine Learning, LLMs/RAG, Data Science, Full-Stack Software
                  Development, and Cloud Computing.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={triggerResumeDownload}
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-xs font-semibold text-white shadow-[var(--shadow-emerald)] transition-colors hover:bg-[var(--color-button-hover)] sm:text-sm"
                >
                  <FileText className="h-4 w-4" />
                  <span>Resume PDF</span>
                </button>
                <Link
                  to="/ask-ai"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-mint)] sm:text-sm"
                >
                  <Sparkles className="h-4 w-4" />
                  <span>Ask AI About Me</span>
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-2.5 text-xs font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] sm:text-sm"
                >
                  <Mail className="h-4 w-4" />
                  <span>Contact</span>
                </Link>
              </div>
            </div>
          </Reveal>

          {/* Key Recruiter Snapshot Cards */}
          <div className="grid gap-5 md:grid-cols-3">
            <Reveal>
              <div className="glass-card flex h-full flex-col rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                  <BookOpen className="h-4 w-4" />
                  <span>Academic Standing</span>
                </div>
                <div className="mt-2.5 text-base font-bold text-[var(--color-text)]">
                  B.Tech Computer Engineering
                </div>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                  {educationData.mainProfile.institution}, Kopargaon (Expected 2028) &bull;
                  Distinction standing with coursework in DSA, OOP, DBMS, Computer Networks, and
                  Software Engineering.
                </p>
                <Link
                  to="/education"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  <span>Education Details</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
                <div className="mt-2 flex flex-wrap gap-3 text-xs font-medium text-[var(--color-text-secondary)]">
                  <Link to="/about" className="hover:text-[var(--color-primary)] hover:underline">
                    About Me
                  </Link>
                  <Link to="/journey" className="hover:text-[var(--color-primary)] hover:underline">
                    Developer Journey
                  </Link>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.06}>
              <div className="glass-card flex h-full flex-col rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                  <Award className="h-4 w-4" />
                  <span>Verified Credentials</span>
                </div>
                <div className="mt-2.5 text-base font-bold text-[var(--color-text)]">
                  DATA SPRINT 2026 &amp; Certifications
                </div>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                  National Finalist (DATA SPRINT 2026), HackerRank 5-Star ratings (C++, Python,
                  MongoDB &amp; SQL), and 4 Coursera certificates from IBM, UC Santa Cruz, and AWS.
                </p>
                <Link
                  to="/skills/achievements"
                  className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                >
                  <span>Verify Credentials</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.12}>
              <div className="glass-card flex h-full flex-col rounded-2xl p-5">
                <div className="flex items-center gap-2.5 text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                  <FolderGit2 className="h-4 w-4" />
                  <span>Capabilities &amp; Availability</span>
                </div>
                  <div className="mt-2.5 text-base font-bold text-[var(--color-text)]">
                  {skillsData.length} Tracked Skills &bull; Internships
                </div>
                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                  Python, SQL, React, TypeScript, FastAPI, LangGraph/Qdrant, Power BI, and AWS. No
                  completed employment is claimed; actively seeking AI/ML and Software internships.
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4">
                  <Link
                    to="/skills"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                  >
                    <span>Skills Directory</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    to="/experience"
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)] hover:underline"
                  >
                    <span>Experience Tracker</span>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          {/* Featured Completed Builds Only */}
          <Reveal>
            <div className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h3 className="text-xl font-extrabold text-[var(--color-text)] sm:text-2xl">
                    Completed Software &amp; AI/ML Projects ({completedProjects.length})
                  </h3>
                  <p className="mt-1 text-xs text-[var(--color-text-secondary)] sm:text-sm">
                    Built systems separated cleanly from the {projectsData.length - completedProjects.length} early-stage concept prototypes.
                  </p>
                </div>

                <Link
                  to="/projects"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--color-primary)] hover:underline sm:text-sm"
                >
                  <span>Explore All {projectsData.length} Projects</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid gap-5 md:grid-cols-3">
                {completedProjects.map((project) => (
                  <article
                    key={project.id}
                    className="glass-card flex h-full flex-col rounded-2xl p-5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-full bg-[var(--color-mint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                        {project.category}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-2.5 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">
                        <CheckCircle2 className="h-3 w-3" />
                        <span>{project.status}</span>
                      </span>
                    </div>

                    <h4 className="mt-3 text-base font-bold text-[var(--color-text)]">
                      {project.title}
                    </h4>
                    <p className="mt-1.5 flex-1 text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
                      {project.shortDescription}
                    </p>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {project.technologies.slice(0, 4).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md bg-[var(--color-mint-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--color-primary)]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-[var(--color-border)] pt-3">
                      <Link
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-primary)] hover:underline"
                      >
                        <span>Architecture &amp; Case Study</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                      {sanitizeHref(project.liveUrl) && (
                        <a
                          href={sanitizeHref(project.liveUrl)!}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]"
                        >
                          <ExternalLink className="h-3.5 w-3.5" />
                          <span>Live Demo</span>
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>

              {conceptProjects.length > 0 && (
                <div className="glass-card rounded-2xl p-4 sm:p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                      Concept &amp; Academic Prototypes ({conceptProjects.length})
                    </span>
                    <Link
                      to="/projects"
                      className="text-xs font-semibold text-[var(--color-primary)] hover:underline"
                    >
                      Compare &amp; Filter All &rarr;
                    </Link>
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {conceptProjects.map((project) => (
                      <Link
                        key={project.id}
                        to={`/projects/${project.slug}`}
                        className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 text-xs font-medium text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                      >
                        <span>{project.title}</span>
                        <span className="text-[10px] text-[var(--color-text-muted)]">
                          ({project.status})
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
