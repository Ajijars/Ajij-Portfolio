import React, { useId } from 'react';
import { motion, useReducedMotion } from 'framer-motion';

interface OrganicBlobPortraitProps {
  image?: string;
  webpImage?: string;
  alt?: string;
  useCutoutClip?: boolean;
  objectPosition?: string;
  transform?: string;
  transformOrigin?: string;
  onImageError?: () => void;
  className?: string;
}

/**
 * Layered Organic Portrait Composition adapted from the primary visual reference:
 * - Soft blurred shadow depth (#064E3B)
 * - Offset rear pale-mint organic blob (#C8F0DF -> #8BCDB0)
 * - Prominent deep-emerald central organic surface (#07834F -> #009B59)
 * - Subtle dashed decorative curves & thin inner mint contour
 * - Transparent cutout (or fallback full organic mask) seamlessly seated into the emerald form
 */
export const OrganicBlobPortrait: React.FC<OrganicBlobPortraitProps> = ({
  image = '/assets/ajij-portrait-cutout.png',
  webpImage,
  alt = 'Ajij Shaikh portrait working on laptop',
  useCutoutClip = true,
  objectPosition = '50% 42%',
  transform,
  transformOrigin = '50% 45%',
  onImageError,
  className = '',
}) => {
  const uid = useId().replace(/:/g, '');
  const prefersReduced = useReducedMotion();

  const ids = {
    mintGrad: `obp-mint-${uid}`,
    emeraldGrad: `obp-emerald-${uid}`,
    shadowFilter: `obp-shadow-${uid}`,
    photoClip: `obp-photo-clip-${uid}`,
  };

  // Matches the central emerald contour smoothly while open above y=0.40 so head & laptop emerge freely
  // and the lower torso/right sleeve dock cleanly inside the emerald curve without clipping the mint outer crescent.
  const cutoutDockClipPath =
    'M 0.06 0.00 L 0.86 0.00 L 0.86 0.43 C 0.87 0.56, 0.81 0.72, 0.67 0.82 C 0.51 0.91, 0.29 0.89, 0.16 0.77 C 0.07 0.68, 0.06 0.54, 0.06 0.42 Z';

  // Full organic blob fallback mask aligned identically with central emerald contour (`700x700`)
  const fullOrganicClipPath =
    'M 0.511 0.083 C 0.703 0.069, 0.831 0.189, 0.869 0.363 C 0.911 0.560, 0.831 0.731, 0.677 0.829 C 0.511 0.931, 0.294 0.903, 0.157 0.780 C 0.060 0.694, 0.091 0.540, 0.163 0.403 C 0.237 0.260, 0.197 0.126, 0.351 0.083 C 0.403 0.069, 0.457 0.074, 0.511 0.083 Z';

  return (
    <div
      className={`relative isolate mx-auto aspect-square w-full select-none ${className}`}
    >
      {/* Hidden SVG ClipPath aligned cleanly to container coordinates (`objectBoundingBox`) */}
      <svg width="0" height="0" className="absolute" aria-hidden="true">
        <defs>
          <clipPath id={ids.photoClip} clipPathUnits="objectBoundingBox">
            <path d={useCutoutClip ? cutoutDockClipPath : fullOrganicClipPath} />
          </clipPath>
        </defs>
      </svg>

      {/* Layered Organic SVG Shapes & Dashed Curves */}
      <svg
        className="pointer-events-none absolute inset-0 z-[1] h-full w-full overflow-visible"
        viewBox="0 0 700 700"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={ids.mintGrad} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#C8F0DF" />
            <stop offset="55%" stopColor="#A6E0C6" />
            <stop offset="100%" stopColor="#8BCDB0" />
          </linearGradient>

          <linearGradient id={ids.emeraldGrad} x1="8%" y1="5%" x2="92%" y2="95%">
            <stop offset="0%" stopColor="#07834F" />
            <stop offset="52%" stopColor="#048E54" />
            <stop offset="100%" stopColor="#009B59" />
          </linearGradient>

          <filter id={ids.shadowFilter} x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="16" />
          </filter>
        </defs>

        {/* Subtle Soft Background Depth Shadow (#064E3B) */}
        <path
          d="M 345 48 C 515 24, 655 158, 658 345 C 660 532, 505 662, 315 654 C 122 646, 34 508, 52 325 C 68 156, 178 52, 345 48 Z"
          fill="#064E3B"
          opacity="0.13"
          filter={`url(#${ids.shadowFilter})`}
        />

        {/* Offset Rear Mint Organic Blob Layer (#C8F0DF -> #8BCDB0) */}
        <motion.path
          animate={prefersReduced ? undefined : { rotate: [-0.8, 0.8, -0.8], scale: [1, 1.012, 1] }}
          transition={{ duration: 15, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '350px 350px' }}
          d="M 275 30 C 378 8, 462 78, 558 142 C 660 210, 682 342, 660 458 C 634 594, 518 674, 368 672 C 224 670, 108 606, 58 492 C 8 378, 42 252, 82 148 C 122 44, 186 48, 275 30 Z"
          fill={`url(#${ids.mintGrad})`}
          className="dark:opacity-35"
        />

        {/* Subtle Inner Outer-Rim Dashed Accent on Lower-Right Pale Mint Crescent */}
        <path
          d="M 480 618 C 578 576, 646 472, 640 352"
          fill="none"
          stroke="#F0FDF4"
          strokeWidth="2.2"
          strokeDasharray="6 9"
          strokeLinecap="round"
          opacity="0.72"
          className="dark:opacity-30"
        />

        {/* Prominent Deep Emerald Central Organic Blob (#07834F -> #009B59) */}
        <motion.path
          animate={prefersReduced ? undefined : { rotate: [0.6, -0.6, 0.6] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '350px 350px' }}
          d="M 358 58 C 492 48, 582 132, 608 254 C 638 392, 582 512, 474 580 C 358 652, 206 632, 110 546 C 42 486, 64 378, 114 282 C 166 182, 138 88, 246 58 C 282 48, 320 52, 358 58 Z"
          fill={`url(#${ids.emeraldGrad})`}
          className="dark:opacity-95"
        />

        {/* Decorative Dashed Organic Curve Inside Emerald Shape (Hidden Behind Portrait Upper Torso) */}
        <path
          d="M 272 86 C 426 48, 550 144, 568 278 C 586 420, 498 536, 368 574"
          fill="none"
          stroke="#C8F0DF"
          strokeWidth="2"
          strokeDasharray="7 10"
          strokeLinecap="round"
          opacity="0.62"
          className="dark:opacity-45"
        />

        {/* Soft Delicate Inner Contour Highlight Line */}
        <path
          d="M 108 252 C 142 126, 248 62, 366 76 C 478 90, 562 174, 578 286 C 594 400, 518 518, 404 568 C 276 622, 148 564, 98 464 C 60 388, 78 318, 108 252 Z"
          fill="none"
          stroke="#F0FDF4"
          strokeWidth="2.5"
          opacity="0.28"
          className="dark:opacity-20"
        />
      </svg>

      {/* Profile Photograph Seated Pixel-Accurate Into Central Emerald Blob */}
      <figure
        className="pointer-events-none absolute inset-0 z-[2] m-0 overflow-hidden"
        style={{
          clipPath: `url(#${ids.photoClip})`,
          WebkitClipPath: `url(#${ids.photoClip})`,
        }}
      >
        <picture className="block h-full w-full">
          {webpImage && <source srcSet={webpImage} type="image/webp" />}
          <img
            src={image}
            alt={alt}
            width={800}
            height={800}
            loading="eager"
            decoding="async"
            fetchPriority="high"
            onError={onImageError}
            style={{
              objectPosition,
              transform: transform || (useCutoutClip ? 'translateY(-3%) scale(0.92)' : undefined),
              transformOrigin,
            }}
            className="block h-full w-full object-cover transition-transform duration-300"
          />
        </picture>
      </figure>
    </div>
  );
};
