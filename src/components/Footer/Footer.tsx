import React from 'react';
import { Link } from 'react-router-dom';
import { useReducedMotion } from 'framer-motion';
import { ArrowUp, Github, Linkedin, Lock, Mail, MapPin, Sparkles } from 'lucide-react';
import { profile } from '../../data/profile';
import { portfolioOverrides } from '../../data/overrides';
import { useUI } from '../../context/UIContext';

export const Footer: React.FC = () => {
  const { handleConfiguredAction } = useUI();
  const prefersReduced = useReducedMotion();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: prefersReduced ? 'auto' : 'smooth' });
  };

  return (
    <footer className="glass-mint relative border-t border-[var(--color-border)]">
      {/* Subtle decorative center emblem divider */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-16">
        <div className="grid gap-10 md:grid-cols-12">
          {/* Brand Summary */}
          <div className="space-y-4 md:col-span-5">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-lg font-bold text-[var(--color-text)]"
            >
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[var(--color-mint)] font-mono text-sm font-bold text-[var(--color-primary)]">
                &lt;/&gt;
              </span>
              <span className="font-[family-name:var(--font-display)]">{profile.name}</span>
            </Link>
            <p className="max-w-md text-sm leading-relaxed text-[var(--color-text-secondary)]">
              {portfolioOverrides.siteSettings?.footerTagline ||
                `${profile.name} (Shaikh Ajij Rafik) — ${profile.degree} student at ${profile.college}. Focused on Data Analytics, AI/ML, Full-Stack Development, and Cloud Computing.`}
            </p>
            <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
              <MapPin className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              <span>{profile.location}</span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="grid grid-cols-2 gap-8 md:col-span-4">
            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[var(--color-text)] uppercase">
                Explore
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--color-text-secondary)]">
                <li>
                  <Link to="/" className="transition-colors hover:text-[var(--color-primary)]">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/about" className="transition-colors hover:text-[var(--color-primary)]">
                    About Me
                  </Link>
                </li>
                <li>
                  <Link
                    to="/projects"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Projects
                  </Link>
                </li>
                <li>
                  <Link
                    to="/skills"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Technical Skills
                  </Link>
                </li>
                <li>
                  <Link
                    to="/skills/achievements"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Achievements
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-xs font-semibold tracking-wider text-[var(--color-text)] uppercase">
                Journey
              </h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[var(--color-text-secondary)]">
                <li>
                  <Link
                    to="/education"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Education
                  </Link>
                </li>
                <li>
                  <Link
                    to="/experience"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Experience
                  </Link>
                </li>
                <li>
                  <Link
                    to="/journey"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Professional Journey
                  </Link>
                </li>
                <li>
                  <Link
                    to="/ask-ai"
                    className="inline-flex items-center gap-1 transition-colors hover:text-[var(--color-primary)]"
                  >
                    <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                    <span>Ask AI</span>
                  </Link>
                </li>
                <li>
                  <Link
                    to="/contact"
                    className="transition-colors hover:text-[var(--color-primary)]"
                  >
                    Contact
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Connect & Actions */}
          <div className="space-y-4 md:col-span-3">
            <h3 className="text-xs font-semibold tracking-wider text-[var(--color-text)] uppercase">
              Connect
            </h3>
            <div className="flex flex-wrap items-center gap-2.5">
              {profile.social.github ? (
                <a
                  href={profile.social.github}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Ajij Shaikh on GitHub"
                  title="Ajij Shaikh on GitHub"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Github className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    handleConfiguredAction(
                      profile.social.github,
                      'GitHub',
                      'src/data/profile.ts → social.github',
                    )
                  }
                  aria-label="GitHub profile"
                  title="GitHub URL pending configuration"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Github className="h-4 w-4" />
                </button>
              )}

              {profile.social.linkedin ? (
                <a
                  href={profile.social.linkedin}
                  target="_blank"
                  rel="me noopener noreferrer"
                  aria-label="Ajij Shaikh on LinkedIn"
                  title="Ajij Shaikh on LinkedIn"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Linkedin className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    handleConfiguredAction(
                      profile.social.linkedin,
                      'LinkedIn',
                      'src/data/profile.ts → social.linkedin',
                    )
                  }
                  aria-label="LinkedIn profile"
                  title="LinkedIn URL pending configuration"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Linkedin className="h-4 w-4" />
                </button>
              )}

              {profile.social.email ? (
                <a
                  href={`mailto:${profile.social.email}`}
                  aria-label="Email Ajij Shaikh"
                  title={profile.social.email}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Mail className="h-4 w-4" />
                </a>
              ) : (
                <button
                  type="button"
                  onClick={() =>
                    handleConfiguredAction(
                      profile.social.email ? `mailto:${profile.social.email}` : null,
                      'Email',
                      'src/data/profile.ts → social.email',
                    )
                  }
                  aria-label="Send email"
                  title="Email address pending configuration"
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
                >
                  <Mail className="h-4 w-4" />
                </button>
              )}
            </div>

            {!profile.social.github && !profile.social.linkedin && !profile.social.email && (
              <p className="text-[11px] text-[var(--color-text-muted)]">
                External channels pending setup in{' '}
                <code className="font-mono text-[var(--color-primary)]">profile.ts</code>.
              </p>
            )}
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[var(--color-border)] pt-6 sm:flex-row">
          <p className="text-center text-xs text-[var(--color-text-muted)] sm:text-left">
            &copy; {new Date().getFullYear()} {profile.name}. Crafted with React, TypeScript &amp;
            Emerald Glassmorphism.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <Link
              to="/admin"
              aria-label="Portfolio Admin Login"
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-muted)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <Lock className="h-3.5 w-3.5" />
              <span>Admin</span>
            </Link>

            <button
              type="button"
              onClick={scrollToTop}
              className="inline-flex items-center gap-1.5 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-all hover:-translate-y-0.5 hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <span>Back to top</span>
              <ArrowUp className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
