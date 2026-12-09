import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Award,
  Briefcase,
  Code2,
  Compass,
  Download,
  FolderGit2,
  GraduationCap,
  Home,
  Mail,
  Moon,
  Search,
  Sparkles,
  Sun,
  User,
  X,
} from 'lucide-react';
import { useUI } from '../../context/UIContext';
import { useTheme } from '../../context/ThemeContext';
import { projectsData } from '../../data/projects';
import { useDialogA11y } from '../../hooks/useDialogA11y';

interface CommandItem {
  id: string;
  label: string;
  subtitle: string;
  group: 'Navigate' | 'Projects' | 'Actions';
  icon: React.ReactNode;
  action: () => void;
}

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const { isCommandPaletteOpen, setCommandPaletteOpen, triggerResumeDownload } = useUI();
  const { theme, toggleTheme } = useTheme();
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback(() => {
    setCommandPaletteOpen(false);
    setQuery('');
    setActiveIndex(0);
  }, [setCommandPaletteOpen]);

  useDialogA11y(isCommandPaletteOpen, dialogRef, close);

  const items: CommandItem[] = useMemo(() => {
    const go = (path: string) => {
      close();
      navigate(path);
    };

    const navCommands: CommandItem[] = [
      {
        id: 'nav-home',
        label: 'Home',
        subtitle: 'Landing overview & featured highlights',
        group: 'Navigate',
        icon: <Home className="h-4 w-4" />,
        action: () => go('/'),
      },
      {
        id: 'nav-about',
        label: 'About Me',
        subtitle: 'Background, interests & approach to tech',
        group: 'Navigate',
        icon: <User className="h-4 w-4" />,
        action: () => go('/about'),
      },
      {
        id: 'nav-projects',
        label: 'Projects',
        subtitle: 'Explore built & proposed technical projects',
        group: 'Navigate',
        icon: <FolderGit2 className="h-4 w-4" />,
        action: () => go('/projects'),
      },
      {
        id: 'nav-skills',
        label: 'Technical Skills',
        subtitle: 'Languages, web, analytics, AI/ML & cloud stack',
        group: 'Navigate',
        icon: <Code2 className="h-4 w-4" />,
        action: () => go('/skills'),
      },
      {
        id: 'nav-achievements',
        label: 'Achievements & Certifications',
        subtitle: 'Recognitions & verified credentials',
        group: 'Navigate',
        icon: <Award className="h-4 w-4" />,
        action: () => go('/skills/achievements'),
      },
      {
        id: 'nav-education',
        label: 'Education',
        subtitle: 'Academic background & coursework',
        group: 'Navigate',
        icon: <GraduationCap className="h-4 w-4" />,
        action: () => go('/education'),
      },
      {
        id: 'nav-experience',
        label: 'Experience',
        subtitle: 'Internships & professional exposure',
        group: 'Navigate',
        icon: <Briefcase className="h-4 w-4" />,
        action: () => go('/experience'),
      },
      {
        id: 'nav-journey',
        label: 'Professional Journey',
        subtitle: 'Interactive milestone story & growth path',
        group: 'Navigate',
        icon: <Compass className="h-4 w-4" />,
        action: () => go('/journey'),
      },
      {
        id: 'nav-ask-ai',
        label: 'Ask Ajij AI',
        subtitle: 'Interactive portfolio assistant',
        group: 'Navigate',
        icon: <Sparkles className="h-4 w-4" />,
        action: () => go('/ask-ai'),
      },
      {
        id: 'nav-contact',
        label: 'Contact',
        subtitle: 'Send a message or connect',
        group: 'Navigate',
        icon: <Mail className="h-4 w-4" />,
        action: () => go('/contact'),
      },
    ];

    const projectCommands: CommandItem[] = projectsData.map((p) => ({
      id: `proj-${p.id}`,
      label: p.title,
      subtitle: `${p.category} • ${p.technologies.join(', ')}`,
      group: 'Projects',
      icon: <FolderGit2 className="h-4 w-4" />,
      action: () => go(`/projects/${p.slug}`),
    }));

    const actionCommands: CommandItem[] = [
      {
        id: 'act-resume',
        label: 'Download Resume',
        subtitle: 'Check configured resume PDF or view summary',
        group: 'Actions',
        icon: <Download className="h-4 w-4" />,
        action: () => {
          close();
          triggerResumeDownload();
        },
      },
      {
        id: 'act-theme',
        label: `Switch to ${theme === 'light' ? 'Dark' : 'Light'} Mode`,
        subtitle: 'Toggle emerald light / dark appearance',
        group: 'Actions',
        icon: theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />,
        action: () => {
          toggleTheme();
          close();
        },
      },
    ];

    return [...navCommands, ...projectCommands, ...actionCommands];
  }, [close, navigate, theme, toggleTheme, triggerResumeDownload]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q),
    );
  }, [items, query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query, isCommandPaletteOpen]);

  useEffect(() => {
    if (!isCommandPaletteOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        close();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIndex((prev) => (filtered.length > 0 ? (prev + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIndex((prev) =>
          filtered.length > 0 ? (prev - 1 + filtered.length) % filtered.length : 0,
        );
      } else if (e.key === 'Enter' && filtered[activeIndex]) {
        e.preventDefault();
        filtered[activeIndex].action();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIndex, close, filtered, isCommandPaletteOpen]);

  return (
    <AnimatePresence>
      {isCommandPaletteOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-4 pt-20 backdrop-blur-sm"
          onClick={close}
        >
          <motion.div
            ref={dialogRef}
            tabIndex={-1}
            role="dialog"
            aria-modal="true"
            aria-label="Quick navigation command menu"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.16 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl overflow-hidden rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] shadow-[var(--shadow-lg)]"
          >
            <div className="flex items-center gap-3 border-b border-[var(--color-border)] px-4 py-3">
              <Search className="h-4 w-4 text-[var(--color-primary)]" />
              <input
                type="text"
                aria-label="Search portfolio pages, projects, and skills"
                data-autofocus
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Jump to a page, project, or action..."
                className="w-full bg-transparent text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)] focus:outline-none"
              />
              <button
                type="button"
                onClick={close}
                aria-label="Close command palette"
                className="rounded-lg p-1 text-[var(--color-text-muted)] hover:text-[var(--color-text)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="max-h-80 overflow-y-auto p-2">
              {filtered.length === 0 ? (
                <div className="py-10 text-center text-sm text-[var(--color-text-muted)]">
                  No matching pages or projects found.
                </div>
              ) : (
                filtered.map((item, idx) => {
                  const isActive = idx === activeIndex;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onMouseEnter={() => setActiveIndex(idx)}
                      onClick={item.action}
                      className={`group flex w-full items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        isActive ? 'bg-[var(--color-mint-soft)]' : 'hover:bg-[var(--color-mint-soft)]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-mint)] text-[var(--color-primary)]">
                          {item.icon}
                        </span>
                        <div>
                          <div
                            className={`text-sm font-semibold ${
                              isActive
                                ? 'text-[var(--color-primary)]'
                                : 'text-[var(--color-text)] group-hover:text-[var(--color-primary)]'
                            }`}
                          >
                            {item.label}
                          </div>
                          <div className="text-xs text-[var(--color-text-muted)]">
                            {item.subtitle}
                          </div>
                        </div>
                      </div>
                      <span className="flex items-center gap-1.5 text-[11px] font-medium text-[var(--color-text-muted)]">
                        <span>{item.group}</span>
                        <ArrowRight
                          className={`h-3.5 w-3.5 transition-opacity ${
                            isActive ? 'opacity-100 text-[var(--color-primary)]' : 'opacity-0 group-hover:opacity-100'
                          }`}
                        />
                      </span>
                    </button>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
