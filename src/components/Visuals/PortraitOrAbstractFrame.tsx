import React, { useEffect, useState } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { BarChart3, Cpu, Layers, Sparkles, Terminal } from 'lucide-react';
import { profile } from '../../data/profile';
import { OrganicBlobPortrait } from './OrganicBlobPortrait';

interface PortraitOrAbstractFrameProps {
  variant?: 'home' | 'about';
}

export const PortraitOrAbstractFrame: React.FC<PortraitOrAbstractFrameProps> = ({
  variant = 'home',
}) => {
  const prefersReduced = useReducedMotion();
  const [tilt, setTilt] = useState({ rotateX: 0, rotateY: 0 });
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [cutoutFailed, setCutoutFailed] = useState(false);

  const rawId = React.useId().replace(/:/g, '');
  const aboutMintGradId = `about-mint-grad-${rawId}`;

  useEffect(() => {
    setAvatarFailed(false);
    setCutoutFailed(false);
  }, [profile.avatarUrl]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (prefersReduced) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rotateX: -py * 4.5, rotateY: px * 6 });
  };

  const handleMouseLeave = () => setTilt({ rotateX: 0, rotateY: 0 });

  const isAbout = variant === 'about';
  const hasPhoto = Boolean(profile.avatarUrl && !avatarFailed);
  const isDefaultAjijPhoto = Boolean(
    profile.avatarUrl && profile.avatarUrl.includes('/assets/ajij-portrait.jpg'),
  );
  const useCutout = isDefaultAjijPhoto && !cutoutFailed;
  const resolvedImage = useCutout
    ? '/assets/ajij-portrait-cutout.png?v=5'
    : profile.avatarUrl || undefined;
  const resolvedWebpImage = useCutout ? '/assets/ajij-portrait-cutout.webp?v=5' : undefined;

  return (
    <div
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`relative mx-auto flex w-full items-center justify-center py-4 select-none sm:py-6 ${
        isAbout
          ? 'max-w-[360px] sm:max-w-[400px]'
          : 'max-w-[355px] sm:max-w-[465px] lg:max-w-[540px] xl:max-w-[565px] lg:translate-x-4 xl:translate-x-5'
      }`}
      style={{ perspective: '1000px' }}
    >
      {/* Fallback Ambient Shape when Abstract Developer Canvas is active */}
      {!hasPhoto && (
        <motion.svg
          aria-hidden="true"
          viewBox="0 0 420 420"
          className={`pointer-events-none absolute opacity-75 ${
            isAbout
              ? 'h-[280px] w-[280px] sm:h-[345px] sm:w-[345px]'
              : 'h-[290px] w-[290px] sm:h-[375px] sm:w-[375px] lg:h-[425px] lg:w-[425px]'
          }`}
          animate={
            prefersReduced
              ? undefined
              : {
                  rotate: [-3, 2, -3],
                  scale: [1, 1.02, 1],
                }
          }
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
        >
          <defs>
            <linearGradient id={aboutMintGradId} x1="8%" y1="10%" x2="92%" y2="90%">
              <stop offset="0%" stopColor="#C8F0DF" stopOpacity="0.68" />
              <stop offset="55%" stopColor="#8BCDB0" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#07834F" stopOpacity="0.52" />
            </linearGradient>
          </defs>
          <path
            d="M 245,24 C 325,30 385,78 395,162 C 402,226 376,274 365,318 C 350,378 278,398 195,388 C 110,378 46,348 26,282 C 8,220 26,154 78,94 C 130,36 172,18 245,24 Z"
            fill={`url(#${aboutMintGradId})`}
          />
        </motion.svg>
      )}

      {/* Layered Organic Blob Portrait Composition or Abstract Canvas Fallback */}
      <motion.div
        animate={
          prefersReduced
            ? { rotateX: tilt.rotateX, rotateY: tilt.rotateY }
            : {
                rotateX: tilt.rotateX,
                rotateY: tilt.rotateY,
                y: hasPhoto ? [0, -5, 0] : isAbout ? [0, -4, 0] : [0, -6, 0],
              }
        }
        transition={{
          rotateX: { type: 'spring', stiffness: 180, damping: 20 },
          rotateY: { type: 'spring', stiffness: 180, damping: 20 },
          y: { duration: 5.8, repeat: Infinity, ease: 'easeInOut' },
        }}
        className="relative z-10 flex w-full items-center justify-center"
      >
        {hasPhoto && resolvedImage ? (
          <div
            className={
              isAbout
                ? 'w-[min(82vw,330px)] sm:w-[375px]'
                : 'w-[min(80vw,315px)] sm:w-[415px] lg:w-[min(39vw,72svh,525px)] xl:w-[min(39vw,72svh,545px)]'
            }
          >
            <OrganicBlobPortrait
              image={resolvedImage}
              webpImage={resolvedWebpImage}
              alt={`${profile.name} portrait working on laptop`}
              useCutoutClip={useCutout}
              objectPosition={
                useCutout
                  ? '52% 28%'
                  : `${profile.avatarPosition?.x ?? 55}% ${profile.avatarPosition?.y ?? 40}%`
              }
              transform={
                profile.avatarPosition?.zoom && profile.avatarPosition.zoom !== 1
                  ? `${useCutout ? 'translateY(-3%) ' : ''}scale(${profile.avatarPosition.zoom})`
                  : undefined
              }
              transformOrigin={
                useCutout
                  ? '52% 45%'
                  : `${profile.avatarPosition?.x ?? 55}% ${profile.avatarPosition?.y ?? 40}%`
              }
              onImageError={() => {
                if (useCutout) setCutoutFailed(true);
                else setAvatarFailed(true);
              }}
            />
          </div>
        ) : (
          /* Abstract Developer Canvas Fallback (Only shown when avatarUrl is null/missing) */
          <div
            className={`relative z-20 rounded-2xl border border-emerald-900/10 bg-white/95 text-left shadow-[0_26px_58px_rgba(6,78,59,0.26)] backdrop-blur-xl dark:border-white/20 dark:bg-[#0D1A14]/95 ${
              isAbout
                ? 'w-[230px] p-4 sm:w-[272px] sm:p-5'
                : 'w-[244px] p-4 sm:w-[318px] sm:p-6 lg:w-[344px]'
            }`}
          >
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
                <span className="text-emerald-700 dark:text-emerald-300">&apos;B.Tech CS&apos;</span>,
              </div>
              <div className="pl-3">
                focus: [
                <span className="text-emerald-700 dark:text-emerald-300">&apos;Data&apos;</span>,{' '}
                <span className="text-emerald-700 dark:text-emerald-300">&apos;AI/ML&apos;</span>],
              </div>
              <div className="pl-3">
                mindset:{' '}
                <span className="text-emerald-700 dark:text-emerald-300">&apos;Builder&apos;</span>
              </div>
              <div>&#125;;</div>
            </div>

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

      {/* Top-Left Diagonal Code Icon Positioned Clear of Organic Blob Curve */}
      <motion.div
        animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
        transition={{ duration: 5, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute z-30 flex items-center justify-center rounded-[20px] bg-gradient-to-br from-[#07834F] to-[#064E3B] font-mono font-bold text-white shadow-[0_14px_30px_rgba(6,78,59,0.26)] transition-transform duration-300 hover:-translate-y-1 ${
          isAbout
            ? 'top-5 left-2 h-11 w-11 text-sm sm:top-7 sm:left-0 sm:h-12 sm:w-12 sm:text-base'
            : 'top-3 left-1 h-12 w-12 text-base sm:top-5 sm:-left-1 sm:h-14 sm:w-14 sm:text-lg lg:top-6 lg:-left-2 lg:h-15 lg:w-15 lg:rounded-[22px] lg:text-xl'
        }`}
      >
        &lt;/&gt;
      </motion.div>

      {isAbout ? (
        <svg
          aria-hidden="true"
          viewBox="0 0 40 40"
          className="pointer-events-none absolute top-4 right-2 z-30 h-8 w-8 text-[#064E3B] sm:top-8 sm:right-2 dark:text-emerald-400"
        >
          <path d="M8 22 L16 8" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M16 26 L30 14" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
          <path d="M20 32 L34 26" stroke="currentColor" strokeWidth="3.2" strokeLinecap="round" />
        </svg>
      ) : (
        <>
          {/* Data Science Floating Glass Pill — Top-Right Outside Portrait */}
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 5.2, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute top-4 -right-2 z-30 flex items-center gap-2.5 rounded-full border border-white/90 bg-white/88 px-3 py-2 shadow-[0_12px_28px_rgba(6,78,59,0.14)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lg)] sm:top-6 sm:-right-4 sm:px-4 sm:py-2.5 lg:top-8 lg:-right-5 dark:border-emerald-400/20 dark:bg-[#0C1813]/88"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C8F0DF] text-[#064E3B] sm:h-8 sm:w-8 dark:bg-emerald-950/90 dark:text-emerald-300">
              <BarChart3 className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <div className="text-left leading-tight">
              <div className="text-[11px] font-bold text-[#0F172A] sm:text-xs dark:text-slate-100">
                {profile.heroShowcaseBadge.top}
              </div>
              <div className="text-[11px] font-semibold text-[#0F172A] sm:text-xs dark:text-slate-200">
                {profile.heroShowcaseBadge.bottom}
              </div>
            </div>
          </motion.div>

          {/* AI / ML Floating Glass Pill — Bottom-Left Outside Organic Layer */}
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, 8, 0] }}
            transition={{ duration: 5.4, repeat: Infinity, ease: 'easeInOut', delay: 1.2 }}
            className="absolute bottom-6 -left-1 z-30 flex items-center gap-2.5 rounded-full border border-white/90 bg-white/88 px-3 py-2 shadow-[0_12px_28px_rgba(6,78,59,0.14)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lg)] sm:bottom-8 sm:-left-6 sm:px-4 sm:py-2.5 lg:bottom-10 lg:-left-7 dark:border-emerald-400/20 dark:bg-[#0C1813]/88"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C8F0DF] text-[#064E3B] sm:h-8 sm:w-8 dark:bg-emerald-950/90 dark:text-emerald-300">
              <Cpu className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="text-[11px] font-bold text-[#0F172A] sm:text-sm dark:text-slate-100">
              AI / ML
            </span>
          </motion.div>

          {/* Full-Stack Floating Glass Pill — Bottom-Right Outside Organic Crescent */}
          <motion.div
            animate={prefersReduced ? undefined : { y: [0, -8, 0] }}
            transition={{ duration: 5.6, repeat: Infinity, ease: 'easeInOut', delay: 2.1 }}
            className="absolute -right-1 bottom-2 z-30 flex items-center gap-2.5 rounded-full border border-white/90 bg-white/88 px-3 py-2 shadow-[0_12px_28px_rgba(6,78,59,0.14)] backdrop-blur-md transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-lg)] sm:-right-4 sm:bottom-5 sm:px-4 sm:py-2.5 lg:-right-5 lg:bottom-7 dark:border-emerald-400/20 dark:bg-[#0C1813]/88"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#C8F0DF] text-[#064E3B] sm:h-8 sm:w-8 dark:bg-emerald-950/90 dark:text-emerald-300">
              <Layers className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
            </span>
            <span className="text-[11px] font-bold text-[#0F172A] sm:text-sm dark:text-slate-100">
              Full-Stack
            </span>
          </motion.div>
        </>
      )}
    </div>
  );
};
