import React, { useState } from 'react';
import { Trash2 } from 'lucide-react';

export const INPUT_CLASS =
  'w-full rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2 text-sm text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-primary)]';

export const LABEL_CLASS = 'mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]';

interface FieldProps {
  label: string;
  hint?: string;
  children: React.ReactNode;
}

export const Field: React.FC<FieldProps> = ({ label, hint, children }) => (
  <div>
    <div className="mb-1.5 flex items-baseline justify-between gap-2">
      <label className="text-xs font-semibold text-[var(--color-text-secondary)]">{label}</label>
      {hint && <span className="text-[11px] text-[var(--color-text-muted)]">{hint}</span>}
    </div>
    {children}
  </div>
);

interface ConfirmActionButtonProps {
  label: string;
  confirmLabel?: string;
  onConfirm: () => void;
  disabled?: boolean;
  variant?: 'danger' | 'neutral';
  icon?: React.ReactNode;
}

export const ConfirmActionButton: React.FC<ConfirmActionButtonProps> = ({
  label,
  confirmLabel = 'Confirm?',
  onConfirm,
  disabled = false,
  variant = 'danger',
  icon,
}) => {
  const [armed, setArmed] = useState(false);

  if (armed) {
    return (
      <span className="inline-flex items-center gap-1.5">
        <button
          type="button"
          disabled={disabled}
          onClick={() => {
            setArmed(false);
            onConfirm();
          }}
          className="inline-flex items-center gap-1 rounded-full bg-red-600 px-3 py-1 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-50"
        >
          {icon ?? <Trash2 className="h-3 w-3" />}
          <span>{confirmLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => setArmed(false)}
          className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]"
        >
          Cancel
        </button>
      </span>
    );
  }

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={() => setArmed(true)}
      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition-colors disabled:opacity-50 ${
        variant === 'danger'
          ? 'border-red-300 text-red-600 hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950/30'
          : 'border-[var(--color-border)] text-[var(--color-text-secondary)] hover:border-[var(--color-primary)]'
      }`}
    >
      {icon ?? <Trash2 className="h-3 w-3" />}
      <span>{label}</span>
    </button>
  );
};

export function moveOrderItem(list: string[], id: string, direction: 'up' | 'down'): string[] {
  const idx = list.indexOf(id);
  if (idx === -1) return list;
  const targetIdx = direction === 'up' ? idx - 1 : idx + 1;
  if (targetIdx < 0 || targetIdx >= list.length) return list;
  const next = [...list];
  [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
  return next;
}

export function fileToBase64(file: File | Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      const base64 = result.includes(',') ? result.split(',')[1] : result;
      resolve(base64);
    };
    reader.onerror = () => reject(new Error('Failed to read selected file.'));
    reader.readAsDataURL(file);
  });
}

export function isValidOptionalUrl(value: string | null | undefined): boolean {
  if (!value || !value.trim()) return true;
  const trimmed = value.trim();
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}
