import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, ExternalLink, GitCompare, Github, X } from 'lucide-react';
import { ProjectRecord } from '../../data/projects';
import { sanitizeHref } from '../../data/overrides';

interface ProjectComparisonPanelProps {
  projects: ProjectRecord[];
  onRemove: (slug: string) => void;
  onClear: () => void;
}

/**
 * Side-by-side matrix comparing up to 3 selected portfolio projects strictly
 * across verified repository fields (status, category, architecture, stack, and links).
 */
export const ProjectComparisonPanel: React.FC<ProjectComparisonPanelProps> = ({
  projects,
  onRemove,
  onClear,
}) => {
  if (projects.length === 0) return null;

  return (
    <section
      aria-label="Project comparison matrix"
      className="glass-panel mt-6 overflow-hidden rounded-3xl border border-[var(--color-border-emerald)] p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
            <GitCompare className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-base font-bold text-[var(--color-text)]">
              Side-by-Side Project Comparison ({projects.length}/3)
            </h3>
            <p className="text-xs text-[var(--color-text-secondary)]">
              {projects.length < 2
                ? 'Select 1 or 2 more projects below to compare their architectures and tech stacks.'
                : 'Comparing status, architecture pipeline, core stack, and verified availability.'}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-red-300 hover:text-red-600"
        >
          <X className="h-3.5 w-3.5" />
          <span>Clear Comparison</span>
        </button>
      </div>

      <div className="mt-4 overflow-x-auto pb-1">
        <table className="w-full min-w-[640px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-[var(--color-border)]">
              <th className="w-36 py-3 pr-4 font-mono text-[11px] font-bold tracking-wider text-[var(--color-text-muted)] uppercase">
                Attribute
              </th>
              {projects.map((p) => (
                <th key={p.id} className="min-w-[180px] py-3 pr-4 align-top">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[var(--color-text)]">{p.title}</div>
                      <span className="mt-1 inline-block rounded-full bg-[var(--color-mint)] px-2 py-0.5 text-[10px] font-semibold text-[var(--color-primary)]">
                        {p.status}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemove(p.slug)}
                      aria-label={`Remove ${p.title} from comparison`}
                      className="rounded-lg p-1 text-[var(--color-text-muted)] hover:bg-[var(--color-section-bg)] hover:text-[var(--color-text)]"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-[var(--color-border)] text-[var(--color-text-secondary)]">
            <tr>
              <th className="py-3 pr-4 font-semibold text-[var(--color-text)]">Primary Domain</th>
              {projects.map((p) => (
                <td key={p.id} className="py-3 pr-4">
                  {p.category}
                </td>
              ))}
            </tr>

            <tr>
              <th className="py-3 pr-4 font-semibold text-[var(--color-text)]">Architecture</th>
              {projects.map((p) => (
                <td key={p.id} className="py-3 pr-4 leading-relaxed">
                  {p.caseStudy.architecture.summary}
                </td>
              ))}
            </tr>

            <tr>
              <th className="py-3 pr-4 font-semibold text-[var(--color-text)]">Core Stack</th>
              {projects.map((p) => (
                <td key={p.id} className="py-3 pr-4">
                  <div className="flex flex-wrap gap-1">
                    {p.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="rounded-md bg-[var(--color-mint-soft)] px-2 py-0.5 font-mono text-[11px] font-medium text-[var(--color-primary)]"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </td>
              ))}
            </tr>

            <tr>
              <th className="py-3 pr-4 font-semibold text-[var(--color-text)]">
                Implemented Build
              </th>
              {projects.map((p) => (
                <td key={p.id} className="py-3 pr-4 leading-relaxed">
                  {p.caseStudy.solution.implementedFeatures.length > 0 ? (
                    <ul className="space-y-1">
                      {p.caseStudy.solution.implementedFeatures.slice(0, 2).map((feat) => (
                        <li key={feat} className="flex items-start gap-1.5">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-[var(--color-text-muted)]">
                      Concept design only (no compiled build claimed)
                    </span>
                  )}
                </td>
              ))}
            </tr>

            <tr>
              <th className="py-3 pr-4 font-semibold text-[var(--color-text)]">Links</th>
              {projects.map((p) => {
                const liveHref = sanitizeHref(p.liveUrl);
                const repoHref = sanitizeHref(p.githubUrl);
                return (
                  <td key={p.id} className="py-3 pr-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <Link
                        to={`/projects/${p.slug}`}
                        className="inline-flex items-center gap-1 font-semibold text-[var(--color-primary)] hover:underline"
                      >
                        <span>Case Study</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                      {liveHref && (
                        <a
                          href={liveHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[var(--color-text)] hover:text-[var(--color-primary)]"
                        >
                          <ExternalLink className="h-3 w-3" />
                          <span>Live Demo</span>
                        </a>
                      )}
                      {repoHref && (
                        <a
                          href={repoHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-[var(--color-text)] hover:text-[var(--color-primary)]"
                        >
                          <Github className="h-3 w-3" />
                          <span>Repo</span>
                        </a>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  );
};
