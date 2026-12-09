import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findProjectBySlug } from '../../data/projects';
import { portfolioOverrides } from '../../data/overrides';
import { profile } from '../../data/profile';

interface MetaEntry {
  title: string;
  description: string;
}

const staticRouteMeta: Record<string, MetaEntry> = {
  '/': {
    title: 'Ajij Shaikh Portfolio',
    description:
      'Personal developer portfolio of Ajij Shaikh — B.Tech Computer Engineering student focused on Data Analytics, AI/ML, Full-Stack Development, and Cloud Computing.',
  },
  '/about': {
    title: 'About Me | Ajij Shaikh',
    description:
      'Learn about Ajij Shaikh, his academic background at Sanjivani College of Engineering, Kopargaon, technical interests, and engineering approach.',
  },
  '/projects': {
    title: 'Projects | Ajij Shaikh',
    description:
      'Explore technical project concepts and analytics dashboards across Data Analytics, Web Development, Python, and IoT.',
  },
  '/skills': {
    title: 'Technical Skills | Ajij Shaikh',
    description:
      'Technologies, programming languages, databases, analytics tools, AI/ML frameworks, and cloud tools explored by Ajij Shaikh.',
  },
  '/skills/achievements': {
    title: 'Achievements & Certifications | Ajij Shaikh',
    description:
      'Verified milestones, National Finalist DATA SPRINT 2026 recognition, and certification viewer for Ajij Shaikh.',
  },
  '/achievements': {
    title: 'Achievements & Certifications | Ajij Shaikh',
    description:
      'Verified milestones, National Finalist DATA SPRINT 2026 recognition, and certification viewer for Ajij Shaikh.',
  },
  '/education': {
    title: 'Education | Ajij Shaikh',
    description:
      'Academic progression in B.Tech Computer Engineering at Sanjivani College of Engineering, Kopargaon, and independent technical learning.',
  },
  '/experience': {
    title: 'Experience | Ajij Shaikh',
    description:
      'Transparent record of practical technical exposure, internship status tracking, and professional growth themes.',
  },
  '/journey': {
    title: 'Professional Journey | Ajij Shaikh',
    description:
      'Interactive timeline of learning, programming foundations, project development, and milestones.',
  },
  '/ask-ai': {
    title: 'Ask AI | Ajij Shaikh',
    description:
      'Interactive portfolio AI assistant grounded in verified skills, projects, education, and achievements.',
  },
  '/contact': {
    title: "Let's Connect | Ajij Shaikh",
    description:
      'Contact Ajij Shaikh for technical discussions, collaborations, project ideas, or internship opportunities.',
  },
  '/admin': {
    title: 'Portfolio Admin | Ajij Shaikh',
    description: 'Private admin portal for managing Ajij Shaikh portfolio content.',
  },
};

function upsertMetaTag(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function upsertCanonical(href: string) {
  let link = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!link) {
    link = document.createElement('link');
    link.setAttribute('rel', 'canonical');
    document.head.appendChild(link);
  }
  link.setAttribute('href', href);
}

function upsertJsonLd(id: string, data: Record<string, unknown>) {
  let script = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
  if (!script) {
    script = document.createElement('script');
    script.id = id;
    script.type = 'application/ld+json';
    document.head.appendChild(script);
  }
  script.textContent = JSON.stringify(data);
}

export const RouteMeta: React.FC = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const siteSettings = portfolioOverrides.siteSettings;
    let meta: MetaEntry | undefined = staticRouteMeta[pathname];
    if (pathname === '/' && meta) {
      meta = {
        title: siteSettings?.homeTitle?.trim() || meta.title,
        description: siteSettings?.siteDescription?.trim() || meta.description,
      };
    }

    if (!meta && pathname.startsWith('/projects/')) {
      const slug = pathname.replace('/projects/', '').split('/')[0];
      const project = findProjectBySlug(slug);
      if (project) {
        meta = {
          title: `${project.title} — Case Study | ${profile.name}`,
          description: project.shortDescription,
        };
      } else {
        meta = {
          title: `Project Not Found | ${profile.name}`,
          description: 'The requested project case study could not be found in the portfolio.',
        };
      }
    }

    if (!meta) {
      meta = {
        title: `404 — Page Not Found | ${profile.name}`,
        description: `The requested page does not exist on ${profile.name}'s portfolio.`,
      };
    }

    const isAdminRoute = pathname === '/admin' || pathname.startsWith('/admin/');
    const isNotFound = meta.title.startsWith('404 —') || meta.title.startsWith('Project Not Found');
    const canonicalPath = pathname === '/achievements' ? '/skills/achievements' : pathname;

    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag(
      'name',
      'robots',
      isAdminRoute ? 'noindex, nofollow' : isNotFound ? 'noindex, follow' : 'index, follow',
    );
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', `${window.location.origin}${canonicalPath}`);
    if (profile.avatarUrl) {
      const absImage = profile.avatarUrl.startsWith('/')
        ? `${window.location.origin}${profile.avatarUrl}`
        : profile.avatarUrl;
      upsertMetaTag('property', 'og:image', absImage);
      upsertMetaTag('name', 'twitter:image', absImage);
      upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    } else {
      upsertMetaTag('name', 'twitter:card', 'summary');
    }
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertCanonical(`${window.location.origin}${canonicalPath}`);

    upsertJsonLd('portfolio-person-schema', {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: profile.name,
      url: window.location.origin,
      description: meta.description,
      affiliation: {
        '@type': 'CollegeOrUniversity',
        name: profile.college,
      },
      sameAs: [
        profile.social.github,
        profile.social.linkedin,
        profile.social.hackerrank,
        profile.social.unstop,
      ].filter(Boolean),
    });
  }, [pathname]);

  return null;
};
