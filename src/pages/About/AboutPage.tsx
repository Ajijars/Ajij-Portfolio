import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Building2,
  Cloud,
  Code2,
  Compass,
  Cpu,
  Download,
  ExternalLink,
  Github,
  GraduationCap,
  Layers,
  Linkedin,
  MapPin,
  Puzzle,
  Rocket,
  Sparkles,
  Target,
  Trophy,
  User,
} from 'lucide-react';
import { aboutData } from '../../data/about';
import { profile } from '../../data/profile';
import { useUI } from '../../context/UIContext';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { PortraitOrAbstractFrame } from '../../components/Visuals/PortraitOrAbstractFrame';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

const infoIconMap = {
  graduation: GraduationCap,
  building: Building2,
  mapPin: MapPin,
  target: Target,
};

const driveIconMap = {
  compass: Compass,
  puzzle: Puzzle,
  cpu: Cpu,
  rocket: Rocket,
};

const areaIconMap = {
  barChart: BarChart3,
  brain: Brain,
  code: Code2,
  cloud: Cloud,
};

const interestIconMap = {
  trophy: Trophy,
  compass: Compass,
  bookOpen: BookOpen,
  layers: Layers,
};

export const AboutPage: React.FC = () => {
  const { triggerResumeDownload } = useUI();
  const [selectedStep, setSelectedStep] = useState(0);
  const [selectedExplore, setSelectedExplore] = useState(0);

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO & INTRODUCTION ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="about" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {/* Compact Page Hero Header */}
          <Reveal>
            <div className="max-w-2xl">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <User className="h-3.5 w-3.5" />
                <span>{aboutData.heroBadge}</span>
              </span>
              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                About{' '}
                <span className="relative inline-block">
                  <GradientText>Me</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>
              <p className="mt-3 text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                {aboutData.heroSubtitle}
              </p>
            </div>
          </Reveal>

          {/* 3-Column Reference Harmony on Desktop (Bio | Visual Composition | Quick Info Cards) */}
          <div className="mt-10 grid items-center gap-8 lg:grid-cols-12 lg:gap-7">
            {/* Left Intro Narrative */}
            <Reveal className="space-y-4 lg:col-span-5 xl:col-span-4">
              <h2 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
                {aboutData.introHeading}
              </h2>
              <div className="space-y-3 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-[15px]">
                {aboutData.introParagraphs.map((paragraph, idx) => (
                  <p key={idx}>{paragraph}</p>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  to="/contact"
                  className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)]"
                >
                  <span>Get in Touch</span>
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

              {(profile.social.github || profile.social.linkedin || profile.social.unstop) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs font-semibold text-[var(--color-text-muted)]">
                    Profiles:
                  </span>
                  {profile.social.github && (
                    <a
                      href={profile.social.github}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={`${profile.name} on GitHub`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      <Github className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      <span>GitHub</span>
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  )}
                  {profile.social.linkedin && (
                    <a
                      href={profile.social.linkedin}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={`${profile.name} on LinkedIn`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      <Linkedin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      <span>LinkedIn</span>
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  )}
                  {profile.social.unstop && (
                    <a
                      href={profile.social.unstop}
                      target="_blank"
                      rel="me noopener noreferrer"
                      aria-label={`${profile.name} on Unstop`}
                      className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                    >
                      <Trophy className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                      <span>Unstop</span>
                      <ExternalLink className="h-3 w-3 opacity-70" />
                    </a>
                  )}
                </div>
              )}
            </Reveal>

            {/* Center Portrait / Abstract Developer Composition */}
            <Reveal delay={0.08} className="lg:col-span-7 xl:col-span-4">
              <PortraitOrAbstractFrame variant="about" />
            </Reveal>

            {/* Right Personal Info Cards */}
            <Reveal delay={0.14} className="lg:col-span-12 xl:col-span-4">
              <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-1">
                {aboutData.infoCards.map((card) => {
                  const Icon = infoIconMap[card.icon];
                  return (
                    <div
                      key={card.id}
                      className="glass-card flex items-center gap-3.5 rounded-2xl p-4"
                    >
                      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                        <Icon className="h-5 w-5" />
                      </span>
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[var(--color-text-muted)]">
                          {card.label}
                        </div>
                        <div className="truncate text-sm font-bold text-[var(--color-text)]">
                          {card.value}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider variant="layered" className="mt-8" />
      </section>

      {/* ==================== WHO I AM: MORE THAN JUST CODE ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                Mindset &amp; Values
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {aboutData.whoIAmHeading}
              </h2>
            </div>
          </Reveal>

          <div className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {aboutData.whoIAmCards.map((card, idx) => {
              const Icon = driveIconMap[card.icon];
              return (
                <Reveal key={card.id} delay={idx * 0.07}>
                  <div className="glass-card group flex h-full flex-col rounded-2xl p-6">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)] transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="mt-4 text-lg font-bold text-[var(--color-text)]">{card.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                      {card.description}
                    </p>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== WHAT EXCITES ME ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  Core Interests
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  {aboutData.excitesHeading}
                </h2>
              </div>
              <p className="max-w-md text-sm text-[var(--color-text-secondary)]">
                Four complementary pillars guiding my coursework, projects, and technical curiosity.
              </p>
            </div>
          </Reveal>

          <div className="mt-9 grid gap-5 md:grid-cols-2">
            {aboutData.interestAreas.map((area, idx) => {
              const Icon = areaIconMap[area.icon];
              return (
                <Reveal key={area.id} delay={idx * 0.08}>
                  <div className="glass-card group flex h-full flex-col justify-between rounded-3xl p-6 sm:p-7">
                    <div>
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                          {area.categoryLabel}
                        </span>
                        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)] transition-transform group-hover:rotate-3">
                          <Icon className="h-5 w-5" />
                        </span>
                      </div>
                      <h3 className="mt-3 text-xl font-bold text-[var(--color-text)]">
                        {area.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                        {area.description}
                      </p>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-2">
                      {area.highlights.map((tag) => (
                        <span
                          key={tag}
                          className="rounded-full bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-medium text-[var(--color-primary)]"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== MY APPROACH ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="text-center">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                Engineering Process
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {aboutData.approachHeading}
              </h2>
              <p className="mx-auto mt-2 max-w-xl text-sm text-[var(--color-text-secondary)]">
                Click any phase to inspect how I move from problem discovery to reliable
                execution.
              </p>
            </div>
          </Reveal>

          {/* Desktop Horizontal Connecting Line + Cards / Mobile Vertical Timeline */}
          <div className="relative mt-12">
            {/* Horizontal connecting line on lg+ */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-7 right-16 left-16 hidden h-[2px] bg-gradient-to-r from-[#D1FAE5] via-[#087443] to-[#D1FAE5] lg:block"
            />

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {aboutData.approachSteps.map((step, idx) => {
                const isSelected = selectedStep === idx;
                return (
                  <Reveal key={step.number} delay={idx * 0.08}>
                    <button
                      type="button"
                      onClick={() => setSelectedStep(idx)}
                      className={`glass-card flex h-full w-full flex-col items-start rounded-2xl p-6 text-left transition-all ${
                        isSelected
                          ? 'ring-2 ring-[var(--color-primary)]'
                          : 'hover:-translate-y-1'
                      }`}
                    >
                      <div className="flex w-full items-center justify-between">
                        <span
                          className={`relative z-10 flex h-11 w-11 items-center justify-center rounded-full font-mono text-sm font-bold transition-colors ${
                            isSelected
                              ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                              : 'border border-[var(--color-border-emerald)] bg-[var(--color-surface)] text-[var(--color-primary)]'
                          }`}
                        >
                          {step.number}
                        </span>
                        <span className="rounded-full bg-[var(--color-mint-soft)] px-2.5 py-1 text-[11px] font-semibold text-[var(--color-primary)]">
                          {step.badge}
                        </span>
                      </div>

                      <h3 className="mt-5 text-lg font-bold text-[var(--color-text)]">
                        {step.title}
                      </h3>
                      <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                        {step.description}
                      </p>
                    </button>
                  </Reveal>
                );
              })}
            </div>

            {/* Active Phase Detail Bar */}
            <motion.div
              key={aboutData.approachSteps[selectedStep].number}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.2 }}
              className="glass-card mx-auto mt-6 max-w-2xl rounded-2xl px-6 py-4 text-center"
            >
              <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                STEP {aboutData.approachSteps[selectedStep].number} —{' '}
                {aboutData.approachSteps[selectedStep].title.toUpperCase()}
              </span>
              <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                {aboutData.approachSteps[selectedStep].detail}
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* ==================== CURRENTLY EXPLORING & PERSONAL INTERESTS ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          {/* Currently Exploring */}
          <div>
            <Reveal>
              <div className="text-center">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>Learning Stack</span>
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  {aboutData.exploringHeading}
                </h2>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="mt-8">
              <div className="flex flex-wrap justify-center gap-2.5">
                {aboutData.currentlyExploring.map((item, idx) => {
                  const active = idx === selectedExplore;
                  return (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => setSelectedExplore(idx)}
                      className={`rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                        active
                          ? 'bg-[var(--color-button)] text-white shadow-[var(--shadow-emerald)]'
                          : 'border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]'
                      }`}
                    >
                      {item.name}
                    </button>
                  );
                })}
              </div>

              <motion.div
                key={aboutData.currentlyExploring[selectedExplore].name}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18 }}
                className="mx-auto mt-5 max-w-xl rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] px-5 py-3.5 text-center"
              >
                <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                  {aboutData.currentlyExploring[selectedExplore].category}
                </span>
                <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                  {aboutData.currentlyExploring[selectedExplore].note}
                </p>
              </motion.div>
            </Reveal>
          </div>

          {/* Personal Interests */}
          <div>
            <Reveal>
              <div className="flex flex-col items-center justify-between gap-2 text-center sm:flex-row sm:text-left">
                <div>
                  <h2 className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl">
                    {aboutData.personalInterestsHeading}
                  </h2>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
                    Things that keep curiosity sharp beyond technical coursework.
                  </p>
                </div>
              </div>
            </Reveal>

            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {aboutData.personalInterests.map((item, idx) => {
                const Icon = interestIconMap[item.icon];
                return (
                  <Reveal key={item.title} delay={idx * 0.06}>
                    <div className="glass-card flex items-center gap-3.5 rounded-2xl p-4">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                        <Icon className="h-4 w-4" />
                      </span>
                      <div>
                        <h3 className="text-sm font-bold text-[var(--color-text)]">
                          {item.title}
                        </h3>
                        <p className="text-xs text-[var(--color-text-muted)]">{item.subtitle}</p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CLOSING SECTION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-mint)] font-mono text-base font-bold text-[var(--color-primary)]">
                &lt;/&gt;
              </div>
              <h2 className="mt-5 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {aboutData.closing.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                {aboutData.closing.description}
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
                  to="/skills"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <span>View Technical Skills</span>
                </Link>
              </div>
              <div className="mt-5 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-xs font-semibold text-[var(--color-text-secondary)]">
                <Link to="/education" className="transition-colors hover:text-[var(--color-primary)]">
                  Education &amp; Coursework
                </Link>
                <Link to="/experience" className="transition-colors hover:text-[var(--color-primary)]">
                  Experience &amp; Applications
                </Link>
                <Link to="/contact" className="transition-colors hover:text-[var(--color-primary)]">
                  Contact {profile.name}
                </Link>
                {profile.social.linkedin && (
                  <a
                    href={profile.social.linkedin}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    {profile.name} on LinkedIn
                  </a>
                )}
                {profile.social.github && (
                  <a
                    href={profile.social.github}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    {profile.name} on GitHub
                  </a>
                )}
                {profile.social.unstop && (
                  <a
                    href={profile.social.unstop}
                    target="_blank"
                    rel="me noopener noreferrer"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    {profile.name} on Unstop
                  </a>
                )}
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
