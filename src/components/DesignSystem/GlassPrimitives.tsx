import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

export type GlassVariant = 'default' | 'frosted' | 'white' | 'mint' | 'panel';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  variant?: GlassVariant;
  hoverGlow?: boolean;
  onClick?: () => void;
}

const variantClasses: Record<GlassVariant, string> = {
  default: 'glass-card',
  frosted: 'glass-frosted',
  white: 'glass-white',
  mint: 'glass-mint',
  panel: 'glass-panel',
};

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = '',
  variant = 'default',
  hoverGlow = true,
  onClick,
}) => {
  return (
    <div
      onClick={onClick}
      className={`${variantClasses[variant]} ${
        hoverGlow ? 'group transition-all duration-300' : ''
      } ${className}`}
    >
      {children}
    </div>
  );
};

interface RevealTextProps {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  blur?: boolean;
}

/**
 * Smooth blur-to-sharp entrance animation tailored for headlines and short copy.
 */
export const RevealText: React.FC<RevealTextProps> = ({
  children,
  className = '',
  delay = 0,
  blur = true,
}) => {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <span className={`inline-block ${className}`}>{children}</span>;
  }

  return (
    <motion.span
      initial={{
        opacity: 0,
        y: 12,
        filter: blur ? 'blur(6px)' : 'blur(0px)',
      }}
      whileInView={{
        opacity: 1,
        y: 0,
        filter: 'blur(0px)',
      }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.55, delay, ease: [0.22, 1, 0.36, 1] }}
      className={`inline-block ${className}`}
    >
      {children}
    </motion.span>
  );
};

export const GradientText: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => <span className={`gradient-text-emerald ${className}`}>{children}</span>;

interface SectionHeadingProps {
  badge?: string;
  icon?: React.ReactNode;
  title: React.ReactNode;
  subtitle?: string;
  centered?: boolean;
  className?: string;
}

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  badge,
  icon,
  title,
  subtitle,
  centered = false,
  className = '',
}) => {
  return (
    <div className={`${centered ? 'text-center' : ''} ${className}`}>
      {badge && (
        <span className="glass-badge inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[var(--color-primary)]">
          {icon}
          <span>{badge}</span>
        </span>
      )}
      <h2 className="mt-3 text-3xl font-extrabold text-[var(--color-text)] sm:text-4xl">
        <RevealText>{title}</RevealText>
      </h2>
      {subtitle && (
        <p
          className={`mt-2 text-sm leading-relaxed text-[var(--color-text-secondary)] sm:text-base ${
            centered ? 'mx-auto max-w-xl' : 'max-w-xl'
          }`}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
};
