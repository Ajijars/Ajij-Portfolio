import React, { useEffect, useRef, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface RevealProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  yOffset?: number;
}

export const Reveal: React.FC<RevealProps> = ({
  children,
  className = '',
  delay = 0,
  yOffset = 20,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: yOffset }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.52, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

interface SwooshUnderlineProps {
  className?: string;
}

export const SwooshUnderline: React.FC<SwooshUnderlineProps> = ({ className = '' }) => {
  const prefersReduced = useReducedMotion();

  return (
    <svg
      viewBox="0 0 220 18"
      fill="none"
      aria-hidden="true"
      className={`pointer-events-none block w-full ${className}`}
      preserveAspectRatio="none"
    >
      <motion.path
        d="M4 13.5C58 5.2 138 3.2 216 9.5"
        stroke="url(#swoosh-grad)"
        strokeWidth="4.2"
        strokeLinecap="round"
        initial={{ pathLength: prefersReduced ? 1 : 0, opacity: prefersReduced ? 1 : 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.9, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
      />
      <motion.path
        d="M34 15.5C94 11.2 154 11.4 196 13.8"
        stroke="#34D399"
        strokeWidth="2"
        strokeLinecap="round"
        strokeOpacity="0.6"
        initial={{ pathLength: prefersReduced ? 1 : 0, opacity: prefersReduced ? 1 : 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.55, ease: [0.22, 1, 0.36, 1] }}
      />
      <defs>
        <linearGradient id="swoosh-grad" x1="4" y1="10" x2="216" y2="10" gradientUnits="userSpaceOnUse">
          <stop stopColor="#10B981" />
          <stop offset="0.5" stopColor="#087443" />
          <stop offset="1" stopColor="#34D399" />
        </linearGradient>
      </defs>
    </svg>
  );
};

interface TypewriterRolesProps {
  roles: string[];
  className?: string;
}

export const TypewriterRoles: React.FC<TypewriterRolesProps> = ({ roles, className = '' }) => {
  const prefersReduced = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayed, setDisplayed] = useState(roles[0] || '');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (prefersReduced || roles.length === 0) {
      setDisplayed(roles[0] || '');
      return;
    }

    const currentRole = roles[roleIndex];
    let timeoutId: number;

    if (!isDeleting && displayed === currentRole) {
      timeoutId = window.setTimeout(() => setIsDeleting(true), 2400);
    } else if (isDeleting && displayed === '') {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % roles.length);
    } else {
      const nextText = isDeleting
        ? currentRole.slice(0, displayed.length - 1)
        : currentRole.slice(0, displayed.length + 1);
      timeoutId = window.setTimeout(() => setDisplayed(nextText), isDeleting ? 34 : 58);
    }

    return () => window.clearTimeout(timeoutId);
  }, [displayed, isDeleting, roleIndex, roles, prefersReduced]);

  return (
    <span className={`inline-flex min-h-[1.6em] items-center gap-1.5 font-semibold ${className}`}>
      <span className="whitespace-nowrap text-[var(--color-primary)]">{displayed}</span>
      {!prefersReduced && (
        <span
          aria-hidden="true"
          className="inline-block h-[1.15em] w-[2.5px] animate-pulse rounded-full bg-[var(--color-primary)]"
        />
      )}
    </span>
  );
};

interface MagneticWrapperProps {
  children: React.ReactNode;
  className?: string;
  strength?: number;
}

export const MagneticWrapper: React.FC<MagneticWrapperProps> = ({
  children,
  className = '',
  strength = 0.2,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const prefersReduced = useReducedMotion();
  const [offset, setOffset] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const x = (e.clientX - (rect.left + rect.width / 2)) * strength;
    const y = (e.clientY - (rect.top + rect.height / 2)) * strength;
    setOffset({ x, y });
  };

  const handleMouseLeave = () => setOffset({ x: 0, y: 0 });

  return (
    <motion.div
      ref={ref}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      animate={{ x: offset.x, y: offset.y }}
      transition={{ type: 'spring', stiffness: 260, damping: 18, mass: 0.4 }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.div>
  );
};

export type WaveVariant = 'organic' | 'layered' | 'floating' | 'liquid';

export const WaveDivider: React.FC<{
  flip?: boolean;
  variant?: WaveVariant;
  className?: string;
}> = ({ flip = false, variant = 'organic', className = '' }) => {
  const gradId = React.useId();

  const paths =
    variant === 'liquid'
      ? {
          back: 'M0 36C240 84 480 6 760 44C1040 82 1260 18 1440 42V96H0V36Z',
          front: 'M0 58C310 18 590 88 920 50C1180 20 1320 64 1440 58V96H0V58Z',
        }
      : variant === 'floating'
        ? {
            back: 'M0 52C260 14 540 86 840 38C1080 2 1280 62 1440 44V96H0V52Z',
            front: 'M0 68C340 38 620 82 960 54C1200 34 1340 72 1440 62V96H0V68Z',
          }
        : variant === 'layered'
          ? {
              back: 'M0 40C300 76 580 12 880 48C1140 78 1300 28 1440 46V96H0V40Z',
              front: 'M0 62C220 34 500 84 780 56C1060 28 1260 66 1440 64V96H0V62Z',
            }
          : {
              back: 'M0 44C220 82 420 12 720 44C1020 76 1220 22 1440 48V96H0V44Z',
              front: 'M0 64C280 28 520 88 860 54C1140 26 1300 58 1440 68V96H0V64Z',
            };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none w-full overflow-hidden leading-none ${
        flip ? 'rotate-180' : ''
      } ${className}`}
    >
      <svg
        viewBox="0 0 1440 96"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-12 w-[104%] -ml-[2%] sm:h-16 md:h-20"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="1440" y2="0" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="var(--color-mint)" stopOpacity="0.25" />
            <stop offset="50%" stopColor="var(--color-mint)" stopOpacity="0.6" />
            <stop offset="100%" stopColor="var(--color-mint)" stopOpacity="0.25" />
          </linearGradient>
        </defs>
        <path d={paths.back} fill={`url(#${gradId})`} className="animate-wave-float" />
        <path d={paths.front} fill="var(--color-section-bg)" />
      </svg>
    </div>
  );
};
