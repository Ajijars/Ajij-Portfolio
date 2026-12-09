import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { findProjectBySlug } from '../../data/projects';
import { portfolioOverrides } from '../../data/overrides';
import { profile } from '../../data/profile';
import {
  DEFAULT_HOME_DESCRIPTION,
  DEFAULT_HOME_TITLE,
  DEFAULT_OG_IMAGE_HEIGHT,
  DEFAULT_OG_IMAGE_PATH,
  DEFAULT_OG_IMAGE_TYPE,
  DEFAULT_OG_IMAGE_WIDTH,
  getCanonicalOrigin,
  normalizeCanonicalPath,
} from '../../config/site';

interface MetaEntry {
  title: string;
  description: string;
  keywords: string;
  breadcrumbLabel?: string;
}

const staticRouteMeta: Record<string, MetaEntry> = {
  '/': {
    title: DEFAULT_HOME_TITLE,
    description: DEFAULT_HOME_DESCRIPTION,
    keywords:
      'Ajij Shaikh, Computer Engineering Student, Software Developer, Data Analyst, AI ML Enthusiast, Portfolio',
  },
  '/about': {
    title: 'About Ajij Shaikh | Computer Engineering Student & Developer',
    description:
      'Learn about Ajij Shaikh, a B.Tech Computer Engineering student at Sanjivani College of Engineering, Kopargaon focused on Software Development, AI/ML, and Data Analytics.',
    keywords: 'Ajij Shaikh About, Computer Engineering, Sanjivani College of Engineering, Portfolio',
    breadcrumbLabel: 'About Me',
  },
  '/projects': {
    title: 'Projects | Ajij Shaikh — Software, AI/ML & Data Analytics',
    description:
      'Explore software builds and concept projects by Ajij Shaikh across AI/ML, Generative AI, Data Analytics, Python, Full-Stack Web Development, and IoT.',
    keywords: 'Ajij Shaikh Projects, Vyapaar Insights, EurekaX, AQI Prediction, Power BI, Python',
    breadcrumbLabel: 'Projects',
  },
  '/skills': {
    title: 'Technical Skills | Ajij Shaikh — Python, React, AI/ML & Cloud',
    description:
      'Technologies, programming languages, databases, data analytics tools, AI/ML frameworks, and cloud tools explored by Ajij Shaikh.',
    keywords: 'Ajij Shaikh Skills, Python, SQL, React, TypeScript, Machine Learning, Generative AI, Power BI, AWS',
    breadcrumbLabel: 'Technical Skills',
  },
  '/skills/achievements': {
    title: 'Achievements & Certifications | Ajij Shaikh',
    description:
      'Verified milestones, National Finalist DATA SPRINT 2026 recognition, HackerRank 5-star ratings, and Coursera certifications for Ajij Shaikh.',
    keywords: 'DATA SPRINT 2026, HackerRank 5 Star, Coursera Certifications, IBM Python, AWS Cloud',
    breadcrumbLabel: 'Achievements & Certifications',
  },
  '/education': {
    title: 'Education | Ajij Shaikh — B.Tech CSE, Sanjivani COE Kopargaon',
    description:
      'Academic progression of Ajij Shaikh in B.Tech Computer Engineering at Sanjivani College of Engineering, Kopargaon, and independent technical learning.',
    keywords: 'Ajij Shaikh Education, B.Tech Computer Engineering, Sanjivani College of Engineering, Coursework',
    breadcrumbLabel: 'Education',
  },
  '/experience': {
    title: 'Experience | Ajij Shaikh — Technical Projects & Internships',
    description:
      'Transparent record of Ajij Shaikh’s practical technical exposure, active internship applications, and professional growth themes.',
    keywords: 'Ajij Shaikh Experience, Technical Projects, Internship Tracker, Engineering Growth',
    breadcrumbLabel: 'Experience',
  },
  '/journey': {
    title: 'Professional Journey | Ajij Shaikh',
    description:
      'Interactive timeline of learning, programming foundations, project development, and milestones.',
    keywords: 'Developer Journey, Learning Timeline, Software Development Milestones',
    breadcrumbLabel: 'Professional Journey',
  },
  '/ask-ai': {
    title: 'Ask AI | Ajij Shaikh',
    description:
      'Interactive portfolio AI assistant grounded in verified skills, projects, education, and achievements.',
    keywords: 'Portfolio AI Assistant, Ask AI, Grounded Knowledge Base',
    breadcrumbLabel: 'Ask AI',
  },
  '/contact': {
    title: "Let's Connect | Ajij Shaikh",
    description:
      'Contact Ajij Shaikh for technical discussions, collaborations, project ideas, or internship opportunities.',
    keywords: 'Contact Ajij Shaikh, GitHub, LinkedIn, Developer Collaboration',
    breadcrumbLabel: 'Contact',
  },
  '/admin': {
    title: 'Portfolio Admin | Ajij Shaikh',
    description: 'Private admin portal for managing Ajij Shaikh portfolio content.',
    keywords: 'Portfolio Admin',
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

function upsertJsonLd(id: string, data: Record<string, unknown> | null) {
  let script = document.head.querySelector<HTMLScriptElement>(`script#${id}`);
  if (!data) {
    script?.remove();
    return;
  }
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
    const origin = getCanonicalOrigin();
    const canonicalPath = normalizeCanonicalPath(pathname);
    const canonicalUrl = `${origin}${canonicalPath}`;
    const siteSettings = portfolioOverrides.siteSettings;
    const ogImageUrl = `${origin}${DEFAULT_OG_IMAGE_PATH}`;
    const ogImageAlt = `${profile.name} — Computer Engineer | Developer | AI/ML Enthusiast`;

    let meta: MetaEntry | undefined = staticRouteMeta[canonicalPath];
    if (canonicalPath === '/' && meta) {
      meta = {
        ...meta,
        title: siteSettings?.homeTitle?.trim() || meta.title,
        description: siteSettings?.siteDescription?.trim() || meta.description,
      };
    }

    let matchedProject: ReturnType<typeof findProjectBySlug> | undefined;
    if (!meta && canonicalPath.startsWith('/projects/')) {
      const slug = canonicalPath.replace('/projects/', '').split('/')[0];
      matchedProject = findProjectBySlug(slug);
      if (matchedProject) {
        meta = {
          title: `${matchedProject.title} — Case Study | ${profile.name}`,
          description: matchedProject.shortDescription,
          keywords: [matchedProject.title, matchedProject.category, ...matchedProject.technologies].join(', '),
          breadcrumbLabel: matchedProject.title,
        };
      } else {
        meta = {
          title: `Project Not Found | ${profile.name}`,
          description: 'The requested project case study could not be found in the portfolio.',
          keywords: 'Project Not Found',
        };
      }
    }

    if (!meta) {
      meta = {
        title: `404 — Page Not Found | ${profile.name}`,
        description: `The requested page does not exist on ${profile.name}'s portfolio.`,
        keywords: 'Page Not Found',
      };
    }

    const isAdminRoute = canonicalPath === '/admin' || canonicalPath.startsWith('/admin/');
    const isNotFound = meta.title.startsWith('404 —') || meta.title.startsWith('Project Not Found');
    const isProjectArticle = Boolean(matchedProject);

    document.title = meta.title;
    upsertMetaTag('name', 'description', meta.description);
    upsertMetaTag('name', 'keywords', meta.keywords);
    upsertMetaTag('name', 'author', profile.name);
    upsertMetaTag(
      'name',
      'robots',
      isAdminRoute ? 'noindex, nofollow' : isNotFound ? 'noindex, follow' : 'index, follow',
    );
    upsertMetaTag('property', 'og:type', isProjectArticle ? 'article' : 'website');
    upsertMetaTag('property', 'og:locale', 'en_US');
    upsertMetaTag('property', 'og:site_name', `${profile.name} Portfolio`);
    upsertMetaTag('property', 'og:title', meta.title);
    upsertMetaTag('property', 'og:description', meta.description);
    upsertMetaTag('property', 'og:url', canonicalUrl);
    upsertMetaTag('property', 'og:image', ogImageUrl);
    if (ogImageUrl.startsWith('https://')) {
      upsertMetaTag('property', 'og:image:secure_url', ogImageUrl);
    }
    upsertMetaTag('property', 'og:image:type', DEFAULT_OG_IMAGE_TYPE);
    upsertMetaTag('property', 'og:image:width', DEFAULT_OG_IMAGE_WIDTH);
    upsertMetaTag('property', 'og:image:height', DEFAULT_OG_IMAGE_HEIGHT);
    upsertMetaTag('property', 'og:image:alt', ogImageAlt);
    upsertMetaTag('name', 'twitter:card', 'summary_large_image');
    upsertMetaTag('name', 'twitter:url', canonicalUrl);
    upsertMetaTag('name', 'twitter:title', meta.title);
    upsertMetaTag('name', 'twitter:description', meta.description);
    upsertMetaTag('name', 'twitter:image', ogImageUrl);
    upsertMetaTag('name', 'twitter:image:alt', ogImageAlt);
    upsertCanonical(canonicalUrl);

    if (isAdminRoute || isNotFound) {
      upsertJsonLd('seo-structured-data', null);
      upsertJsonLd('portfolio-person-schema', null);
      return;
    }

    const personImage =
      profile.avatarUrl && /^\/assets\//.test(profile.avatarUrl.split('?')[0])
        ? `${origin}${profile.avatarUrl.split('?')[0]}`
        : profile.avatarUrl && /^https?:\/\//i.test(profile.avatarUrl)
          ? profile.avatarUrl
          : ogImageUrl;

    const personSchema: Record<string, unknown> = {
      '@type': 'Person',
      '@id': `${origin}/#person`,
      name: profile.name,
      alternateName: 'Shaikh Ajij Rafik',
      url: `${origin}/`,
      ...(profile.social.email ? { email: `mailto:${profile.social.email}` } : {}),
      jobTitle: profile.subHeadline || 'B.Tech Computer Engineering Student',
      description: `${profile.subHeadline} at ${profile.college} focused on Software Development, Data Analytics, Artificial Intelligence, and Machine Learning.`,
      image: personImage,
      knowsAbout: profile.professionalInterests,
      affiliation: {
        '@type': 'CollegeOrUniversity',
        name: profile.college,
      },
      sameAs: Array.from(
        new Set(
          [
            profile.social.linkedin,
            profile.social.github,
            profile.social.hackerrank,
            profile.social.unstop,
            `${origin}/`,
          ].filter(Boolean),
        ),
      ),
    };

    const websiteSchema: Record<string, unknown> = {
      '@type': 'WebSite',
      '@id': `${origin}/#website`,
      name: `${profile.name} Portfolio`,
      url: `${origin}/`,
      description: DEFAULT_HOME_DESCRIPTION,
      inLanguage: 'en-US',
      author: { '@id': `${origin}/#person` },
    };

    const graph: Record<string, unknown>[] = [personSchema, websiteSchema];

    if (canonicalPath === '/' || canonicalPath === '/about') {
      graph.push({
        '@type': 'ProfilePage',
        '@id': `${canonicalUrl}#profilepage`,
        url: canonicalUrl,
        name: meta.title,
        description: meta.description,
        isPartOf: { '@id': `${origin}/#website` },
        mainEntity: { '@id': `${origin}/#person` },
      });
    }

    if (canonicalPath !== '/') {
      const crumbs: Array<{ name: string; item: string }> = [
        { name: 'Home', item: `${origin}/` },
      ];
      if (canonicalPath.startsWith('/projects/') && matchedProject) {
        crumbs.push({ name: 'Projects', item: `${origin}/projects` });
        crumbs.push({ name: matchedProject.title, item: canonicalUrl });
      } else if (canonicalPath === '/skills/achievements') {
        crumbs.push({ name: 'Technical Skills', item: `${origin}/skills` });
        crumbs.push({ name: 'Achievements & Certifications', item: canonicalUrl });
      } else if (meta.breadcrumbLabel) {
        crumbs.push({ name: meta.breadcrumbLabel, item: canonicalUrl });
      }

      graph.push({
        '@type': 'BreadcrumbList',
        itemListElement: crumbs.map((crumb, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: crumb.name,
          item: crumb.item,
        })),
      });
    }

    if (matchedProject) {
      const useSourceCodeSchema =
        matchedProject.status === 'Completed' || Boolean(matchedProject.githubUrl);
      graph.push({
        '@type': useSourceCodeSchema ? 'SoftwareSourceCode' : 'CreativeWork',
        '@id': `${canonicalUrl}#project`,
        name: matchedProject.title,
        description: matchedProject.shortDescription,
        url: canonicalUrl,
        author: { '@id': `${origin}/#person` },
        keywords: matchedProject.technologies.join(', '),
        ...(useSourceCodeSchema && matchedProject.technologies.length > 0
          ? { programmingLanguage: matchedProject.technologies }
          : {}),
        ...(matchedProject.githubUrl ? { codeRepository: matchedProject.githubUrl } : {}),
        ...(matchedProject.liveUrl ? { sameAs: matchedProject.liveUrl } : {}),
      });
    }

    upsertJsonLd('portfolio-person-schema', null);
    upsertJsonLd('seo-structured-data', {
      '@context': 'https://schema.org',
      '@graph': graph,
    });
  }, [pathname]);

  return null;
};
