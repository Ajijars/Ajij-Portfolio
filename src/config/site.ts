export const DEFAULT_SITE_URL = 'https://ajij-shaikh-portfolio.vercel.app';

export const DEFAULT_HOME_TITLE =
  'Ajij Shaikh | Computer Engineer | Software Developer & AI/ML Enthusiast';

export const DEFAULT_HOME_DESCRIPTION =
  "Explore Ajij Shaikh's portfolio featuring software development, data analytics, artificial intelligence, machine learning, technical projects, and professional interests.";

export const DEFAULT_OG_IMAGE_PATH = '/og-image.png';
export const DEFAULT_OG_IMAGE_WIDTH = '1200';
export const DEFAULT_OG_IMAGE_HEIGHT = '630';
export const DEFAULT_OG_IMAGE_TYPE = 'image/png';

/**
 * Resolves the canonical site origin. Uses VITE_SITE_URL when configured,
 * keeps localhost origins intact during local preview/QA, and defaults
 * cleanly to the primary Vercel production URL.
 */
export function getCanonicalOrigin(): string {
  const configured = (import.meta.env.VITE_SITE_URL || '').trim().replace(/\/+$/, '');
  if (/^https?:\/\//i.test(configured)) {
    if (
      typeof window !== 'undefined' &&
      /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(window.location.origin)
    ) {
      return window.location.origin;
    }
    return configured;
  }

  if (
    typeof window !== 'undefined' &&
    /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/i.test(window.location.origin)
  ) {
    return window.location.origin;
  }

  return DEFAULT_SITE_URL;
}

/**
 * Normalizes trailing slashes and aliases so canonical URLs match sitemap.xml.
 */
export function normalizeCanonicalPath(pathname: string): string {
  const trimmed = pathname.length > 1 ? pathname.replace(/\/+$/, '') : pathname || '/';
  if (trimmed === '/achievements') return '/skills/achievements';
  return trimmed;
}
