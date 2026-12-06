import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, GraduationCap, Info, MapPin, Sparkles, X } from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { profile } from '../../data/profile';

export const ActionModals: React.FC = () => {
  const {
    isResumeModalOpen,
    closeResumeModal,
    unconfiguredNotice,
    clearUnconfiguredNotice,
  } = useUI();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        closeResumeModal();
        clearUnconfiguredNotice();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [closeResumeModal, clearUnconfiguredNotice]);

  return (
    <>
      {/* Resume Pending Configuration Modal */}
      <AnimatePresence>
        {isResumeModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={closeResumeModal}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="resume-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-modal w-full max-w-lg rounded-3xl p-6 sm:p-7"
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 id="resume-modal-title" className="text-lg font-bold text-[var(--color-text)]">
                      {profile.resumeTexUrl ? 'Ajij Shaikh — Resume Overview' : 'Resume PDF Pending Upload'}
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      {profile.resumeTexUrl
                        ? 'Verified LaTeX Source Available • PDF Configurable'
                        : 'Verified Profile Summary & Asset Setup'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={closeResumeModal}
                  aria-label="Close modal"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-4">
                <div className="rounded-2xl border border-[var(--color-border-emerald)] bg-[var(--color-section-bg)] p-4">
                  <p className="text-sm leading-relaxed text-[var(--color-text-secondary)]">
                    {profile.resumeTexUrl ? (
                      <>
                        Ajij&apos;s verified LaTeX resume (
                        <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]">
                          Ajij_Shaikh_Resume.tex
                        </code>
                        ) is ready below. Drop a compiled PDF at{' '}
                        <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]">
                          public/assets/Ajij-Shaikh-Resume.pdf
                        </code>{' '}
                        to also enable one-click PDF download.
                      </>
                    ) : (
                      <>
                        No fake or placeholder PDF is generated. Once you place your PDF resume at{' '}
                        <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]">
                          public/assets/Ajij-Shaikh-Resume.pdf
                        </code>{' '}
                        and set{' '}
                        <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]">
                          resumeUrl
                        </code>{' '}
                        in{' '}
                        <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-xs text-[var(--color-primary)]">
                          src/data/profile.ts
                        </code>
                        , this button will download it immediately.
                      </>
                    )}
                  </p>
                </div>

                {/* Verified Quick Profile Card */}
                <div className="space-y-2.5 rounded-2xl border border-[var(--color-border)] p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
                    <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
                    <span>{profile.name} — Verified Summary</span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                    <GraduationCap className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                    <span>
                      {profile.degree} • {profile.college} (Expected Graduation: 2028 • Distinction)
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-xs text-[var(--color-text-secondary)]">
                    <MapPin className="h-4 w-4 shrink-0 text-[var(--color-primary)]" />
                    <span>{profile.location} • HackerRank 5-Star (C++ &amp; Python)</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {profile.professionalInterests.map((interest) => (
                      <span
                        key={interest}
                        className="rounded-full bg-[var(--color-mint-soft)] px-2.5 py-0.5 text-[11px] font-medium text-[var(--color-primary)]"
                      >
                        {interest}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5">
                {profile.resumeTexUrl && (
                  <a
                    href={profile.resumeTexUrl}
                    download="Ajij_Shaikh_Resume.tex"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-4 py-2 text-sm font-semibold text-[var(--color-primary)] transition-colors hover:bg-[var(--color-mint)]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download LaTeX (.tex)</span>
                  </a>
                )}
                {profile.social.linkedin && (
                  <a
                    href={profile.social.linkedin}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                  >
                    <span>LinkedIn</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={closeResumeModal}
                  className="rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                >
                  Done
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Unconfigured External Destination Notice */}
      <AnimatePresence>
        {unconfiguredNotice && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm"
            onClick={clearUnconfiguredNotice}
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="unconfigured-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-modal w-full max-w-md rounded-3xl p-6"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <Info className="h-5 w-5" />
                  </div>
                  <div>
                    <h2
                      id="unconfigured-modal-title"
                      className="text-base font-bold text-[var(--color-text)]"
                    >
                      {unconfiguredNotice.label} Not Configured Yet
                    </h2>
                    <p className="text-xs text-[var(--color-text-muted)]">
                      Honest Link Protection
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={clearUnconfiguredNotice}
                  aria-label="Close notice"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
                {unconfiguredNotice.description}
              </p>

              <div className="mt-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-section-bg)] px-3.5 py-2.5 font-mono text-xs text-[var(--color-primary)]">
                Config path: {unconfiguredNotice.configPath}
              </div>

              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={clearUnconfiguredNotice}
                  className="rounded-full bg-[var(--color-button)] px-5 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
