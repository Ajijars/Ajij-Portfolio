import React from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface HeroOrganicBackdropProps {
  parallaxX?: number;
  parallaxY?: number;
}

/**
 * HeroArtwork background integration:
 * Adapts the primary reference S-shaped folded emerald ribbons, translucent mint
 * folds, fine white fold highlights, layered bottom waves, radial ambient glow,
 * and top-right dot matrix with unique SVG IDs, smooth fold transitions, and
 * responsive desktop/tablet/mobile geometry.
 */
export const HeroOrganicBackdrop: React.FC<HeroOrganicBackdropProps> = ({
  parallaxX = 0,
  parallaxY = 0,
}) => {
  const prefersReduced = useReducedMotion();
  const uid = React.useId().replace(/:/g, '');

  const ids = {
    mintRibbon: `ha-mint-ribbon-${uid}`,
    emeraldRibbon: `ha-emerald-ribbon-${uid}`,
    darkRibbon: `ha-dark-ribbon-${uid}`,
    lowerMintRibbon: `ha-lower-mint-${uid}`,
    bottomMint: `ha-bottom-mint-${uid}`,
    bottomEmerald: `ha-bottom-emerald-${uid}`,
    foldDepth: `ha-fold-depth-${uid}`,
    mobMint: `ha-mob-mint-${uid}`,
    mobDark: `ha-mob-dark-${uid}`,
    mobEmerald: `ha-mob-emerald-${uid}`,
    mobWaveMint: `ha-mob-wm-${uid}`,
    mobWaveEmerald: `ha-mob-we-${uid}`,
  };

  return (
    <div
      aria-hidden="true"
      className="hero-artwork-canvas pointer-events-none absolute inset-0 z-0 overflow-hidden select-none"
    >
      {/* Blurred Ambient Emerald Ribbon Glow */}
      <div className="pointer-events-none absolute top-[5%] right-[5%] h-[360px] w-[360px] rounded-full bg-emerald-400/18 blur-[100px] sm:h-[520px] sm:w-[520px] lg:h-[650px] lg:w-[650px] dark:bg-emerald-500/14" />

      {/* Fine Top-Right Decorative 5x5 White/Mint Dot Grid */}
      <svg
        viewBox="0 0 100 100"
        className="pointer-events-none absolute top-[4%] right-[3%] z-[8] hidden w-[88px] opacity-80 lg:block lg:w-[110px]"
        fill="none"
      >
        {Array.from({ length: 25 }).map((_, i) => (
          <circle
            key={i}
            cx={10 + (i % 5) * 20}
            cy={10 + Math.floor(i / 5) * 20}
            r="2.1"
            className="fill-white dark:fill-emerald-200/70"
          />
        ))}
      </svg>

      {/* Subtle Bottom-Left Mint Dot Matrix */}
      <svg
        viewBox="0 0 76 62"
        className="pointer-events-none absolute bottom-12 left-6 z-[8] hidden h-14 w-16 opacity-55 lg:block"
        fill="none"
      >
        {Array.from({ length: 4 }).map((_, row) =>
          Array.from({ length: 5 }).map((__, col) => (
            <circle
              key={`bl-${row}-${col}`}
              cx={8 + col * 14}
              cy={8 + row * 14}
              r="1.75"
              className="fill-emerald-600/35 dark:fill-emerald-400/35"
            />
          )),
        )}
      </svg>

      {/* ==================== DESKTOP (>=1024px) MAIN EMERALD FOLDED S-RIBBON ==================== */}
      <motion.div
        animate={
          prefersReduced
            ? undefined
            : {
                x: parallaxX * 0.45,
                y: parallaxY * 0.45,
              }
        }
        transition={{ type: 'spring', stiffness: 75, damping: 24 }}
        className="pointer-events-none absolute -top-[10%] -right-[3%] hidden h-[125%] w-[70%] lg:block"
      >
        <svg
          className="h-full w-full overflow-visible"
          viewBox="0 0 1000 1000"
          preserveAspectRatio="xMidYMid slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <filter id={ids.foldDepth} x="-12%" y="-12%" width="124%" height="124%">
              <feDropShadow
                dx="-6"
                dy="12"
                stdDeviation="14"
                floodColor="#064E3B"
                floodOpacity="0.16"
              />
            </filter>

            <linearGradient id={ids.mintRibbon} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.92" />
              <stop offset="45%" stopColor="#6ee7b7" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.92" />
            </linearGradient>

            <linearGradient id={ids.emeraldRibbon} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="48%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>

            <linearGradient id={ids.darkRibbon} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="58%" stopColor="#034832" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>

            <linearGradient id={ids.lowerMintRibbon} x1="0.1" y1="0.9" x2="0.9" y2="0.1">
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.82" />
              <stop offset="45%" stopColor="#6ee7b7" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#10b981" stopOpacity="0.92" />
            </linearGradient>
          </defs>

          {/* 1. Rear Sheer Mint Halo Curl Sweeping Upper-Left -> Right Margin */}
          <motion.path
            d="M275 -80 C555 -25 815 40 885 180 C935 280 795 360 745 480 C705 575 785 675 945 745 L1085 745 L1085 -80 Z"
            fill={`url(#${ids.mintRibbon})`}
            animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
            className="dark:opacity-55"
          />

          {/* 2. Deep Emerald Inner Pocket Fold Nestled Inside S-Curve */}
          <motion.path
            d="M580 -80 C875 -20 1025 105 970 255 C930 365 815 390 770 500 C730 598 865 660 1085 700 L1085 905 C895 835 670 695 655 545 C640 395 845 350 885 235 C925 125 740 15 580 -80 Z"
            fill={`url(#${ids.darkRibbon})`}
            filter={`url(#${ids.foldDepth})`}
            animate={prefersReduced ? undefined : { y: [0, 4, 0] }}
            transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
            className="dark:opacity-90"
          />

          {/* 3. Primary Flowing Satin S-Ribbon (Smoothly Wrapping Behind Upper & Lower Right of Portrait) */}
          <motion.path
            d="M355 -80 C665 -10 895 75 918 215 C938 340 798 388 752 498 C706 608 845 690 1085 725 L1085 895 C845 875 685 740 665 580 C645 418 825 365 848 235 C868 110 620 25 355 -80 Z"
            fill={`url(#${ids.emeraldRibbon})`}
            filter={`url(#${ids.foldDepth})`}
            animate={prefersReduced ? undefined : { y: [0, -4, 0] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
            className="dark:opacity-92"
          />

          {/* 4. Luminous Lower-Right Ribbon Tail Bridging Into Bottom Wave */}
          <motion.path
            d="M540 1050 C665 885 815 765 965 655 C1025 612 1065 592 1090 582 L1090 1050 Z"
            fill={`url(#${ids.lowerMintRibbon})`}
            animate={prefersReduced ? undefined : { y: [0, 3, 0] }}
            transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 0.6 }}
            className="dark:opacity-72"
          />

          {/* 5. Continuous Inner Fold Highlight Edge */}
          <path
            d="M415 -45 C675 30 870 128 878 238 C886 355 752 408 725 518 C696 635 835 738 1080 792"
            fill="none"
            stroke="#d1fae5"
            strokeWidth="3.8"
            strokeLinecap="round"
            opacity="0.78"
            className="dark:opacity-45"
          />

          {/* 6. Fine Crisp White Fold Highlight Along Upper S-Crest */}
          <path
            d="M545 -22 C775 50 925 155 896 270 C872 365 775 415 745 520 C724 590 775 652 895 698"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2"
            strokeLinecap="round"
            opacity="0.54"
            className="dark:opacity-32"
          />

          {/* 7. Delicate Highlight on Lower Sweeping Edge */}
          <path
            d="M590 1005 C695 872 820 765 968 656 C1024 615 1060 596 1086 586"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.2"
            strokeLinecap="round"
            opacity="0.65"
            className="dark:opacity-30"
          />
        </svg>
      </motion.div>

      {/* ==================== DESKTOP & TABLET LAYERED BOTTOM FLOWING WAVES ==================== */}
      <motion.div
        animate={prefersReduced ? undefined : { x: [0, -8, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -bottom-[2%] -left-[3%] hidden h-[29%] w-[110%] sm:block"
      >
        <svg
          className="h-full w-full"
          viewBox="0 0 1600 400"
          preserveAspectRatio="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={ids.bottomMint} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d1fae5" stopOpacity="0.65" />
              <stop offset="35%" stopColor="#a7f3d0" stopOpacity="0.68" />
              <stop offset="100%" stopColor="#6ee7b7" stopOpacity="0.88" />
            </linearGradient>

            <linearGradient id={ids.bottomEmerald} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ecfdf5" stopOpacity="0.85" />
              <stop offset="55%" stopColor="#6ee7b7" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#059669" stopOpacity="0.96" />
            </linearGradient>
          </defs>

          <path
            d="M0 280 C250 165 420 185 620 225 C850 285 1000 105 1200 130 C1380 150 1500 80 1600 40 L1600 400 L0 400Z"
            fill={`url(#${ids.bottomMint})`}
            opacity="0.62"
            className="dark:opacity-22"
          />

          <path
            d="M0 322 C250 225 420 232 650 276 C900 340 1050 182 1250 170 C1400 160 1500 120 1600 100 L1600 400 L0 400Z"
            fill={`url(#${ids.bottomEmerald})`}
            opacity="0.54"
            className="dark:opacity-35"
          />

          <path
            d="M0 342 C300 260 450 282 700 314 C950 350 1100 250 1300 220 C1450 190 1550 180 1600 170"
            fill="none"
            stroke="#ffffff"
            strokeWidth="3.5"
            opacity="0.68"
            className="dark:opacity-28"
          />
        </svg>
      </motion.div>

      {/* ==================== TABLET & MOBILE ADAPTIVE RIBBON & BOTTOM WAVE (<1024px) ==================== */}
      <div className="pointer-events-none absolute inset-0 lg:hidden">
        <svg
          className="h-full w-full"
          viewBox="0 0 600 1000"
          preserveAspectRatio="xMidYMax slice"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={ids.mobMint} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="45%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#10b981" />
            </linearGradient>
            <linearGradient id={ids.mobDark} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="100%" stopColor="#022c22" />
            </linearGradient>
            <linearGradient id={ids.mobEmerald} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#6ee7b7" />
              <stop offset="50%" stopColor="#059669" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
            <linearGradient id={ids.mobWaveMint} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#d1fae5" />
              <stop offset="60%" stopColor="#a7f3d0" />
              <stop offset="100%" stopColor="#6ee7b7" />
            </linearGradient>
            <linearGradient id={ids.mobWaveEmerald} x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ecfdf5" />
              <stop offset="65%" stopColor="#6ee7b7" />
              <stop offset="100%" stopColor="#059669" />
            </linearGradient>
          </defs>

          {/* Smooth Lower-Right Stacked S-Ribbon Cradling Portrait Without Top Corner Clipping */}
          <path
            d="M 630 345 C 460 395, 290 470, 225 580 C 165 685, 215 805, 365 895 L 630 960 L 630 500 C 480 535, 375 595, 355 680 C 340 745, 445 785, 630 765 Z"
            fill={`url(#${ids.mobMint})`}
            className="dark:opacity-60"
          />
          <path
            d="M 630 435 C 470 495, 325 565, 295 665 C 265 765, 425 835, 630 835 L 630 1000 L 180 1000 C 135 890, 175 765, 295 695 C 415 625, 540 565, 630 520 Z"
            fill={`url(#${ids.mobDark})`}
            opacity="0.88"
          />
          <path
            d="M 630 510 C 460 565, 255 635, 160 755 C 95 838, 85 925, 155 1000 L 630 1000 Z"
            fill={`url(#${ids.mobEmerald})`}
            className="dark:opacity-82"
          />
          <path
            d="M 625 516 C 462 568, 260 640, 166 756"
            fill="none"
            stroke="#d1fae5"
            strokeWidth="3"
            opacity="0.8"
          />

          {/* Mobile layered bottom waves (<640px, sm+ uses shared bottom wave SVG) */}
          <g className="sm:hidden">
            <path
              d="M -20 912 C 110 865, 225 908, 365 876 C 485 848, 555 812, 625 785 L 625 1000 L -20 1000 Z"
              fill={`url(#${ids.mobWaveMint})`}
              opacity="0.65"
              className="dark:opacity-28"
            />
            <path
              d="M -20 946 C 125 916, 265 936, 415 896 C 505 872, 565 842, 625 824 L 625 1000 L -20 1000 Z"
              fill={`url(#${ids.mobWaveEmerald})`}
              opacity="0.60"
              className="dark:opacity-35"
            />
            <path
              d="M 0 948 C 145 922, 275 934, 415 896 C 505 872, 565 844, 622 826"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              opacity="0.65"
              className="dark:opacity-30"
            />
          </g>
        </svg>
      </div>
    </div>
  );
};
