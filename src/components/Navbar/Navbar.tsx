import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Award,
  ChevronDown,
  Code2,
  Command,
  Download,
  Menu,
  Moon,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { navigationItems } from '../../data/navigation';
import { profile } from '../../data/profile';
import { useTheme } from '../../context/ThemeContext';
import { useUI } from '../../context/UIContext';

export const Navbar: React.FC = () => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();
  const { theme, toggleTheme } = useTheme();
  const { triggerResumeDownload, setCommandPaletteOpen } = useUI();

  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [skillsDropdownOpen, setSkillsDropdownOpen] = useState(false);
  const [mobileSkillsOpen, setMobileSkillsOpen] = useState(false);

  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const dropdownTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 18);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setSkillsDropdownOpen(false);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSkillsDropdownOpen(false);
        setMobileOpen(false);
      }
    };
    const onClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setSkillsDropdownOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, []);

  const handleMouseEnterDropdown = () => {
    if (dropdownTimerRef.current) window.clearTimeout(dropdownTimerRef.current);
    setSkillsDropdownOpen(true);
  };

  const handleMouseLeaveDropdown = () => {
    dropdownTimerRef.current = window.setTimeout(() => {
      setSkillsDropdownOpen(false);
    }, 150);
  };

  const isHome = location.pathname === '/';
  const hideUntilScrolled = isHome && !scrolled && !mobileOpen;

  const isSkillsActive =
    location.pathname.startsWith('/skills') || location.pathname.startsWith('/achievements');

  return (
    <header
      className={`${isHome ? 'fixed top-0 right-0 left-0' : 'sticky top-0'
        } z-40 w-full border-b border-transparent bg-transparent backdrop-blur-md transition-all duration-300 ${hideUntilScrolled
          ? 'pointer-events-none -translate-y-full opacity-0 focus-within:pointer-events-auto focus-within:translate-y-0 focus-within:opacity-100'
          : 'pointer-events-auto translate-y-0 opacity-100'
        }`}
    >
      <div className="mx-auto flex h-12 max-w-7xl items-center justify-between gap-2.5 px-4 sm:h-14 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="group flex shrink-0 items-center gap-2 rounded-xl px-1 py-0.5 text-base font-bold tracking-tight text-[var(--color-text)] transition-colors"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-[var(--color-mint)] font-mono text-xs font-bold text-[var(--color-primary)] transition-transform duration-200 group-hover:scale-105">
            &lt;/&gt;
          </span>
          <span className="font-[family-name:var(--font-display)]">{profile.brandLogoText}</span>
        </Link>

        {/* Desktop Nav */}
        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {navigationItems.map((item) => {
            if (item.children) {
              return (
                <div
                  key={item.label}
                  ref={dropdownRef}
                  className="relative"
                  onMouseEnter={handleMouseEnterDropdown}
                  onMouseLeave={handleMouseLeaveDropdown}
                >
                  <button
                    type="button"
                    aria-expanded={skillsDropdownOpen}
                    aria-haspopup="menu"
                    onClick={() => setSkillsDropdownOpen((prev) => !prev)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowDown') {
                        e.preventDefault();
                        setSkillsDropdownOpen(true);
                      }
                    }}
                    className={`relative flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors xl:px-3 ${isSkillsActive
                      ? 'bg-[var(--color-mint)] text-[var(--color-primary)] font-semibold'
                      : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-mint-soft)] hover:text-[var(--color-primary)]'
                      }`}
                  >
                    <span>{item.label}</span>
                    <ChevronDown
                      className={`h-3.5 w-3.5 transition-transform duration-200 ${skillsDropdownOpen ? 'rotate-180' : ''
                        }`}
                    />
                    {isSkillsActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute right-3 bottom-1 left-3 h-[2px] rounded-full bg-[var(--color-primary)]"
                      />
                    )}
                  </button>

                  <AnimatePresence>
                    {skillsDropdownOpen && (
                      <motion.div
                        role="menu"
                        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, scale: 0.98 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 6, scale: 0.98 }}
                        transition={{ duration: 0.18 }}
                        className="absolute top-full left-0 mt-2 w-72 rounded-2xl border border-[var(--color-border)] bg-[var(--color-glass-strong)] p-2 shadow-[var(--shadow-lg)] backdrop-blur-xl"
                      >
                        {item.children.map((child) => {
                          const Icon = child.icon === 'award' ? Award : Code2;
                          return (
                            <NavLink
                              key={child.to}
                              to={child.to}
                              role="menuitem"
                              className={({ isActive }) =>
                                `flex items-start gap-3 rounded-xl px-3 py-2.5 transition-colors ${isActive
                                  ? 'bg-[var(--color-mint)] text-[var(--color-primary)]'
                                  : 'text-[var(--color-text)] hover:bg-[var(--color-mint-soft)]'
                                }`
                              }
                            >
                              <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[var(--color-mint)] text-[var(--color-primary)]">
                                <Icon className="h-4 w-4" />
                              </span>
                              <div>
                                <div className="text-sm font-semibold">{child.label}</div>
                                <div className="text-xs leading-snug text-[var(--color-text-muted)]">
                                  {child.description}
                                </div>
                              </div>
                            </NavLink>
                          );
                        })}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            }

            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-1.5 text-sm font-medium transition-colors xl:px-3 ${isActive
                    ? 'bg-[var(--color-mint)] text-[var(--color-primary)] font-semibold'
                    : 'text-[var(--color-text-secondary)] hover:bg-[var(--color-mint-soft)] hover:text-[var(--color-primary)]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.isSparkle && (
                      <Sparkles className="h-3.5 w-3.5 text-[var(--color-primary)]" />
                    )}
                    <span>{item.label}</span>
                    {isActive && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute right-3 bottom-1 left-3 h-[2px] rounded-full bg-[var(--color-primary)]"
                      />
                    )}
                  </>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCommandPaletteOpen(true)}
            aria-label="Open quick command menu (Ctrl+K)"
            title="Quick Command Menu (Ctrl+K)"
            className="hidden items-center gap-1 rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-primary)] hover:text-[var(--color-primary)] xl:inline-flex"
          >
            <Command className="h-3.5 w-3.5" />
            <span>K</span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            title={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-secondary)] shadow-[var(--shadow-xs)] transition-all hover:border-[var(--color-primary)] hover:text-[var(--color-primary)]"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={triggerResumeDownload}
            className="hidden items-center gap-1.5 rounded-full bg-[var(--color-button)] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[var(--shadow-emerald)] transition-all hover:bg-[var(--color-button-hover)] active:scale-[0.98] sm:inline-flex sm:text-sm"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Resume</span>
          </button>

          {/* Mobile Hamburger */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text)] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={prefersReduced ? { opacity: 1 } : { opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={prefersReduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
            transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden border-t border-[var(--color-border)] bg-[var(--color-glass-strong)] backdrop-blur-xl lg:hidden"
          >
            <nav aria-label="Mobile navigation" className="mx-auto max-w-7xl space-y-1 px-4 py-4">
              {navigationItems.map((item) => {
                if (item.children) {
                  return (
                    <div key={item.label} className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setMobileSkillsOpen((prev) => !prev)}
                        aria-expanded={mobileSkillsOpen}
                        className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium ${isSkillsActive
                          ? 'bg-[var(--color-mint)] text-[var(--color-primary)] font-semibold'
                          : 'text-[var(--color-text)] hover:bg-[var(--color-mint-soft)]'
                          }`}
                      >
                        <span>{item.label}</span>
                        <ChevronDown
                          className={`h-4 w-4 transition-transform ${mobileSkillsOpen ? 'rotate-180' : ''
                            }`}
                        />
                      </button>
                      {mobileSkillsOpen && (
                        <div className="ml-3 space-y-1 border-l-2 border-[var(--color-mint)] pl-3">
                          {item.children.map((child) => (
                            <NavLink
                              key={child.to}
                              to={child.to}
                              className={({ isActive }) =>
                                `block rounded-lg px-3 py-2 text-sm ${isActive
                                  ? 'bg-[var(--color-mint-soft)] font-semibold text-[var(--color-primary)]'
                                  : 'text-[var(--color-text-secondary)] hover:text-[var(--color-primary)]'
                                }`
                              }
                            >
                              {child.label}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                }

                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.to === '/'}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ${isActive
                        ? 'bg-[var(--color-mint)] font-semibold text-[var(--color-primary)]'
                        : 'text-[var(--color-text)] hover:bg-[var(--color-mint-soft)]'
                      }`
                    }
                  >
                    {item.isSparkle && (
                      <Sparkles className="h-4 w-4 text-[var(--color-primary)]" />
                    )}
                    <span>{item.label}</span>
                  </NavLink>
                );
              })}

              <div className="flex items-center gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    triggerResumeDownload();
                  }}
                  className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-[var(--color-button)] px-4 py-2.5 text-sm font-semibold text-white shadow-[var(--shadow-emerald)]"
                >
                  <Download className="h-4 w-4" />
                  <span>Download Resume</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    setCommandPaletteOpen(true);
                  }}
                  aria-label="Open command menu"
                  className="flex items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3.5 py-2.5 text-sm font-medium text-[var(--color-text-secondary)]"
                >
                  <Command className="h-4 w-4" />
                </button>
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};
