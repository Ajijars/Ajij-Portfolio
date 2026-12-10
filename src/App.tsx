import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig, motion, useReducedMotion } from 'framer-motion';
import { ThemeProvider } from './context/ThemeContext';
import { UIProvider, useUI } from './context/UIContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Navbar } from './components/Navbar/Navbar';
import { Footer } from './components/Footer/Footer';
import { ScrollProgress } from './components/Effects/ScrollProgress';
import { CustomCursor } from './components/Effects/CustomCursor';
import { Preloader } from './components/Effects/Preloader';
import { ActionModals } from './components/Modals/ActionModals';
import { RouteMeta } from './components/SEO/RouteMeta';
import { GoogleAnalytics } from './components/Analytics/GoogleAnalytics';

const CommandPalette = lazy(() =>
  import('./components/CommandPalette/CommandPalette').then((m) => ({
    default: m.CommandPalette,
  })),
);

const HomePage = lazy(() =>
  import('./pages/Home/HomePage').then((m) => ({ default: m.HomePage })),
);
const AboutPage = lazy(() =>
  import('./pages/About/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const ProjectsPage = lazy(() =>
  import('./pages/Projects/ProjectsPage').then((m) => ({ default: m.ProjectsPage })),
);
const ProjectCaseStudyPage = lazy(() =>
  import('./pages/Projects/ProjectCaseStudyPage').then((m) => ({
    default: m.ProjectCaseStudyPage,
  })),
);
const SkillsPage = lazy(() =>
  import('./pages/Skills/SkillsPage').then((m) => ({ default: m.SkillsPage })),
);
const AchievementsPage = lazy(() =>
  import('./pages/Achievements/AchievementsPage').then((m) => ({ default: m.AchievementsPage })),
);
const EducationPage = lazy(() =>
  import('./pages/Education/EducationPage').then((m) => ({ default: m.EducationPage })),
);
const ExperiencePage = lazy(() =>
  import('./pages/Experience/ExperiencePage').then((m) => ({ default: m.ExperiencePage })),
);
const JourneyPage = lazy(() =>
  import('./pages/Journey/JourneyPage').then((m) => ({ default: m.JourneyPage })),
);
const AskAIPage = lazy(() =>
  import('./pages/AskAI/AskAIPage').then((m) => ({ default: m.AskAIPage })),
);
const ContactPage = lazy(() =>
  import('./pages/Contact/ContactPage').then((m) => ({ default: m.ContactPage })),
);
const NotFoundPage = lazy(() =>
  import('./pages/NotFound/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);
const AdminPage = lazy(() =>
  import('./pages/Admin/AdminPage').then((m) => ({ default: m.AdminPage })),
);

const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
};

const PageLoaderFallback: React.FC = () => (
  <div className="flex min-h-[60vh] items-center justify-center">
    <div className="h-8 w-8 animate-spin rounded-full border-2 border-[var(--color-mint)] border-t-[var(--color-primary)]" />
  </div>
);

const AnimatedRoutes: React.FC = () => {
  const location = useLocation();
  const prefersReduced = useReducedMotion();

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={location.pathname}
        initial={prefersReduced ? { opacity: 1 } : { opacity: 0, y: 8, filter: 'blur(4px)' }}
        animate={prefersReduced ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
        exit={prefersReduced ? { opacity: 1 } : { opacity: 0, y: -4, filter: 'blur(2px)' }}
        transition={{ duration: prefersReduced ? 0 : 0.22, ease: [0.22, 1, 0.36, 1] }}
      >
        <Suspense fallback={<PageLoaderFallback />}>
          <Routes location={location}>
            <Route path="/" element={<HomePage />} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/projects" element={<ProjectsPage />} />
            <Route path="/projects/:slug" element={<ProjectCaseStudyPage />} />
            <Route path="/skills" element={<SkillsPage />} />
            <Route path="/skills/achievements" element={<AchievementsPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/education" element={<EducationPage />} />
            <Route path="/experience" element={<ExperiencePage />} />
            <Route path="/journey" element={<JourneyPage />} />
            <Route path="/ask-ai" element={<AskAIPage />} />
            <Route path="/contact" element={<ContactPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Suspense>
      </motion.div>
    </AnimatePresence>
  );
};

const LazyCommandPalette: React.FC = () => {
  const { isCommandPaletteOpen } = useUI();
  if (!isCommandPaletteOpen) return null;
  return (
    <Suspense fallback={null}>
      <CommandPalette />
    </Suspense>
  );
};

export function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <ThemeProvider>
          <UIProvider>
            <BrowserRouter>
              <RouteMeta />
              <GoogleAnalytics />
              <ScrollToTop />
              <Preloader />
              <ScrollProgress />
              <CustomCursor />
              <a
                href="#main-content"
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-full focus:bg-[var(--color-button)] focus:px-4 focus:py-2 focus:text-xs focus:font-semibold focus:text-white focus:shadow-lg"
              >
                Skip to main content
              </a>
              <div className="flex min-h-screen flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
                <Navbar />
                <main id="main-content" className="flex-1">
                  <AnimatedRoutes />
                </main>
                <Footer />
              </div>
              <ActionModals />
              <LazyCommandPalette />
            </BrowserRouter>
          </UIProvider>
        </ThemeProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}

export default App;
