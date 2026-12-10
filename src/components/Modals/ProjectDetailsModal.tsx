import React, { useRef } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  ExternalLink,
  Github,
  Layers,
  Lightbulb,
  Target,
  Wrench,
  X,
} from 'lucide-react';
import { ProjectRecord } from '../../data/projects';
import { sanitizeHref } from '../../data/overrides';
import { ProjectThumbnail } from '../Visuals/ProjectThumbnails';
import { useDialogA11y } from '../../hooks/useDialogA11y';

interface ProjectDetailsModalProps {
  project: ProjectRecord | null;
  onClose: () => void;
}

export const ProjectDetailsModal: React.FC<ProjectDetailsModalProps> = ({ project, onClose }) => {
  const dialogRef = useRef<HTMLDivElement | null>(null);
  useDialogA11y(Boolean(project), dialogRef, onClose);

  return (
    <AnimatePresence>
      {project && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
          onClick={onClose}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-5 sm:p-8"
          >
            {/* Sticky Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                    {project.category}
                  </span>
                  <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-section-bg)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]">
                    Status: {project.status}
                  </span>
                </div>
                <h2
                  id="project-modal-title"
                  className="text-2xl font-bold text-[var(--color-text)] sm:text-3xl"
                >
                  {project.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close project details"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Preview Visual / Screenshots */}
            <div className="mt-6 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)]">
              {project.screenshots.length > 0 ? (
                <img
                  src={project.screenshots[0]}
                  alt={`${project.title} preview`}
                  loading="lazy"
                  decoding="async"
                  className="max-h-72 w-full object-cover"
                />
              ) : (
                <div className="mx-auto max-w-md p-4">
                  <ProjectThumbnail variant={project.thumbnailVariant} />
                </div>
              )}
            </div>

            {/* Technology Tags */}
            <div className="mt-5 flex flex-wrap gap-2">
              {project.technologies.map((tech) => (
                <span
                  key={tech}
                  className="rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3 py-1 font-mono text-xs font-medium text-[var(--color-primary)]"
                >
                  {tech}
                </span>
              ))}
            </div>

            {/* Structured Case Study Sections */}
            <div className="mt-6 space-y-6">
              {/* Overview */}
              <section>
                <h3 className="text-sm font-bold tracking-wider text-[var(--color-primary)] uppercase">
                  Overview
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {project.details.overview}
                </p>
              </section>

              {/* Problem & Solution */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <Target className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>Problem Statement</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {project.details.problemStatement}
                  </p>
                </div>

                <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <Lightbulb className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>Proposed Solution</span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {project.details.proposedSolution}
                  </p>
                </div>
              </div>

              {/* Key Features */}
              {project.details.keyFeatures.length > 0 && (
                <section>
                  <h3 className="text-sm font-bold tracking-wider text-[var(--color-primary)] uppercase">
                    Key Features
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {project.details.keyFeatures.map((feat) => (
                      <li
                        key={feat}
                        className="flex items-start gap-2.5 text-sm text-[var(--color-text-secondary)]"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              {/* Technology Stack & Implementation */}
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-[var(--color-border)] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <Layers className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>Technology Stack</span>
                  </div>
                  <div className="mt-3 space-y-2">
                    {project.details.techStack.map((group) => (
                      <div key={group.layer} className="text-xs">
                        <span className="font-semibold text-[var(--color-text)]">
                          {group.layer}:{' '}
                        </span>
                        <span className="text-[var(--color-text-secondary)]">
                          {group.tools.join(', ')}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="rounded-2xl border border-[var(--color-border)] p-4">
                  <div className="flex items-center gap-2 text-sm font-bold text-[var(--color-text)]">
                    <Wrench className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>Implementation Approach</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    {project.details.implementationDetails}
                  </p>
                </div>
              </div>

              {/* Challenges & Learnings */}
              {project.details.challengesAndLearnings.length > 0 && (
                <section>
                  <h3 className="text-sm font-bold tracking-wider text-[var(--color-primary)] uppercase">
                    Challenges &amp; Learnings
                  </h3>
                  <ul className="mt-2.5 space-y-2">
                    {project.details.challengesAndLearnings.map((item) => (
                      <li
                        key={item}
                        className="flex items-start gap-2.5 text-sm text-[var(--color-text-secondary)]"
                      >
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-primary)]" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </section>
              )}
            </div>

            {/* Footer Action Links (Only show external links if real URLs exist) */}
            <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {sanitizeHref(project.githubUrl) ? (
                  <a
                    href={sanitizeHref(project.githubUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                  >
                    <Github className="h-4 w-4" />
                    <span>GitHub Repository</span>
                  </a>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-dashed border-[var(--color-border)] px-3.5 py-1.5 text-xs font-medium text-[var(--color-text-muted)]">
                    <Github className="h-3.5 w-3.5" />
                    <span>Repository link not attached yet</span>
                  </span>
                )}

                {sanitizeHref(project.liveUrl) && (
                  <a
                    href={sanitizeHref(project.liveUrl)!}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <Link
                  to={`/projects/${project.slug}`}
                  onClick={onClose}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                >
                  <span>Full Case Study</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-full border border-[var(--color-border)] px-5 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                >
                  Close
                </button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
