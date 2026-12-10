import React, { useEffect, useId, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronLeft, ChevronRight, Cpu, Layers } from 'lucide-react';
import { ProjectRecord } from '../../data/projects';

interface ProjectArchitectureDiagramProps {
  project: ProjectRecord;
}

/**
 * Interactive layer-by-layer architecture explorer grounded strictly in a project's
 * verified architecture nodes, workflow stages, and categorized technology groups.
 */
export const ProjectArchitectureDiagram: React.FC<ProjectArchitectureDiagramProps> = ({
  project,
}) => {
  const { architecture, solution, categorizedTechStack } = project.caseStudy;
  const nodes = architecture.available ? architecture.nodes ?? [] : [];
  const [activeIndex, setActiveIndex] = useState(0);
  const uid = useId();

  useEffect(() => {
    setActiveIndex(0);
  }, [project.slug]);

  if (!architecture.available || nodes.length === 0) {
    return (
      <div className="mt-5 space-y-4">
        <div className="rounded-2xl border border-dashed border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-5 text-xs leading-relaxed text-[var(--color-text-secondary)]">
          <strong>Conceptual Architecture Status:</strong>{' '}
          {architecture.placeholderNote ||
            'System architecture diagram is omitted until implementation details are finalized.'}
        </div>
        {solution.mainWorkflow.length > 0 && (
          <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-4">
            <div className="font-mono text-[11px] font-bold tracking-wider text-[var(--color-primary)] uppercase">
              Planned Flow Outline
            </div>
            <div className="mt-2.5 flex flex-wrap items-center gap-2 text-xs text-[var(--color-text-secondary)]">
              {solution.mainWorkflow.map((step, idx) => (
                <React.Fragment key={step}>
                  <span className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-1.5 font-medium">
                    {idx + 1}. {step}
                  </span>
                  {idx < solution.mainWorkflow.length - 1 && (
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  }

  const safeIndex = Math.min(activeIndex, nodes.length - 1);
  const activeNode = nodes[safeIndex];

  // Match categorized tech stack groups/items heuristically by keyword overlap with node label/role.
  const nodeTokens = `${activeNode.label} ${activeNode.role}`
    .toLowerCase()
    .split(/[^a-z0-9+]+/)
    .filter((t) => t.length >= 2);

  const matchedTools = Array.from(
    new Set(
      categorizedTechStack.flatMap((group) => {
        const groupText = group.category.toLowerCase();
        const groupMatches = nodeTokens.some((tok) => groupText.includes(tok));
        return group.items
          .filter(
            (item) =>
              groupMatches ||
              nodeTokens.some(
                (tok) =>
                  item.name.toLowerCase().includes(tok) || tok.includes(item.name.toLowerCase()),
              ),
          )
          .map((item) => item.name);
      }),
    ),
  );

  const displayTools = matchedTools.length > 0 ? matchedTools : project.technologies;
  const mappedWorkflowStep = solution.mainWorkflow[safeIndex] ?? null;

  const handleStageKeyDown = (e: React.KeyboardEvent, idx: number) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((idx + 1) % nodes.length);
    } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((idx - 1 + nodes.length) % nodes.length);
    } else if (e.key === 'Home') {
      e.preventDefault();
      setActiveIndex(0);
    } else if (e.key === 'End') {
      e.preventDefault();
      setActiveIndex(nodes.length - 1);
    }
  };

  return (
    <div className="mt-6 space-y-5">
      {/* Interactive Stage Flow Graph */}
      <div
        role="tablist"
        aria-label={`${project.title} architecture layers`}
        className="grid gap-3 md:grid-cols-3"
      >
        {nodes.map((node, i) => {
          const isSelected = i === safeIndex;
          return (
            <div key={node.label} className="relative flex items-stretch gap-2">
              <button
                type="button"
                id={`${uid}-tab-${i}`}
                role="tab"
                aria-selected={isSelected}
                aria-controls={`${uid}-panel`}
                onClick={() => setActiveIndex(i)}
                onKeyDown={(e) => handleStageKeyDown(e, i)}
                className={`flex w-full flex-col rounded-2xl border p-5 text-left transition-all focus-visible:ring-2 focus-visible:ring-[var(--color-primary)] focus-visible:outline-none ${
                  isSelected
                    ? 'border-[var(--color-primary)] bg-[var(--color-mint-soft)] shadow-[var(--shadow-sm)]'
                    : 'border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] hover:border-[var(--color-primary)]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-xs font-bold text-[var(--color-primary)]">
                    STAGE 0{i + 1}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isSelected
                        ? 'bg-[var(--color-button)] text-white'
                        : 'bg-[var(--color-surface)] text-[var(--color-text-muted)]'
                    }`}
                  >
                    {isSelected ? 'Inspecting' : 'Inspect'}
                  </span>
                </div>
                <h3 className="mt-1.5 text-base font-bold text-[var(--color-text)]">{node.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--color-text-secondary)]">
                  {node.role}
                </p>
              </button>

              {i < nodes.length - 1 && (
                <div
                  aria-hidden="true"
                  className="hidden shrink-0 items-center justify-center text-[var(--color-primary)] md:flex"
                >
                  <ArrowRight className="h-4 w-4" />
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected Layer Inspector Panel */}
      <div
        id={`${uid}-panel`}
        role="tabpanel"
        aria-labelledby={`${uid}-tab-${safeIndex}`}
        className="rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
              <Layers className="h-4 w-4" />
            </span>
            <div>
              <div className="font-mono text-[11px] font-bold text-[var(--color-primary)] uppercase">
                Layer 0{safeIndex + 1} of 0{nodes.length} &bull; {project.status}
              </div>
              <h4 className="text-sm font-bold text-[var(--color-text)] sm:text-base">
                {activeNode.label}
              </h4>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev - 1 + nodes.length) % nodes.length)}
              aria-label="Previous architecture layer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % nodes.length)}
              aria-label="Next architecture layer"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-4 grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--color-primary)] uppercase">
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Responsibility &amp; Execution Flow</span>
            </div>
            <p className="text-xs leading-relaxed text-[var(--color-text-secondary)] sm:text-sm">
              {activeNode.role}.
              {mappedWorkflowStep ? ` Workflow step: ${mappedWorkflowStep}` : ''}
            </p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center gap-1.5 font-mono text-[11px] font-bold text-[var(--color-primary)] uppercase">
              <Cpu className="h-3.5 w-3.5" />
              <span>Associated Technologies</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {displayTools.map((tool) => (
                <span
                  key={tool}
                  className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--color-text)]"
                >
                  {tool}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
