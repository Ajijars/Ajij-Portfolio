import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

export const Preloader: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [show, setShow] = useState(() => {
    if (typeof window === 'undefined') return false;
    if (window.location.pathname !== '/') return false;
    return !window.sessionStorage.getItem('ajij-preloader-seen');
  });

  useEffect(() => {
    if (prefersReduced) {
      setShow(false);
      return;
    }
    if (!show) return;
    const timer = window.setTimeout(() => {
      setShow(false);
      window.sessionStorage.setItem('ajij-preloader-seen', '1');
    }, 180);
    return () => window.clearTimeout(timer);
  }, [prefersReduced, show]);

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          aria-hidden="true"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, transition: { duration: 0.22, ease: 'easeOut' } }}
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[var(--color-bg)]"
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 1.05, opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="flex flex-col items-center gap-3"
          >
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-[#087443] to-[#064E3B] text-xl font-bold text-white shadow-[var(--shadow-emerald)]">
              <span className="font-mono">&lt;/&gt;</span>
            </div>
            <p className="font-mono text-xs tracking-[0.2em] text-[var(--color-primary)] uppercase">
              Ajij Shaikh
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
