import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Compass, FolderGit2, Layers, X } from 'lucide-react';
import { getSkillStage, SkillItem, skillCategories } from '../../data/skills';
import { projectsData } from '../../data/projects';
import { SkillIcon } from '../Visuals/SkillIcon';

interface SkillDetailsModalProps {
  skill: SkillItem | null;
  onClose: () => void;
}

export const SkillDetailsModal: React.FC<SkillDetailsModalProps> = ({ skill, onClose }) => {
  useEffect(() => {
    if (!skill) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [skill, onClose]);

  const relatedProjects = skill
    ? projectsData.filter((p) => skill.relatedProjectSlugs.includes(p.slug))
    : [];

  const categoryNames = skill
    ? skill.categories
        .map((catId) => skillCategories.find((c) => c.id === catId)?.title ?? catId)
        .filter(Boolean)
    : [];

  return (
    <AnimatePresence>
      {skill && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="skill-modal-title"
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.18 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal w-full max-w-lg rounded-3xl p-6 sm:p-7"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-4">
              <div className="flex items-center gap-3.5">
                <SkillIcon iconKey={skill.iconKey} size="lg" />
                <div>
                  <h2 id="skill-modal-title" className="text-xl font-bold text-[var(--color-text)]">
                    {skill.name}
                  </h2>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    {categoryNames.map((cat) => (
                      <span
                        key={cat}
                        className="rounded-full bg-[var(--color-mint)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]"
                      >
                        {cat}
                      </span>
                    ))}
                    {skill.learningStatus ? (
                      <span className="rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-primary)]">
                        {skill.learningStatus}
                      </span>
                    ) : (
                      <span className="rounded-full border border-[var(--color-border)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-text-secondary)]">
                        {skill.familiarity ?? getSkillStage(skill)}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close skill details"
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="mt-5 space-y-4">
              <div className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-4">
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Overview</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {skill.description}
                </p>
              </div>

              <div>
                <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                  <Compass className="h-3.5 w-3.5" />
                  <span>How I Use &amp; Explore It</span>
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                  {skill.usage}
                </p>
              </div>

              {relatedProjects.length > 0 && (
                <div className="border-t border-[var(--color-border)] pt-4">
                  <div className="flex items-center gap-2 text-xs font-bold tracking-wider text-[var(--color-primary)] uppercase">
                    <FolderGit2 className="h-3.5 w-3.5" />
                    <span>Related Projects</span>
                  </div>
                  <div className="mt-2.5 space-y-2">
                    {relatedProjects.map((project) => (
                      <Link
                        key={project.id}
                        to={`/projects/${project.slug}`}
                        onClick={onClose}
                        className="group flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-mint-soft)]"
                      >
                        <div>
                          <div className="text-sm font-semibold text-[var(--color-text)] group-hover:text-[var(--color-primary)]">
                            {project.title}
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)]">
                            {project.category} • {project.status}
                          </div>
                        </div>
                        <ArrowRight className="h-4 w-4 text-[var(--color-primary)]" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
              >
                Close
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
