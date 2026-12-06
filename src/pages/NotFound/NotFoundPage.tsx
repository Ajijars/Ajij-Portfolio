import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowLeft,
  Compass,
  FolderGit2,
  Home,
  Mail,
  Search,
} from 'lucide-react';
import { SwooshUnderline } from '../../components/Animations/MotionPrimitives';
import { PageAmbientBackdrop } from '../../components/DesignSystem/GradientBlob';

interface NotFoundPageProps {
  heading?: string;
  description?: string;
  badgeText?: string;
}

const quickLinks = [
  { label: 'About', to: '/about' },
  { label: 'Projects', to: '/projects' },
  { label: 'Skills', to: '/skills' },
  { label: 'Education', to: '/education' },
  { label: 'Experience', to: '/experience' },
  { label: 'Contact', to: '/contact' },
];

export const NotFoundPage: React.FC<NotFoundPageProps> = ({
  heading = 'Oops! Page Not Found',
  description = "The page you're looking for may have been moved, removed or doesn't exist.",
  badgeText = 'Error 404',
}) => {
  const location = useLocation();
  const navigate = useNavigate();
  const prefersReduced = useReducedMotion();

  return (
    <section className="relative overflow-hidden py-14 sm:py-20 lg:py-24">
      {/* Ambient Aurora & Animated SVG Gradient Blobs */}
      <PageAmbientBackdrop preset="notfound" />
      <div
        aria-hidden="true"
        className="dot-grid-pattern pointer-events-none absolute top-12 right-10 hidden h-28 w-28 opacity-50 md:block"
      />

      <div className="relative mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
        <motion.div
          initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="glass-panel relative overflow-hidden rounded-[2rem] px-6 py-10 sm:px-12 sm:py-14"
        >
          {/* Floating Minimal Geometric SVG Accents */}
          <motion.div
            aria-hidden="true"
            animate={prefersReduced ? undefined : { y: [0, -6, 0] }}
            transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
            className="pointer-events-none absolute top-6 left-6 hidden h-10 w-10 items-center justify-center rounded-xl bg-[var(--color-mint)] font-mono text-xs font-bold text-[var(--color-primary)] sm:flex"
          >
            &lt;/&gt;
          </motion.div>

          <motion.div
            aria-hidden="true"
            animate={prefersReduced ? undefined : { y: [0, 6, 0] }}
            transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
            className="pointer-events-none absolute right-6 bottom-6 hidden h-10 w-10 items-center justify-center rounded-xl border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] text-[var(--color-primary)] sm:flex"
          >
            <Compass className="h-4 w-4" />
          </motion.div>

          {/* Status Label */}
          <span className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border-emerald)] bg-[var(--color-mint-soft)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-primary)]">
            <Search className="h-3.5 w-3.5" />
            <span>{badgeText}</span>
          </span>

          {/* Large Emerald Gradient 404 Typography + Minimal Orbit SVG */}
          <div className="relative mx-auto mt-5 flex max-w-sm flex-col items-center justify-center">
            <motion.div
              initial={prefersReduced ? { opacity: 1 } : { scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.4, delay: 0.05 }}
              className="gradient-text-emerald font-[family-name:var(--font-display)] text-7xl leading-none font-extrabold tracking-tight select-none sm:text-8xl lg:text-9xl"
            >
              404
            </motion.div>

            <svg
              aria-hidden="true"
              viewBox="0 0 280 28"
              fill="none"
              className="pointer-events-none mt-2 h-6 w-56 opacity-75"
            >
              <motion.path
                d="M14 20 C84 4 196 4 266 20"
                stroke="#10B981"
                strokeWidth="2"
                strokeDasharray="6 6"
                strokeLinecap="round"
                initial={{ pathLength: prefersReduced ? 1 : 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.45, delay: 0.1 }}
              />
              <circle cx="14" cy="20" r="3.5" fill="#087443" />
              <circle cx="266" cy="20" r="3.5" fill="#34D399" />
            </svg>
          </div>

          {/* Main Heading & Supporting Copy */}
          <h1 className="mt-4 text-2xl font-extrabold text-[var(--color-text)] sm:text-4xl">
            {heading}
          </h1>
          <div className="mx-auto mt-1.5 max-w-[160px]">
            <SwooshUnderline className="h-3" />
          </div>

          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base">
            {description}
          </p>

          {/* Attempted Route Pill */}
          <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-section-bg)] px-3.5 py-1.5 font-mono text-xs text-[var(--color-text-muted)]">
            <span className="shrink-0 font-semibold text-[var(--color-primary)]">Path:</span>
            <span className="truncate">{location.pathname}</span>
          </div>

          {/* Navigation Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-full bg-[var(--color-button)] px-6 py-3 text-sm font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)] active:scale-[0.98]"
            >
              <Home className="h-4 w-4" />
              <span>Back to Home</span>
            </Link>

            <Link
              to="/projects"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <FolderGit2 className="h-4 w-4 text-[var(--color-primary)]" />
              <span>Explore Projects</span>
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-5 py-3 text-sm font-semibold text-[var(--color-text)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
            >
              <Mail className="h-4 w-4 text-[var(--color-primary)]" />
              <span>Contact Me</span>
            </Link>

            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 rounded-full px-4 py-3 text-xs font-semibold text-[var(--color-text-muted)] transition-colors hover:text-[var(--color-primary)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Previous Page</span>
            </button>
          </div>

          {/* Compact Quick Links Strip */}
          <nav
            aria-label="Quick portfolio links"
            className="mt-9 border-t border-[var(--color-border)] pt-6"
          >
            <div className="text-[11px] font-semibold tracking-wider text-[var(--color-text-muted)] uppercase">
              Quick Navigation
            </div>
            <div className="mt-3 flex flex-wrap justify-center gap-2">
              {quickLinks.map((lnk) => (
                <Link
                  key={lnk.to}
                  to={lnk.to}
                  className="rounded-full border border-[var(--color-border)] bg-[var(--color-section-bg)] px-3.5 py-1.5 text-xs font-semibold text-[var(--color-text-secondary)] transition-colors hover:border-[var(--color-primary)] hover:bg-[var(--color-mint-soft)] hover:text-[var(--color-primary)]"
                >
                  {lnk.label}
                </Link>
              ))}
            </div>
          </nav>
        </motion.div>
      </div>
    </section>
  );
};
