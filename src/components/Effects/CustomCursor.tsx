import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion, useSpring } from 'framer-motion';

export const CustomCursor: React.FC = () => {
  const prefersReduced = useReducedMotion();
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);
  const [isInteractive, setIsInteractive] = useState(false);

  const cursorX = useSpring(-100, { stiffness: 450, damping: 32 });
  const cursorY = useSpring(-100, { stiffness: 450, damping: 32 });
  const glowX = useSpring(-300, { stiffness: 120, damping: 28 });
  const glowY = useSpring(-300, { stiffness: 120, damping: 28 });

  useEffect(() => {
    if (prefersReduced || typeof window === 'undefined') return;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (!finePointer) return;
    setEnabled(true);

    const onMove = (e: MouseEvent) => {
      cursorX.set(e.clientX);
      cursorY.set(e.clientY);
      glowX.set(e.clientX);
      glowY.set(e.clientY);
      setVisible((prev) => (prev ? prev : true));

      const target = e.target as HTMLElement | null;
      if (target) {
        const clickable = target.closest('a, button, [role="button"], input, select, textarea');
        setIsInteractive(Boolean(clickable));
      }
    };

    const onLeave = () => setVisible(false);

    window.addEventListener('mousemove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    return () => {
      window.removeEventListener('mousemove', onMove);
      document.removeEventListener('mouseleave', onLeave);
    };
  }, [cursorX, cursorY, glowX, glowY, prefersReduced]);

  if (!enabled || !visible) return null;

  return (
    <>
      {/* Subtle Desktop Ambient Spotlight Aura */}
      <motion.div
        aria-hidden="true"
        style={{ x: glowX, y: glowY }}
        className="pointer-events-none fixed top-0 left-0 z-10 -mt-36 -ml-36 hidden h-72 w-72 rounded-full bg-[#10B981]/[0.07] blur-[70px] lg:block dark:bg-[#10B981]/[0.09]"
      />
      {/* Crisp Precision Ring */}
      <motion.div
        aria-hidden="true"
        style={{
          x: cursorX,
          y: cursorY,
        }}
        animate={{
          scale: isInteractive ? 1.55 : 1,
          opacity: isInteractive ? 0.65 : 0.42,
        }}
        transition={{ duration: 0.16 }}
        className="pointer-events-none fixed top-0 left-0 z-[60] -mt-4 -ml-4 hidden h-8 w-8 rounded-full border border-[#087443] bg-[#10B981]/10 backdrop-blur-[1px] lg:block dark:border-emerald-400"
      />
    </>
  );
};
