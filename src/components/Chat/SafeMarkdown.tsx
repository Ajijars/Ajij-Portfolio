import React from 'react';
import { Link } from 'react-router-dom';
import { sanitizeHref } from '../../data/overrides';

interface SafeMarkdownProps {
  content: string;
}

function renderInline(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)]+\))/g;
  const parts = text.split(tokenRegex);

  return parts.map((part, index) => {
    if (!part) return null;

    // Bold **...**
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-semibold text-[var(--color-text)]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    // Inline code `...`
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          className="rounded bg-[var(--color-mint-soft)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--color-primary)]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    // Markdown link [label](url)
    const linkMatch = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
    if (linkMatch) {
      const [, label, rawHref] = linkMatch;
      const safeHref = sanitizeHref(rawHref);
      if (safeHref && safeHref.startsWith('/')) {
        return (
          <Link
            key={index}
            to={safeHref}
            className="font-semibold text-[var(--color-primary)] underline decoration-[var(--color-primary)]/40 underline-offset-2 hover:decoration-[var(--color-primary)]"
          >
            {label}
          </Link>
        );
      }

      if (safeHref && (safeHref.startsWith('https://') || safeHref.startsWith('http://'))) {
        return (
          <a
            key={index}
            href={safeHref}
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-[var(--color-primary)] underline underline-offset-2"
          >
            {label}
          </a>
        );
      }

      // Reject unsafe schemes (e.g. javascript:, data:)
      return <span key={index}>{label}</span>;
    }

    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
}

export const SafeMarkdown: React.FC<SafeMarkdownProps> = ({ content }) => {
  const blocks = content.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2.5 text-sm leading-relaxed text-[var(--color-text-secondary)]">
      {blocks.map((block, bIdx) => {
        if (!block) return null;

        if (block.startsWith('```') && block.endsWith('```')) {
          const inner = block.slice(3, -3).replace(/^[a-zA-Z0-9_-]+\n/, '');
          return (
            <pre
              key={bIdx}
              className="overflow-x-auto rounded-xl border border-[var(--color-border)] bg-[var(--color-section-bg)] p-3 font-mono text-xs text-[var(--color-text)]"
            >
              <code>{inner.trim()}</code>
            </pre>
          );
        }

        const paragraphs = block.trim().split(/\n{2,}/);
        return paragraphs.map((para, pIdx) => {
          const lines = para.split('\n');
          const isBulletList = lines.every((l) => /^[-*•]\s+/.test(l.trim()));
          const isNumberList = lines.every((l) => /^\d+\.\s+/.test(l.trim()));

          if (isBulletList) {
            return (
              <ul key={`${bIdx}-${pIdx}`} className="list-disc space-y-1 pl-5">
                {lines.map((line, lIdx) => (
                  <li key={lIdx}>{renderInline(line.trim().replace(/^[-*•]\s+/, ''))}</li>
                ))}
              </ul>
            );
          }

          if (isNumberList) {
            return (
              <ol key={`${bIdx}-${pIdx}`} className="list-decimal space-y-1 pl-5">
                {lines.map((line, lIdx) => (
                  <li key={lIdx}>{renderInline(line.trim().replace(/^\d+\.\s+/, ''))}</li>
                ))}
              </ol>
            );
          }

          return (
            <p key={`${bIdx}-${pIdx}`} className="whitespace-pre-wrap">
              {renderInline(para)}
            </p>
          );
        });
      })}
    </div>
  );
};
