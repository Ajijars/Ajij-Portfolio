import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Award,
  Calendar,
  Download,
  ExternalLink,
  FileCheck2,
  FileWarning,
  ShieldCheck,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
} from 'lucide-react';
import { CredentialRecord } from '../../data/achievements';

interface CertificateViewerModalProps {
  record: CredentialRecord | null;
  onClose: () => void;
}

export const CertificateViewerModal: React.FC<CertificateViewerModalProps> = ({
  record,
  onClose,
}) => {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    setZoom(1);
  }, [record]);

  useEffect(() => {
    if (!record) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [record, onClose]);

  const isPdf =
    record?.certificateFileType === 'pdf' ||
    record?.certificateFilePath?.toLowerCase().endsWith('.pdf');

  return (
    <AnimatePresence>
      {record && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-sm sm:p-6"
          onClick={onClose}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="certificate-viewer-title"
            initial={{ opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-modal relative max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-3xl p-5 sm:p-8"
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-border)] pb-5">
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--color-mint)] px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
                    <Award className="h-3.5 w-3.5" />
                    <span>{record.status}</span>
                  </span>
                  <span className="rounded-full border border-[var(--color-border)] bg-[var(--color-section-bg)] px-3 py-1 text-xs font-medium text-[var(--color-text-secondary)]">
                    {record.category}
                  </span>
                </div>
                <h2
                  id="certificate-viewer-title"
                  className="text-xl font-bold text-[var(--color-text)] sm:text-2xl"
                >
                  {record.title}
                </h2>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close certificate viewer"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:border-[var(--color-primary)] hover:text-[var(--color-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Metadata Strip */}
            <div className="mt-4 flex flex-wrap gap-3 text-xs text-[var(--color-text-secondary)]">
              {record.issuer && (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-section-bg)] px-3 py-1.5 font-medium">
                  <ShieldCheck className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  <span>Issued by: {record.issuer}</span>
                </div>
              )}
              {record.issueDate && (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-section-bg)] px-3 py-1.5 font-medium">
                  <Calendar className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  <span>Date: {record.issueDate}</span>
                </div>
              )}
              {record.certificateId && (
                <div className="inline-flex items-center gap-1.5 rounded-xl bg-[var(--color-section-bg)] px-3 py-1.5 font-mono font-medium">
                  <FileCheck2 className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                  <span>ID: {record.certificateId}</span>
                </div>
              )}
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {record.description}
            </p>

            {/* Certificate Document Viewer Area */}
            <div className="mt-5 overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-section-bg)]">
              {record.certificateFilePath ? (
                <div>
                  {/* Toolbar */}
                  {!isPdf && (
                    <div className="flex items-center justify-between border-b border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-xs">
                      <span className="font-medium text-[var(--color-text-muted)]">
                        Original Document Preview ({Math.round(zoom * 100)}%)
                      </span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setZoom((z) => Math.max(1, Number((z - 0.25).toFixed(2))))}
                          aria-label="Zoom out certificate"
                          className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                        >
                          <ZoomOut className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setZoom((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))))}
                          aria-label="Zoom in certificate"
                          className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                        >
                          <ZoomIn className="h-3.5 w-3.5" />
                        </button>
                        {zoom > 1 && (
                          <button
                            type="button"
                            onClick={() => setZoom(1)}
                            aria-label="Reset zoom"
                            className="rounded-lg border border-[var(--color-border)] p-1.5 text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {isPdf ? (
                    <iframe
                      title={`${record.title} PDF preview`}
                      src={record.certificateFilePath}
                      className="h-[420px] w-full border-0"
                    />
                  ) : (
                    <div className="max-h-[420px] overflow-auto p-4 text-center">
                      <img
                        src={record.certificateFilePath}
                        alt={record.title}
                        style={{ transform: `scale(${zoom})`, transformOrigin: 'top center' }}
                        className="mx-auto max-h-[380px] rounded-xl object-contain transition-transform duration-200"
                      />
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
                  <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
                    <FileWarning className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-[var(--color-text)]">
                    Original Certificate File Not Yet Uploaded
                  </h3>
                  <p className="mt-2 max-w-md text-xs leading-relaxed text-[var(--color-text-secondary)]">
                    No fake certificate graphic is generated. Place the original image or PDF
                    inside{' '}
                    <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-[var(--color-primary)]">
                      public/certificates/
                    </code>{' '}
                    and set{' '}
                    <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-[var(--color-primary)]">
                      certificateFilePath
                    </code>{' '}
                    in{' '}
                    <code className="rounded bg-[var(--color-mint)] px-1.5 py-0.5 font-mono text-[var(--color-primary)]">
                      src/data/achievements.ts
                    </code>{' '}
                    to render and download it here.
                  </p>
                </div>
              )}
            </div>

            {/* Tech / Tags */}
            {record.technologies.length > 0 && (
              <div className="mt-5 flex flex-wrap gap-2">
                {record.technologies.map((tag) => (
                  <span
                    key={tag}
                    className="rounded-full bg-[var(--color-mint-soft)] px-3 py-1 font-mono text-xs font-medium text-[var(--color-primary)]"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}

            {/* Footer Controls */}
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-border)] pt-5">
              <div className="flex flex-wrap items-center gap-2.5">
                {record.certificateFilePath && (
                  <a
                    href={record.certificateFilePath}
                    download
                    className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--color-button-hover)]"
                  >
                    <Download className="h-4 w-4" />
                    <span>Download Certificate</span>
                  </a>
                )}

                {record.verificationUrl && (
                  <a
                    href={record.verificationUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>Verify Credential</span>
                  </a>
                )}
              </div>

              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[var(--color-border)] px-5 py-2 text-sm font-semibold text-[var(--color-text)] transition-colors hover:border-[var(--color-primary)]"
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
