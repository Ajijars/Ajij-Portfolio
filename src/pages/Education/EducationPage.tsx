import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  Building2,
  Calendar,
  Cloud,
  Code2,
  Cpu,
  Database,
  GitFork,
  GraduationCap,
  MapPin,
  Network,
  Sparkles,
  User,
} from 'lucide-react';
import { educationData } from '../../data/education';
import {
  Reveal,
  SwooshUnderline,
  WaveDivider,
} from '../../components/Animations/MotionPrimitives';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';
import { GradientText } from '../../components/DesignSystem/GlassPrimitives';

const interestIconMap = {
  gitFork: GitFork,
  database: Database,
  network: Network,
  brain: Brain,
  cpu: Cpu,
  barChart: BarChart3,
  code: Code2,
  cloud: Cloud,
};

const learningBadgeColors = {
  'Completed Course':
    'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-700/40',
  'Ongoing Course':
    'bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-700/40',
  'Self-Learning Topic':
    'bg-[var(--color-mint-soft)] text-[var(--color-primary)] border-[var(--color-border-emerald)]',
};

export const EducationPage: React.FC = () => {
  const { mainProfile } = educationData;
  const [selectedStageIdx, setSelectedStageIdx] = useState(
    educationData.academicProgression.length - 1,
  );

  return (
    <div className="relative overflow-x-clip">
      {/* ==================== PAGE HERO ==================== */}
      <section className="relative overflow-hidden pt-8 pb-0 sm:pt-12 lg:pt-14">
        <PageAmbientBackdrop preset="education" />

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-8 lg:grid-cols-12">
            <Reveal className="lg:col-span-8">
              <span className="glass-badge inline-flex items-center gap-2 rounded-full px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>{educationData.heroBadge}</span>
              </span>

              <h1 className="mt-4 text-4xl font-extrabold tracking-tight text-[var(--color-text)] sm:text-5xl">
                My{' '}
                <span className="relative inline-block">
                  <GradientText>Education</GradientText>
                  <SwooshUnderline className="absolute -bottom-2 left-0 h-3.5" />
                </span>
              </h1>

              <p className="mt-3 max-w-2xl text-base leading-relaxed text-[var(--color-text-secondary)] sm:text-lg">
                {educationData.heroSubtitle}
              </p>
            </Reveal>

            {/* Minimal Academic Cap & Books SVG Motif */}
            <Reveal delay={0.1} className="hidden lg:col-span-4 lg:flex lg:justify-end">
              <div className="glass-card flex items-center gap-4 rounded-3xl p-5">
                <svg viewBox="0 0 80 80" fill="none" className="h-16 w-16 shrink-0" aria-hidden="true">
                  <rect x="10" y="10" width="60" height="60" rx="16" fill="var(--color-mint)" />
                  {/* Books Stack */}
                  <rect x="20" y="48" width="40" height="9" rx="3" fill="#087443" />
                  <rect x="23" y="38" width="34" height="8" rx="3" fill="#10B981" />
                  {/* Graduation Cap */}
                  <polygon points="40,18 62,28 40,36 18,28" fill="#064E3B" />
                  <path d="M29 32 V39 C34 42 46 42 51 39 V32" fill="#064E3B" />
                  <line x1="56" y1="30" x2="56" y2="43" stroke="#087443" strokeWidth="2.2" strokeLinecap="round" />
                  <circle cx="56" cy="44" r="2.2" fill="#10B981" />
                </svg>
                <div>
                  <div className="text-xs font-semibold tracking-wider text-[var(--color-primary)] uppercase">
                    Current Stage
                  </div>
                  <div className="mt-0.5 text-base font-bold text-[var(--color-text)]">
                    {mainProfile.academicLevel}
                  </div>
                  <div className="text-xs text-[var(--color-text-muted)]">
                    {mainProfile.branch}
                  </div>
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <WaveDivider className="mt-8" />
      </section>

      {/* ==================== MAIN EDUCATION CARD ==================== */}
      <section className="bg-[var(--color-section-bg)] py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-12">
            {/* Prominent Academic Profile Card */}
            <Reveal className="lg:col-span-8">
              <article className="glass-card relative h-full overflow-hidden rounded-[2rem] border border-[var(--color-border-emerald)] p-6 sm:p-8">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#34D399]/18 blur-3xl"
                />

                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-start">
                  {/* Genuine Logo or Simple Typographic Institution Mark */}
                  {mainProfile.institutionLogoUrl ? (
                    <img
                      src={mainProfile.institutionLogoUrl}
                      alt={mainProfile.institution}
                      width={64}
                      height={64}
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-16 shrink-0 rounded-2xl border border-[var(--color-border)] bg-white object-contain p-2"
                    />
                  ) : (
                    <div
                      aria-label={mainProfile.institution}
                      className="flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-[#087443] to-[#064E3B] text-white shadow-[var(--shadow-emerald)]"
                    >
                      <span className="font-mono text-base font-extrabold tracking-tight">
                        {mainProfile.institutionShortMark}
                      </span>
                      <span className="text-[9px] font-medium tracking-widest text-emerald-200 uppercase">
                        EDU
                      </span>
                    </div>
                  )}

                  <div className="flex-1 space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#10B981]" />
                        <span>{mainProfile.academicStatus}</span>
                      </span>
                      <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1 text-xs font-semibold text-[var(--color-text-secondary)]">
                        {mainProfile.academicLevel}
                      </span>
                    </div>

                    <div>
                      <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                        {mainProfile.institution}
                      </h2>
                      <p className="mt-1 text-base font-bold text-[var(--color-primary)]">
                        {mainProfile.degree} — {mainProfile.branch}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-[var(--color-text-secondary)] sm:text-sm">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="h-4 w-4 text-[var(--color-primary)]" />
                        <span>{mainProfile.location}</span>
                      </span>
                      {mainProfile.academicYearReference && (
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="h-4 w-4 text-[var(--color-primary)]" />
                          <span>{mainProfile.academicYearReference}</span>
                        </span>
                      )}
                      {mainProfile.scoreLabel && (
                        <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--color-primary)]">
                          <Award className="h-4 w-4" />
                          <span>{mainProfile.scoreLabel}</span>
                        </span>
                      )}
                    </div>

                    <p className="pt-1 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                      {mainProfile.description}
                    </p>

                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {mainProfile.relevantLinks.map((link) => (
                        <Link
                          key={link.to}
                          to={link.to}
                          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-4 py-2 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-mint)]"
                        >
                          <span>{link.label}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* Right Academic Quick Facts Panel */}
            <Reveal delay={0.1} className="lg:col-span-4">
              <div className="glass-panel flex h-full flex-col justify-between rounded-[2rem] p-6">
                <div>
                  <h3 className="text-sm font-bold tracking-wider text-[var(--color-primary)] uppercase">
                    Academic Snapshot
                  </h3>
                  <dl className="mt-4 space-y-3.5 text-sm">
                    <div className="flex items-start gap-3">
                      <User className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                      <div>
                        <dt className="text-xs text-[var(--color-text-muted)]">Student</dt>
                        <dd className="font-semibold text-[var(--color-text)]">
                          {mainProfile.student}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                      <div>
                        <dt className="text-xs text-[var(--color-text-muted)]">Degree &amp; Branch</dt>
                        <dd className="font-semibold text-[var(--color-text)]">
                          B.Tech — {mainProfile.branch}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                      <div>
                        <dt className="text-xs text-[var(--color-text-muted)]">Institution</dt>
                        <dd className="font-semibold text-[var(--color-text)]">
                          {mainProfile.institution}
                        </dd>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <BookOpen className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                      <div>
                        <dt className="text-xs text-[var(--color-text-muted)]">
                          Current Academic Stage
                        </dt>
                        <dd className="font-semibold text-[var(--color-text)]">
                          {mainProfile.academicLevel}
                          {mainProfile.academicYearReference
                            ? ` (${mainProfile.academicYearReference})`
                            : ''}
                        </dd>
                      </div>
                    </div>
                  </dl>
                </div>

                {educationData.priorQualifications.length > 0 && (
                  <div className="mt-5 space-y-2 border-t border-[var(--color-border)] pt-4">
                    <div className="text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
                      Prior Academic Records
                    </div>
                    {educationData.priorQualifications.map((pq) => (
                      <div
                        key={pq.id}
                        className="flex items-center justify-between gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-section-bg)] px-3 py-2 text-xs"
                      >
                        <span className="font-medium text-[var(--color-text-secondary)]">
                          {pq.title}
                        </span>
                        {pq.score && (
                          <span className="shrink-0 font-bold text-[var(--color-primary)]">
                            {pq.score}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ==================== ACADEMIC JOURNEY TIMELINE ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-12">
            <Reveal className="lg:col-span-5">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                Degree Progression
              </span>
              <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                Academic Journey
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                Progression through my B.Tech Computer Engineering degree. Select any milestone to
                inspect the focus for that stage.
              </p>

              {/* Selected Stage Callout */}
              <motion.div
                key={educationData.academicProgression[selectedStageIdx].id}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="glass-card mt-6 rounded-2xl p-5"
              >
                <span className="font-mono text-xs font-bold text-[var(--color-primary)] uppercase">
                  {educationData.academicProgression[selectedStageIdx].stage}
                </span>
                <div className="mt-1 text-base font-bold text-[var(--color-text)]">
                  {educationData.academicProgression[selectedStageIdx].focusNote}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {educationData.academicProgression[selectedStageIdx].description}
                </p>
              </motion.div>
            </Reveal>

            <div className="lg:col-span-7">
              <div className="relative space-y-5 border-l-2 border-[var(--color-mint)] pl-6 sm:pl-8">
                {educationData.academicProgression.map((entry, idx) => {
                  const isCurrent = entry.status === 'Current Level';
                  const isSelected = selectedStageIdx === idx;
                  return (
                    <Reveal key={entry.id} delay={idx * 0.08}>
                      <button
                        type="button"
                        onClick={() => setSelectedStageIdx(idx)}
                        className={`glass-card relative w-full rounded-2xl p-5 text-left transition-all ${
                          isSelected ? 'ring-2 ring-[var(--color-primary)]' : ''
                        }`}
                      >
                        {/* Timeline Marker */}
                        <span
                          aria-hidden="true"
                          className={`absolute top-6 -left-[33px] flex h-4 w-4 items-center justify-center rounded-full border-2 border-white sm:-left-[41px] dark:border-[#070E0B] ${
                            isCurrent ? 'bg-[#10B981] ring-4 ring-[#D1FAE5]' : 'bg-[var(--color-primary)]'
                          }`}
                        />

                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="text-lg font-bold text-[var(--color-text)]">
                            {entry.stage} – {entry.program}
                          </h3>
                          <span
                            className={`rounded-full px-3 py-0.5 text-[11px] font-semibold ${
                              isCurrent
                                ? 'bg-[var(--color-mint)] text-[var(--color-primary)]'
                                : 'border border-[var(--color-border)] bg-[var(--color-section-bg)] text-[var(--color-text-secondary)]'
                            }`}
                          >
                            {entry.status}
                          </span>
                        </div>

                        <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                          {entry.description}
                        </p>
                      </button>
                    </Reveal>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== AREAS OF ACADEMIC INTEREST ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                  Core CS Domains
                </span>
                <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                  {educationData.areasOfInterestHeading}
                </h2>
              </div>
              <p className="max-w-md text-sm text-[var(--color-text-secondary)]">
                {educationData.areasOfInterestNote}
              </p>
            </div>
          </Reveal>

          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {educationData.areasOfInterest.map((item, idx) => {
              const Icon = interestIconMap[item.icon];
              return (
                <Reveal key={item.id} delay={idx * 0.04}>
                  <div className="glass-card group flex items-center gap-3.5 rounded-2xl p-4 sm:p-5">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)] transition-transform duration-200 group-hover:scale-105">
                      <Icon className="h-5 w-5" />
                    </span>
                    <h3 className="text-sm font-bold leading-snug text-[var(--color-text)]">
                      {item.title}
                    </h3>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== LEARNING BEYOND ACADEMICS & PHILOSOPHY ==================== */}
      <section className="py-16 sm:py-20">
        <div className="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
          {/* Learning Beyond Academics */}
          <div>
            <Reveal>
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                    <Sparkles className="h-3.5 w-3.5" />
                    <span>Independent Study</span>
                  </span>
                  <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                    {educationData.beyondAcademicsHeading}
                  </h2>
                  <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
                    {educationData.beyondAcademicsDescription}
                  </p>
                </div>

                <Link
                  to="/skills/achievements"
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-surface)] px-4 py-2 text-xs font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-mint-soft)]"
                >
                  <Award className="h-4 w-4" />
                  <span>View Achievements &amp; Certifications</span>
                </Link>
              </div>
            </Reveal>

            <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {educationData.beyondAcademicsTopics.map((topic, idx) => (
                <Reveal key={topic.id} delay={idx * 0.05}>
                  <div className="glass-card flex h-full flex-col justify-between rounded-2xl p-5">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="text-base font-bold text-[var(--color-text)]">
                          {topic.title}
                        </h3>
                        <span
                          className={`shrink-0 rounded-full border px-2.5 py-0.5 text-[10px] font-semibold ${
                            learningBadgeColors[topic.status]
                          }`}
                        >
                          {topic.status}
                        </span>
                      </div>
                      <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                        {topic.summary}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Academic Philosophy Block */}
          <Reveal>
            <div className="glass-card overflow-hidden rounded-[2rem] border border-[var(--color-border-emerald)] p-6 sm:p-10">
              <div className="grid items-center gap-8 lg:grid-cols-12">
                <div className="space-y-3 lg:col-span-8">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                    Academic Philosophy
                  </span>
                  <h2 className="text-2xl font-extrabold text-[var(--color-text)] sm:text-3xl">
                    {educationData.philosophy.heading}
                  </h2>
                  <p className="max-w-2xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                    {educationData.philosophy.description}
                  </p>
                </div>

                {/* Minimal Abstract Geometric Composition (No human illustration) */}
                <div className="flex justify-center lg:col-span-4 lg:justify-end">
                  <svg viewBox="0 0 200 140" fill="none" className="w-48 sm:w-56" aria-hidden="true">
                    <rect
                      x="18"
                      y="18"
                      width="164"
                      height="104"
                      rx="18"
                      fill="var(--color-section-bg)"
                      stroke="var(--color-border-emerald)"
                      strokeWidth="1.5"
                    />
                    <circle cx="62" cy="70" r="24" fill="var(--color-mint)" />
                    <circle cx="102" cy="70" r="24" stroke="#087443" strokeWidth="2.5" strokeDasharray="5 4" />
                    <circle cx="138" cy="70" r="18" fill="#087443" />
                    <text
                      x="138"
                      y="74"
                      textAnchor="middle"
                      fill="#FFFFFF"
                      fontSize="11"
                      fontWeight="700"
                      fontFamily="monospace"
                    >
                      &lt;/&gt;
                    </text>
                  </svg>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ==================== CLOSING SECTION ==================== */}
      <section className="bg-[var(--color-section-bg)] py-16 sm:py-20">
        <div className="mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
          <Reveal>
            <div className="glass-card rounded-[2rem] px-6 py-12 sm:px-12">
              <h2 className="text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
                {educationData.closing.heading}
              </h2>
              <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
                {educationData.closing.description}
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
                  to="/skills/achievements"
                  className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-6 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <span>View Certifications</span>
                </Link>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </div>
  );
};
