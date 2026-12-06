import React, { useState } from 'react';
import { AlertCircle, Eye, EyeOff, Loader2, Lock, Settings2, ShieldCheck } from 'lucide-react';

export interface AdminStatusInfo {
  authConfigured: boolean;
  githubConfigured: boolean;
  configured: boolean;
  authenticated: boolean;
  username: string | null;
  githubTarget: {
    owner: string;
    repo: string;
    branch: string;
  };
  requiredEnvVars: string[];
}

interface AdminLoginCardProps {
  status: AdminStatusInfo;
  onLoginSuccess: (username: string) => void;
}

export const AdminLoginCard: React.FC<AdminLoginCardProps> = ({ status, onLoginSuccess }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorText(null);

    if (!username.trim() || !password) {
      setErrorText('Please enter both username and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username: username.trim(), password }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        setErrorText(data.message || 'Unable to sign in right now.');
        return;
      }
      onLoginSuccess(data.username || username.trim());
    } catch {
      setErrorText('Could not reach the admin authentication endpoint.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="glass-modal mx-auto max-w-md rounded-3xl p-6 sm:p-8">
      <div className="flex items-center gap-3.5">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[var(--color-mint)] text-[var(--color-primary)]">
          <Lock className="h-5 w-5" />
        </span>
        <div>
          <h2 className="text-xl font-bold text-[var(--color-text)]">Admin Sign In</h2>
          <p className="text-xs text-[var(--color-text-muted)]">
            GitHub-backed content updates for {status.githubTarget.owner}/{status.githubTarget.repo}
          </p>
        </div>
      </div>

      {!status.authConfigured && (
        <div className="mt-5 rounded-2xl border border-amber-300/70 bg-amber-50/85 p-4 text-xs leading-relaxed text-amber-950 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
          <div className="flex items-start gap-2.5">
            <Settings2 className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <strong>Setup Required in Vercel / .env:</strong> Add{' '}
              <code className="font-mono font-semibold">ADMIN_USERNAME</code>,{' '}
              <code className="font-mono font-semibold">ADMIN_PASSWORD</code> (or{' '}
              <code className="font-mono font-semibold">ADMIN_PASSWORD_HASH</code>), and{' '}
              <code className="font-mono font-semibold">GITHUB_TOKEN</code> to enable sign-in and saving.
            </div>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label
            htmlFor="admin-username"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]"
          >
            Username
          </label>
          <input
            id="admin-username"
            type="text"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="Enter admin username"
            className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 text-sm text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-primary)]"
          />
        </div>

        <div>
          <label
            htmlFor="admin-password"
            className="mb-1.5 block text-xs font-semibold text-[var(--color-text-secondary)]"
          >
            Password
          </label>
          <div className="relative">
            <input
              id="admin-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              className="w-full rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] px-4 py-2.5 pr-11 text-sm text-[var(--color-text)] outline-none transition-colors focus:border-[var(--color-primary)]"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? 'Hide password' : 'Show password'}
              className="absolute top-1/2 right-3 -translate-y-1/2 rounded-lg p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
            >
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {errorText && (
          <div
            role="alert"
            className="flex items-start gap-2 rounded-2xl border border-red-300/80 bg-red-50/90 p-3 text-xs text-red-800 dark:border-red-800/60 dark:bg-red-950/40 dark:text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{errorText}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-button)] px-5 py-2.5 text-sm font-semibold text-white transition-all hover:bg-[var(--color-button-hover)] disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Signing In...</span>
            </>
          ) : (
            <>
              <ShieldCheck className="h-4 w-4" />
              <span>Sign In to Portfolio Admin</span>
            </>
          )}
        </button>
      </form>
    </div>
  );
};
