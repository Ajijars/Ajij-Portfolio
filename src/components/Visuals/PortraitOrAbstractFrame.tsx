import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, Code2, Cpu, Layers, Sparkles, Terminal } from 'lucide-react';
import { profile } from '../../data/profile';

interface PortraitOrAbstractFrameProps {
  variant?: 'home' | 'about';
}

export const PortraitOrAbstractFrame: React.FC<PortraitOrAbstractFrameProps> = ({
  variant = 'home',
}) => {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [avatarFailed, setAvatarFailed] = useState(false);

  useEffect(() => {
    setAvatarFailed(false);
  }, [profile.avatarUrl]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -py * 8, rotateY: px * 10 });
  };

  const handleMouseLeave = () => setTilt({ rotateX: 0, rotateY: 0 });

  const isAbout = variant === 'about';

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative mx-auto flex w-full items-center justify-center py-6 select-none sm:py-8 ${
        isAbout
          ? 'max-w-[440px]'
          : 'max-w-[350px] sm:max-w-[510px] lg:max-w-[570px]'
      }`}
      style={{ perspective: '1000px' }}
    >
      {/* Subtle Top-Right Dot Matrix */}
      <div
        aria-hidden="true"
        className="dot-grid-pattern pointer-events-none absolute -top-2 right-0 h-28 w-28 opacity-60"
      />

      {/* Ambient Breathing Halo Ring */}
      {!isAbout && (
        <motion.div
          aria-hidden="true"
          animate={
            prefersReduced
              ? undefined
              : {
                  scale: [0.95, 1.05, 0.95],
                  opacity: [0.35, 0.72, 0.35],
                }
          }
          transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none absolute h-[290px] w-[290px] rounded-full border border-[#34D399]/35 bg-[#10B981]/5 blur-[2px] sm:h-[420px] sm:w-[420px] lg:h-[470px] lg:w-[470px]"
        />
      )}

      {/* Secondary Organic Mint Blob */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className="pointer-events-none absolute h-[92%] w-[92%] opacity-75"
        animate={
          prefersReduced
            ? undefined
            : {
                rotate: [0, 6, -4, 0],
                scale: [1, 1.03, 0.99, 1],
              }
        }
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <radialGradient id={`mint-blob-${variant}`} cx="35%" cy="35%" r="70%">
            <stop offset="0%" stopColor="#D1FAE5" stopOpacity="0.9" />
            <stop offset="65%" stopColor="#A7F3D0" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.1" />
          </radialGradient>
        </defs>
        <path
          d="M214,34 C294,28 368,78 386,158 C404,238 358,334 282,368 C206,402 104,376 58,308 C12,240 24,132 82,78 C124,38 164,38 214,34 Z"
          fill={`url(#mint-blob-${variant})`}
        />
      </motion.svg>

      {/* Primary Emerald Gradient Blob */}
      <motion.svg
        aria-hidden="true"
        viewBox="0 0 420 420"
        className={`pointer-events-none relative ${
          isAbout
            ? 'h-[310px] w-[310px] sm:h-[340px] sm:w-[340px]'
            : 'h-[305px] w-[305px] sm:h-[400px] sm:w-[400px] lg:h-[435px] lg:w-[435px]'
        } drop-shadow-[0_28px_55px_rgba(8,116,67,0.24)]`}
        animate={
          prefersReduced
            ? undefined
            : {
                rotate: [0, -4, 3, 0],
                scale: [1, 1.02, 0.99, 1],
              }
        }
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
      >
        <defs>
          <linearGradient id={`emerald-core-${variant}`} x1="12%" y1="8%" x2="88%" y2="92%">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="52%" stopColor="#087443" />
            <stop offset="100%" stopColor="#064E3B" />
          </linearGradient>
        </defs>
        <path
          d="M206,26 C288,20 364,86 382,168 C400,250 354,342 274,374 C194,406 94,372 48,298 C2,224 22,126 84,72 C126,36 162,30 206,26 Z"
          fill={`url(#emerald-core-${variant})`}
        />
      </motion.svg>

      {/* Luminous Orbital Arc */}
      <svg
        aria-hidden="true"
        viewBox="0 0 460 220"
        className={`pointer-events-none absolute top-1/2 left-1/2 w-[108%] -translate-x-1/2 -translate-y-1/2 ${
          profile.avatarUrl ? 'z-20' : 'z-[5]'
        }`}
      >
        <defs>
          <linearGradient id={`orbit-arc-${variant}`} x1="0%" y1="50%" x2="100%" y2="50%">
            <stop offset="0%" stopColor="#6EE7B7" stopOpacity="0" />
            <stop offset="30%" stopColor="#A7F3D0" stopOpacity="0.92" />
            <stop offset="70%" stopColor="#34D399" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M28,128 C96,184 344,186 432,94"
          fill="none"
          stroke={`url(#orbit-arc-${variant})`}
          strokeWidth="2.4"
          strokeLinecap="round"
        />
      </svg>

      {/* Center Content: Real Portrait when configured, Abstract Developer Composition otherwise */}
      <motion.div
        animate={
          prefersReduced
            ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
            : {
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                y: isAbout ? [0, -4, 0] : [0, -8, 0],
              }
        }
        transition={{
          rotateX: { type: 'spring', stiffness: 180, damping: 18 },
          rotateY: { type: 'spring', stiffness: 180, damping: 18 },
          y: { duration: 5.5, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="absolute inset-0 z-10 flex items-center justify-center p-4 sm:p-6"
      >
        {profile.avatarUrl && !avatarFailed ? (
          <div
            className={`relative overflow-hidden rounded-[2rem] border-4 border-white/85 bg-[var(--color-mint)] shadow-[var(--shadow-lg)] ${
              isAbout ? 'h-60 w-60 sm:h-72 sm:w-72' : 'h-64 w-64 sm:h-80 sm:w-80 lg:h-[22rem] lg:w-[22rem]'
            }`}
          >
            <img
              src={profile.avatarUrl}
              alt={`${profile.name} portrait`}
              onError={() => setAvatarFailed(true)}
              style={{
                objectPosition: `${profile.avatarPosition?.x ?? 50}% ${profile.avatarPosition?.y ?? 20}%`,
                transform:
                  profile.avatarPosition?.zoom && profile.avatarPosition.zoom !== 1
                    ? `scale(${profile.avatarPosition.zoom})`
                    : undefined,
                transformOrigin: `${profile.avatarPosition?.x ?? 50}% ${profile.avatarPosition?.y ?? 20}%`,
              }}
              className="h-full w-full object-cover"
            />
          </div>
        ) : (
          /* Abstract Developer & Data Engineering Composition (No fake human avatar) */
          <div
            className={`relative z-20 rounded-2xl border border-emerald-900/10 bg-white/95 text-left shadow-[0_26px_58px_rgba(6,78,59,0.26)] backdrop-blur-xl dark:border-white/20 dark:bg-[#0D1A14]/95 ${
              isAbout
                ? 'w-[230px] p-4 sm:w-[272px] sm:p-5'
                : 'w-[244px] p-4 sm:w-[318px] sm:p-6 lg:w-[344px]'
            }`}
          >
            {/* Terminal Window Header */}
            <div className="flex items-center justify-between border-b border-emerald-900/10 pb-2.5 dark:border-emerald-400/15">
              <div className="flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-600/50" />
                <span className="h-2.5 w-2.5 rounded-full bg-slate-300 dark:bg-slate-600" />
              </div>
              <span className="inline-flex items-center gap-1 font-mono text-[10px] font-medium text-emerald-700 sm:text-[11px] dark:text-emerald-300">
                <Terminal className="h-3 w-3" />
                ajij.workspace.ts
              </span>
            </div>

            {/* Monospace Code Snippet */}
            <div
              className={`mt-3 space-y-1 font-mono leading-relaxed text-slate-700 dark:text-slate-200 ${
                isAbout ? 'text-[11px]' : 'text-[11px] sm:text-xs'
              }`}
            >
              <div>
                <span className="font-semibold text-[#087443] dark:text-emerald-400">const</span>{' '}
                engineer = &#123;
              </div>
              <div className="pl-3">
                role:{' '}
                <span className="text-emerald-700 dark:text-emerald-300">'B.Tech CS'</span>,
              </div>
              <div className="pl-3">
                focus: [
                <span className="text-emerald-700 dark:text-emerald-300">'Data'</span>,{' '}
                <span className="text-emerald-700 dark:text-emerald-300">'AI/ML'</span>],
              </div>
              <div className="pl-3">
                mindset:{' '}
                <span className="text-emerald-700 dark:text-emerald-300">'Builder'</span>
              </div>
              <div>&#125;;</div>
            </div>

            {/* Live Mini Analytics Telemetry SVG */}
            <div className="mt-3.5 rounded-xl border border-emerald-500/15 bg-emerald-50/80 p-3 dark:bg-emerald-950/50">
              <div className="mb-1.5 flex items-center justify-between text-[10px] font-semibold text-emerald-900 sm:text-[11px] dark:text-emerald-200">
                <span className="inline-flex items-center gap-1">
                  <Sparkles className="h-3 w-3 text-[#087443] dark:text-emerald-400" />
                  Signal &amp; Insights
                </span>
                <span className="inline-flex items-center gap-1.5 font-mono text-[#087443] dark:text-emerald-400">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
                  </span>
                  active
                </span>
              </div>
              <svg
                viewBox="0 0 180 42"
                className={`${isAbout ? 'h-9' : 'h-10 sm:h-12'} w-full`}
                aria-hidden="true"
              >
                {/* Animated Bar pillars */}
                {[18, 28, 22, 34, 26, 38, 30, 35].map((h, i) => (
                  <motion.rect
                    key={i}
                    x={8 + i * 21}
                    y={40 - h}
                    width="11"
                    height={h}
                    rx="3"
                    fill={i % 2 === 0 ? '#087443' : '#34D399'}
                    fillOpacity={0.28 + i * 0.08}
                    style={{ transformOrigin: `${13 + i * 21}px 40px` }}
                    animate={
                      prefersReduced
                        ? undefined
                        : {
                            scaleY: [1, 0.72, 1.04, 1],
                          }
                    }
                    transition={{
                      duration: 2.8,
                      repeat: Infinity,
                      ease: 'easeInOut',
                      delay: i * 0.16,
                    }}
                  />
                ))}
                {/* Trend line */}
                <path
                  d="M13 24 L34 14 L55 20 L76 9 L97 16 L118 6 L139 12 L160 7"
                  fill="none"
                  stroke="#087443"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <circle cx="160" cy="7" r="3" fill="#10B981" />
              </svg>
            </div>
          </div>
        )}
      </motion.div>

      {/* Floating Glass Badges (Matching Reference Mockups) */}
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, -7, 0] }}
        transition={{ duration: 4.4, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute z-30 flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#087443] to-[#064E3B] font-mono text-sm font-bold text-white shadow-[var(--shadow-emerald)] sm:h-12 sm:w-12 sm:text-base ${
          isAbout ? 'top-6 left-2 sm:top-12 sm:left-6' : 'top-4 left-2 sm:top-8 sm:left-6'
        }`}
      >
        &lt;/&gt;
      </motion.div>

      {isAbout ? (
        /* Three radiating accent lines like About mockup */
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className="pointer-events-none absolute top-6 right-4 z-30 h-9 w-9 text-[#087443] sm:top-10 sm:right-8 dark:text-emerald-400"
        >
          <path d="M8 22 L16 8" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16 26 L30 14" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M20 32 L34 26" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      ) : (
        <>
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
            className="glass-surface absolute top-3 right-1 z-30 flex items-center gap-2 rounded-2xl px-3 py-1.5 shadow-[var(--shadow-md)] sm:top-10 sm:right-0 sm:px-3.5 sm:py-2"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-mint)] text-[var(--color-primary)] sm:h-7 sm:w-7">
              <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <div className="text-left leading-tight">
              <div className="text-[10px] font-bold text-[var(--color-text)] sm:text-[11px]">
                {profile.heroShowcaseBadge.top}
              </div>
              <div className="text-[10px] font-semibold text-[var(--color-text-secondary)] sm:text-[11px]">
                {profile.heroShowcaseBadge.bottom}
              </div>
            </div>
          </motion.div>

          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 4.8, repeat: Infinity, ease: 'easeInOut', delay: 0.9 }}
            className="glass-surface absolute bottom-12 left-1 z-30 flex items-center gap-2 rounded-2xl px-3 py-1.5 shadow-[var(--shadow-md)] sm:bottom-16 sm:-left-2 sm:px-3.5 sm:py-2"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-mint)] text-[var(--color-primary)] sm:h-7 sm:w-7">
              <Cpu className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="text-[11px] font-bold text-[var(--color-text)] sm:text-xs">AI / ML</span>
          </motion.div>

          <motion.div
            animate={prefersReduced ? undefined : { y: [0, 7, 0] }}
            transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            className="glass-surface absolute right-1 bottom-4 z-30 flex items-center gap-2 rounded-2xl px-3 py-1.5 shadow-[var(--shadow-md)] sm:right-2 sm:bottom-8 sm:px-3.5 sm:py-2"
          >
            <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-[var(--color-mint)] text-[var(--color-primary)] sm:h-7 sm:w-7">
              <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="text-[11px] font-bold text-[var(--color-text)] sm:text-xs">Full-Stack</span>
          </motion.div>

          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-2 left-8 hidden text-[var(--color-primary)] opacity-35 sm:block"
          >
            <Code2 className="h-5 w-5" />
          </div>
        </>
      )}
    </div>
  );
};
