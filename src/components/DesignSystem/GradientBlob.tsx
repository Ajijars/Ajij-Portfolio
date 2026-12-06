import React from 'react';

export type BlobPreset =
  | 'hero'
  | 'about'
  | 'projects'
  | 'skills'
  | 'achievements'
  | 'education'
  | 'experience'
  | 'journey'
  | 'ai'
  | 'contact'
  | 'notfound';

interface GradientBlobProps {
  className?: string;
  variant?: 'emerald' | 'mint' | 'aurora';
  animate?: boolean;
}

/**
 * Reusable organic SVG gradient blob shape using GPU transform animations.
 */
export const GradientBlob: React.FC<GradientBlobProps> = ({
  className = '',
  variant = 'emerald',
  animate = true,
}) => {
  const gradId = React.useId();

  const stopColors =
    variant === 'mint'
      ? { start: '#D1FAE5', mid: '#6EE7B7', end: '#10B981' }
      : variant === 'aurora'
        ? { start: '#A7F3D0', mid: '#34D399', end: '#087443' }
        : { start: '#34D399', mid: '#10B981', end: '#064E3B' };

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 420 420"
      fill="none"
      className={`pointer-events-none select-none ${animate ? 'animate-blob-drift' : ''} ${className}`}
    >
      <defs>
        <radialGradient id={gradId} cx="38%" cy="35%" r="68%">
          <stop offset="0%" stopColor={stopColors.start} stopOpacity="0.62" />
          <stop offset="55%" stopColor={stopColors.mid} stopOpacity="0.28" />
          <stop offset="100%" stopColor={stopColors.end} stopOpacity="0" />
        </radialGradient>
      </defs>
      <path
        d="M214,32 C298,26 372,82 388,162 C404,242 356,338 278,372 C200,406 98,376 54,306 C10,236 22,128 84,74 C126,36 164,36 214,32 Z"
        fill={`url(#${gradId})`}
      />
    </svg>
  );
};

interface PageAmbientBackdropProps {
  preset?: BlobPreset;
}

/**
 * Provides distinct organic ambient depth and SVG gradient blob compositions per page
 * without cluttering content or obstructing interactions.
 */
export const PageAmbientBackdrop: React.FC<PageAmbientBackdropProps> = ({ preset = 'hero' }) => {
  if (preset === 'hero') {
    return (
      <div aria-hidden="true" className="aurora-field pointer-events-none absolute inset-0 overflow-hidden">
        <GradientBlob
          variant="mint"
          className="absolute -top-36 -left-32 h-[420px] w-[420px] opacity-65 sm:h-[520px] sm:w-[520px] dark:opacity-25"
        />
        <GradientBlob
          variant="aurora"
          className="absolute top-12 -right-36 hidden h-[440px] w-[440px] opacity-55 sm:block dark:opacity-25"
        />
      </div>
    );
  }

  if (preset === 'projects' || preset === 'skills' || preset === 'achievements') {
    return (
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <GradientBlob
          variant="aurora"
          className="absolute -top-28 -right-24 h-[360px] w-[360px] opacity-55 sm:h-[460px] sm:w-[460px] dark:opacity-22"
        />
        <GradientBlob
          variant="mint"
          animate={false}
          className="absolute -bottom-16 -left-24 hidden h-[340px] w-[340px] opacity-50 sm:block dark:opacity-18"
        />
      </div>
    );
  }

  if (preset === 'ai' || preset === 'contact') {
    return (
      <div aria-hidden="true" className="aurora-field pointer-events-none absolute inset-0 overflow-hidden">
        <GradientBlob
          variant="aurora"
          className="absolute -top-24 left-1/3 h-[340px] w-[340px] -translate-x-1/2 opacity-50 sm:h-[420px] sm:w-[420px] dark:opacity-22"
        />
        <GradientBlob
          variant="mint"
          className="absolute right-0 bottom-0 hidden h-[320px] w-[320px] opacity-45 sm:block dark:opacity-18"
        />
      </div>
    );
  }

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <GradientBlob
        variant="mint"
        className="absolute -top-28 -left-24 h-[320px] w-[320px] opacity-60 sm:h-[400px] sm:w-[400px] dark:opacity-22"
      />
      <GradientBlob
        variant="emerald"
        animate={false}
        className="absolute top-16 -right-28 hidden h-[300px] w-[300px] opacity-35 sm:block dark:opacity-18"
      />
    </div>
  );
};
