import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { normalizeCanonicalPath } from '../../config/site';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GA_MEASUREMENT_ID = (import.meta.env.VITE_GA_MEASUREMENT_ID || '').trim();
const IS_VALID_GA_ID = /^G-[A-Z0-9]+$/i.test(GA_MEASUREMENT_ID);

/**
 * Optional Google Analytics 4 integration gated strictly by VITE_GA_MEASUREMENT_ID.
 * Loads zero external scripts when unconfigured and disables initial automatic
 * page_view firing to prevent duplicate events on React Router navigation.
 */
export const GoogleAnalytics: React.FC = () => {
  const { pathname, search } = useLocation();
  const initializedRef = useRef(false);

  useEffect(() => {
    if (!IS_VALID_GA_ID || initializedRef.current) return;
    initializedRef.current = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', GA_MEASUREMENT_ID, {
      send_page_view: false,
      anonymize_ip: true,
    });

    const scriptId = 'ga4-gtag-script';
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script');
      script.id = scriptId;
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
      document.head.appendChild(script);
    }
  }, []);

  useEffect(() => {
    if (!IS_VALID_GA_ID || typeof window.gtag !== 'function') return;
    const normalizedPath = normalizeCanonicalPath(pathname);
    if (normalizedPath === '/admin' || normalizedPath.startsWith('/admin/')) return;

    window.gtag('event', 'page_view', {
      page_title: document.title,
      page_location: `${window.location.origin}${normalizedPath}${search}`,
      page_path: `${normalizedPath}${search}`,
    });
  }, [pathname, search]);

  return null;
};
