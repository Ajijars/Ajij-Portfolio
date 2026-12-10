import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildEffectiveKnowledgeBase,
  buildLlmsFullTxt,
  buildLlmsTxt,
} from '../server/knowledgeBase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');
const PUBLIC_DIR = path.join(ROOT_DIR, 'public');
const DIST_DIR = path.join(ROOT_DIR, 'dist');
const SEO_DIR = path.join(DIST_DIR, '_seo');
const OVERRIDES_PATH = path.join(ROOT_DIR, 'src/data/overrides.json');
const SEO_DESCRIPTIONS_PATH = path.join(ROOT_DIR, 'src/data/seoDescriptions.json');

const DEFAULT_ORIGIN = 'https://ajij-shaikh-portfolio.vercel.app';
const HOME_TITLE = 'Ajij Shaikh | Computer Engineering Student | AI, ML & Data Science';
const FALLBACK_HOME_DESCRIPTION =
  'Ajij Shaikh is a B.Tech Computer Engineering student at Sanjivani College of Engineering, focused on AI, ML, data science and software development.';

function resolveConfiguredOrigin() {
  const raw = String(process.env.SITE_URL || process.env.VITE_SITE_URL || DEFAULT_ORIGIN).trim();
  const normalized = raw.replace(/\/+$/, '');
  return /^https?:\/\//i.test(normalized) ? normalized : DEFAULT_ORIGIN;
}

function loadRawOverrides() {
  try {
    return JSON.parse(fs.readFileSync(OVERRIDES_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function loadSeoDescriptions() {
  try {
    return JSON.parse(fs.readFileSync(SEO_DESCRIPTIONS_PATH, 'utf8'));
  } catch {
    return { routes: {}, projects: {} };
  }
}

function escapeAttr(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtml(text) {
  return String(text || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function injectRouteHead(baseHtml, routeConfig) {
  let html = baseHtml;

  // Strip mutable SEO/OG/Twitter/canonical/JSON-LD tags from template so each page stays clean without duplicates
  html = html.replace(/<title>[\s\S]*?<\/title>/i, '');
  html = html.replace(/<meta\s+(?:name|property)="(?:description|keywords|robots|og:[^"]+|twitter:[^"]+)"[\s\S]*?\/>/gi, '');
  html = html.replace(/<link\s+rel="canonical"[\s\S]*?\/>/gi, '');
  html = html.replace(/<script[^>]*type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/gi, '');
  html = html.replace(/<!--\s*Open Graph \/ Social Sharing Defaults\s*-->/gi, '');

  const ogImageSecure = routeConfig.ogImageUrl.startsWith('https://')
    ? `\n    <meta property="og:image:secure_url" content="${escapeAttr(routeConfig.ogImageUrl)}" />`
    : '';
  const jsonLdBlock = routeConfig.jsonLd
    ? `\n    <script id="seo-structured-data" type="application/ld+json">${JSON.stringify(routeConfig.jsonLd).replace(/<\//g, '<\\/')}</script>`
    : '';

  const headBlock = `
    <title>${escapeHtml(routeConfig.title)}</title>
    <meta name="description" content="${escapeAttr(routeConfig.description)}" />
    <meta name="keywords" content="${escapeAttr(routeConfig.keywords)}" />
    <meta name="robots" content="${escapeAttr(routeConfig.robots)}" />
    <meta property="og:type" content="${escapeAttr(routeConfig.ogType)}" />
    <meta property="og:locale" content="en_US" />
    <meta property="og:site_name" content="${escapeAttr(routeConfig.siteName)}" />
    <meta property="og:url" content="${escapeAttr(routeConfig.canonicalUrl)}" />
    <meta property="og:title" content="${escapeAttr(routeConfig.title)}" />
    <meta property="og:description" content="${escapeAttr(routeConfig.description)}" />
    <meta property="og:image" content="${escapeAttr(routeConfig.ogImageUrl)}" />${ogImageSecure}
    <meta property="og:image:type" content="image/png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:image:alt" content="${escapeAttr(routeConfig.ogImageAlt)}" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:url" content="${escapeAttr(routeConfig.canonicalUrl)}" />
    <meta name="twitter:title" content="${escapeAttr(routeConfig.title)}" />
    <meta name="twitter:description" content="${escapeAttr(routeConfig.description)}" />
    <meta name="twitter:image" content="${escapeAttr(routeConfig.ogImageUrl)}" />
    <meta name="twitter:image:alt" content="${escapeAttr(routeConfig.ogImageAlt)}" />
    <link rel="canonical" href="${escapeAttr(routeConfig.canonicalUrl)}" />${jsonLdBlock}`;

  html = html.replace(/(<meta name="theme-color"[^>]*\/>)/i, `$1${headBlock}`);
  if (routeConfig.crawlableBody) {
    html = html.replace(/<div id="root"><\/div>/i, `<div id="root">${routeConfig.crawlableBody}</div>`);
  }
  return html.replace(/\n{3,}/g, '\n\n');
}

function buildNavHtml(origin) {
  return `<header style="max-width:72rem;margin:0 auto;padding:1.25rem 1rem;border-bottom:1px solid #d1fae5">
  <nav aria-label="Portfolio navigation" style="display:flex;flex-wrap:wrap;gap:1rem;font-family:system-ui,sans-serif;font-size:0.95rem">
    <a href="${escapeAttr(`${origin}/`)}">Ajij Shaikh</a>
    <a href="${escapeAttr(`${origin}/about`)}">About</a>
    <a href="${escapeAttr(`${origin}/projects`)}">Projects</a>
    <a href="${escapeAttr(`${origin}/skills`)}">Skills</a>
    <a href="${escapeAttr(`${origin}/skills/achievements`)}">Achievements</a>
    <a href="${escapeAttr(`${origin}/education`)}">Education</a>
    <a href="${escapeAttr(`${origin}/experience`)}">Experience</a>
    <a href="${escapeAttr(`${origin}/journey`)}">Journey</a>
    <a href="${escapeAttr(`${origin}/ask-ai`)}">Ask AI</a>
    <a href="${escapeAttr(`${origin}/contact`)}">Contact</a>
  </nav>
</header>`;
}

function buildFooterHtml(origin, kb) {
  const { personalProfile } = kb;
  const fullName = personalProfile.fullName || 'Shaikh Ajij Rafik';
  const links = personalProfile.links || {};
  const anchors = [];
  if (links.linkedin) {
    anchors.push(`<a href="${escapeAttr(links.linkedin)}" rel="me noopener noreferrer">${escapeHtml(personalProfile.name)} on LinkedIn</a>`);
  }
  if (links.github) {
    anchors.push(`<a href="${escapeAttr(links.github)}" rel="me noopener noreferrer">${escapeHtml(personalProfile.name)} on GitHub</a>`);
  }
  if (personalProfile.email) {
    anchors.push(`<a href="mailto:${escapeAttr(personalProfile.email)}">${escapeHtml(personalProfile.email)}</a>`);
  }
  return `<footer style="max-width:72rem;margin:0 auto;padding:1.5rem 1rem;border-top:1px solid #d1fae5;font-family:system-ui,sans-serif;font-size:0.9rem;color:#334155">
  <p>${escapeHtml(personalProfile.name)} (${escapeHtml(fullName)}) — ${escapeHtml(kb.education.degree)} in ${escapeHtml(kb.education.branch)} at ${escapeHtml(kb.education.institution)} (${escapeHtml(personalProfile.location)}).</p>
  <p>${anchors.join(' · ')}</p>
</footer>`;
}

function wrapCrawlablePage(origin, kb, innerHtml) {
  return `<div style="min-height:100vh;background:#ffffff;color:#0f172a;font-family:system-ui,sans-serif">${buildNavHtml(origin)}<main style="max-width:72rem;margin:0 auto;padding:2rem 1rem;line-height:1.65">${innerHtml}</main>${buildFooterHtml(origin, kb)}</div>`;
}

function buildRouteConfigs(origin, kb, rawOverrides, seoDescriptions) {
  const { personalProfile, projects } = kb;
  const routeDescriptions = seoDescriptions.routes || {};
  const projectDescriptions = seoDescriptions.projects || {};
  const homeDescription = routeDescriptions['/'] || FALLBACK_HOME_DESCRIPTION;
  const siteSettings = rawOverrides.siteSettings || {};
  const homeTitle = siteSettings.homeTitle?.trim() || HOME_TITLE;
  const homeDesc = siteSettings.siteDescription?.trim() || homeDescription;
  const ogImageUrl = `${origin}/og-image.png`;
  const ogImageAlt = `${personalProfile.name} — Computer Engineer | Developer | AI/ML Enthusiast`;
  const siteName = `${personalProfile.name} Portfolio`;

  const profileOv = rawOverrides.profile || {};
  const portraitRaw = profileOv.avatarUrl ? String(profileOv.avatarUrl).split('?')[0] : '';
  const hasRealAssetPortrait = /^\/assets\/ajij-portrait/i.test(portraitRaw) && fs.existsSync(path.join(PUBLIC_DIR, portraitRaw.slice(1)));
  const personImage = hasRealAssetPortrait ? `${origin}${portraitRaw}` : ogImageUrl;

  const personNode = {
    '@type': 'Person',
    '@id': `${origin}/#person`,
    name: personalProfile.name,
    alternateName: personalProfile.fullName || 'Shaikh Ajij Rafik',
    url: `${origin}/`,
    ...(personalProfile.email ? { email: `mailto:${personalProfile.email}` } : {}),
    jobTitle: profileOv.subHeadline || 'B.Tech Computer Engineering Student',
    description: `${profileOv.subHeadline || 'B.Tech Computer Engineering Student'} at ${personalProfile.college} focused on Software Development, Data Analytics, Artificial Intelligence, and Machine Learning.`,
    image: personImage,
    knowsAbout: personalProfile.professionalInterests || personalProfile.careerInterests,
    affiliation: {
      '@type': 'CollegeOrUniversity',
      name: personalProfile.college,
    },
    sameAs: Array.from(
      new Set([...Object.values(personalProfile.links || {}).filter(Boolean), `${origin}/`]),
    ),
  };

  const websiteNode = {
    '@type': 'WebSite',
    '@id': `${origin}/#website`,
    name: siteName,
    url: `${origin}/`,
    description: homeDescription,
    inLanguage: 'en-US',
    author: { '@id': `${origin}/#person` },
  };

  const makeBreadcrumbs = (items) => ({
    '@type': 'BreadcrumbList',
    itemListElement: items.map((entry, idx) => ({
      '@type': 'ListItem',
      position: idx + 1,
      name: entry.name,
      item: entry.item,
    })),
  });

  const achievementsRouteBase = {
    outFile: 'skills/achievements.html',
    canonicalPath: '/skills/achievements',
    title: `Achievements & Certifications | ${personalProfile.name}`,
    description:
      routeDescriptions['/skills/achievements'] ||
      'Verified milestones, National Finalist DATA SPRINT 2026 recognition, HackerRank 5-star ratings, and Coursera certifications for Ajij Shaikh.',
    keywords: 'DATA SPRINT 2026, HackerRank 5 Star, Coursera Certifications, IBM Python, AWS Cloud',
    ogType: 'website',
    robots: 'index, follow',
    crumbs: [
      { name: 'Home', item: `${origin}/` },
      { name: 'Technical Skills', item: `${origin}/skills` },
      { name: 'Achievements & Certifications', item: `${origin}/skills/achievements` },
    ],
  };

  const staticRoutes = [
    {
      outFile: '../index.html',
      canonicalPath: '/',
      title: homeTitle,
      description: homeDesc,
      keywords:
        'Ajij Shaikh, Computer Engineering Student, Software Developer, Data Analyst, AI ML Enthusiast, Portfolio',
      ogType: 'website',
      robots: 'index, follow',
      jsonLd: {
        '@context': 'https://schema.org',
        '@graph': [
          personNode,
          websiteNode,
          {
            '@type': 'ProfilePage',
            '@id': `${origin}/#profilepage`,
            url: `${origin}/`,
            name: homeTitle,
            description: homeDesc,
            isPartOf: { '@id': `${origin}/#website` },
            mainEntity: { '@id': `${origin}/#person` },
          },
        ],
      },
    },
    {
      outFile: 'about.html',
      canonicalPath: '/about',
      title: `About ${personalProfile.name} | Computer Engineering Student & Developer`,
      description:
        routeDescriptions['/about'] ||
        'Learn about Ajij Shaikh, a B.Tech Computer Engineering student at Sanjivani College of Engineering, his engineering mindset and technical interests.',
      keywords: 'Ajij Shaikh About, Computer Engineering, Sanjivani College of Engineering, Portfolio',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'About Me',
      profilePage: true,
    },
    {
      outFile: 'projects.html',
      canonicalPath: '/projects',
      title: `Projects | ${personalProfile.name} — Software, AI/ML & Data Analytics`,
      description:
        routeDescriptions['/projects'] ||
        'Explore software builds and concept projects by Ajij Shaikh across AI/ML, Generative AI, Data Analytics, Python, Full-Stack Web Development, and IoT.',
      keywords: 'Ajij Shaikh Projects, Vyapaar Insights, EurekaX, AQI Prediction, Power BI, Python',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'Projects',
    },
    {
      outFile: 'skills.html',
      canonicalPath: '/skills',
      title: `Technical Skills | ${personalProfile.name} — Python, React, AI/ML & Cloud`,
      description:
        routeDescriptions['/skills'] ||
        'Technologies, programming languages, databases, data analytics tools, AI/ML frameworks, and cloud tools explored by Ajij Shaikh.',
      keywords: 'Ajij Shaikh Skills, Python, SQL, React, TypeScript, Machine Learning, Generative AI, Power BI, AWS',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'Technical Skills',
    },
    achievementsRouteBase,
    {
      ...achievementsRouteBase,
      outFile: 'achievements.html',
    },
    {
      outFile: 'education.html',
      canonicalPath: '/education',
      title: `Education | ${personalProfile.name} — B.Tech CSE, Sanjivani COE Kopargaon`,
      description:
        routeDescriptions['/education'] ||
        'Academic progression of Ajij Shaikh in B.Tech Computer Engineering at Sanjivani College of Engineering, Kopargaon, and independent technical learning.',
      keywords: 'Ajij Shaikh Education, B.Tech Computer Engineering, Sanjivani College of Engineering, Coursework',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'Education',
    },
    {
      outFile: 'experience.html',
      canonicalPath: '/experience',
      title: `Experience | ${personalProfile.name} — Technical Projects & Internships`,
      description:
        routeDescriptions['/experience'] ||
        "Transparent record of Ajij Shaikh's practical technical exposure, active internship applications, and professional growth themes.",
      keywords: 'Ajij Shaikh Experience, Technical Projects, Internship Tracker, Engineering Growth',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'Experience',
    },
    {
      outFile: 'journey.html',
      canonicalPath: '/journey',
      title: `Professional Journey | ${personalProfile.name}`,
      description:
        routeDescriptions['/journey'] ||
        "Explore Ajij Shaikh's developer journey from Computer Engineering foundations through web, data, and AI/ML projects to DATA SPRINT 2026 finalist.",
      keywords: 'Developer Journey, Learning Timeline, Software Development Milestones',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'Professional Journey',
    },
    {
      outFile: 'ask-ai.html',
      canonicalPath: '/ask-ai',
      title: `Ask AI | ${personalProfile.name}`,
      description:
        routeDescriptions['/ask-ai'] ||
        "Ask Ajij Shaikh's portfolio AI assistant about his verified education, technical skills, projects, achievements, and career interests.",
      keywords: 'Portfolio AI Assistant, Ask AI, Grounded Knowledge Base',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'Ask AI',
    },
    {
      outFile: 'contact.html',
      canonicalPath: '/contact',
      title: `Let's Connect | ${personalProfile.name}`,
      description:
        routeDescriptions['/contact'] ||
        'Connect with Ajij Shaikh via the contact form, email, GitHub, or LinkedIn for technical discussions, collaborations, or internship inquiries.',
      keywords: 'Contact Ajij Shaikh, GitHub, LinkedIn, Developer Collaboration',
      ogType: 'website',
      robots: 'index, follow',
      breadcrumbName: 'Contact',
    },
    {
      outFile: 'admin.html',
      canonicalPath: '/admin',
      title: `Portfolio Admin | ${personalProfile.name}`,
      description:
        routeDescriptions['/admin'] ||
        'Private admin portal for managing Ajij Shaikh portfolio content.',
      keywords: 'Portfolio Admin',
      ogType: 'website',
      robots: 'noindex, nofollow',
      jsonLd: null,
    },
  ];

  const mappedStatic = staticRoutes.map((route) => {
    const canonicalUrl = `${origin}${route.canonicalPath}`;
    let jsonLd = route.jsonLd;
    if (jsonLd === undefined) {
      const graph = [personNode, websiteNode];
      if (route.profilePage) {
        graph.push({
          '@type': 'ProfilePage',
          '@id': `${canonicalUrl}#profilepage`,
          url: canonicalUrl,
          name: route.title,
          description: route.description,
          isPartOf: { '@id': `${origin}/#website` },
          mainEntity: { '@id': `${origin}/#person` },
        });
      }
      const crumbs =
        route.crumbs || [
          { name: 'Home', item: `${origin}/` },
          { name: route.breadcrumbName, item: canonicalUrl },
        ];
      graph.push(makeBreadcrumbs(crumbs));
      jsonLd = { '@context': 'https://schema.org', '@graph': graph };
    }

    let crawlableBody = '';
    if (route.canonicalPath === '/') {
      const featuredProjects = projects.slice(0, 6).map(
        (p) => `<li><a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(p.slug)}`)}">${escapeHtml(p.title)}</a> (${escapeHtml(p.status)} — ${escapeHtml(p.category)}): ${escapeHtml(p.description)}</li>`,
      );
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>${escapeHtml(personalProfile.name)}</h1>
<p><strong>${escapeHtml(personalProfile.name)} (${escapeHtml(personalProfile.fullName || 'Shaikh Ajij Rafik')})</strong> — <strong>${escapeHtml(kb.education.degree)} Student</strong> at ${escapeHtml(personalProfile.college)} (${escapeHtml(personalProfile.location)}).</p>
<p>${escapeHtml(homeDesc)}</p>
<h2>Focus Areas</h2>
<p>${escapeHtml((personalProfile.careerInterests || []).join(', '))}</p>
<h2>Featured Projects</h2>
<ul>${featuredProjects.join('')}</ul>`,
      );
    } else if (route.canonicalPath === '/about') {
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>About ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(personalProfile.name)} (${escapeHtml(personalProfile.fullName || 'Shaikh Ajij Rafik')}) is a ${escapeHtml(kb.education.degree)} in ${escapeHtml(kb.education.branch)} student at ${escapeHtml(kb.education.institution)} (${escapeHtml(kb.education.location)}).</p>
<p>${escapeHtml(personalProfile.bio || personalProfile.objective)}</p>
<h2>Technical Interests</h2>
<p>${escapeHtml((personalProfile.careerInterests || []).join(', '))}</p>
<h2>Explore Portfolio Sections</h2>
<ul>
  <li><a href="${escapeAttr(`${origin}/projects`)}">Projects</a></li>
  <li><a href="${escapeAttr(`${origin}/skills`)}">Technical Skills</a></li>
  <li><a href="${escapeAttr(`${origin}/education`)}">Education</a></li>
  <li><a href="${escapeAttr(`${origin}/experience`)}">Experience</a></li>
  <li><a href="${escapeAttr(`${origin}/contact`)}">Contact</a></li>
</ul>`,
      );
    } else if (route.canonicalPath === '/projects') {
      const items = projects.map(
        (p) => `<li><a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(p.slug)}`)}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.status)} | ${escapeHtml(p.category)}: ${escapeHtml(p.description)}</li>`,
      );
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Projects by ${escapeHtml(personalProfile.name)}</h1><p>${escapeHtml(route.description)}</p><ul>${items.join('')}</ul>`,
      );
    } else if (route.canonicalPath === '/skills') {
      const ts = kb.technicalSkills;
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Technical Skills — ${escapeHtml(personalProfile.name)}</h1>
<ul>
  <li><strong>Programming Languages:</strong> ${escapeHtml(ts.programmingLanguages.join(', '))}</li>
  <li><strong>Web Development:</strong> ${escapeHtml([...ts.frontendDevelopment, ...ts.backendDevelopment].join(', '))}</li>
  <li><strong>Databases:</strong> ${escapeHtml(ts.databases.join(', '))}</li>
  <li><strong>Data Analytics:</strong> ${escapeHtml(ts.dataAnalytics.join(', '))}</li>
  <li><strong>AI &amp; Machine Learning:</strong> ${escapeHtml(ts.aiAndMachineLearning.join(', '))}</li>
  <li><strong>Cloud &amp; DevOps:</strong> ${escapeHtml(ts.cloudAndDevOps.join(', '))}</li>
</ul>`,
      );
    } else if (route.canonicalPath === '/skills/achievements') {
      const items = [
        ...kb.achievementsAndCertifications.verifiedAchievements.map((a) => `<li>${escapeHtml(a.title)}</li>`),
        ...kb.achievementsAndCertifications.verifiedCertifications.map((c) => `<li>${escapeHtml(c.title)} — ${escapeHtml(c.issuer)}</li>`),
      ];
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Achievements &amp; Certifications — ${escapeHtml(personalProfile.name)}</h1><ul>${items.join('')}</ul>`,
      );
    } else if (route.canonicalPath === '/education') {
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Education — ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(kb.education.degree)} in ${escapeHtml(kb.education.branch)} at ${escapeHtml(kb.education.institution)} (Expected ${escapeHtml(kb.education.expectedGraduation)}).</p>
<p>Coursework: ${escapeHtml(kb.education.relevantCoursework.join(', '))}</p>`,
      );
    } else if (route.canonicalPath === '/experience') {
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Experience — ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(kb.experience.policyNote)}</p>
<ul>${kb.experience.internshipApplicationsInProgress.map((item) => `<li>${escapeHtml(typeof item === 'string' ? item : item.role || '')}</li>`).join('')}</ul>`,
      );
    } else if (route.canonicalPath !== '/admin') {
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>${escapeHtml(route.title)}</h1><p>${escapeHtml(route.description)}</p>`,
      );
    }

    return { ...route, canonicalUrl, ogImageUrl, ogImageAlt, siteName, jsonLd, crawlableBody };
  });

  const projectRoutes = projects
    .filter((p) => Boolean(p.slug))
    .map((p) => {
      const canonicalPath = `/projects/${encodeURIComponent(p.slug)}`;
      const canonicalUrl = `${origin}${canonicalPath}`;
      const techs = Array.isArray(p.technologies) ? p.technologies : [];
      const title = `${p.title} — Case Study | ${personalProfile.name}`;
      const hasOverrideShortDesc = Boolean(
        rawOverrides.projects?.overrides?.[p.slug]?.shortDescription?.trim(),
      );
      const metaDescription = hasOverrideShortDesc
        ? p.description
        : projectDescriptions[p.slug] || p.description;
      return {
        outFile: `projects/${p.slug}.html`,
        canonicalPath,
        canonicalUrl,
        title,
        description: metaDescription,
        keywords: [p.title, p.category, ...techs].join(', '),
        ogType: 'article',
        robots: 'index, follow',
        ogImageUrl,
        ogImageAlt,
        siteName,
        crawlableBody: wrapCrawlablePage(
          origin,
          kb,
          `<h1>${escapeHtml(p.title)}</h1>
<p><strong>Author:</strong> ${escapeHtml(personalProfile.name)} | <strong>Status:</strong> ${escapeHtml(p.status)} | <strong>Category:</strong> ${escapeHtml(p.category)}</p>
<p>${escapeHtml(p.description)}</p>
<p><strong>Technologies:</strong> ${escapeHtml(techs.join(', '))}</p>
<p><a href="${escapeAttr(`${origin}/projects`)}">All Projects by ${escapeHtml(personalProfile.name)}</a></p>`,
        ),
        jsonLd: {
          '@context': 'https://schema.org',
          '@graph': [
            personNode,
            websiteNode,
            makeBreadcrumbs([
              { name: 'Home', item: `${origin}/` },
              { name: 'Projects', item: `${origin}/projects` },
              { name: p.title, item: canonicalUrl },
            ]),
            {
              '@type':
                p.status === 'Completed' || Boolean(p.githubUrl)
                  ? 'SoftwareSourceCode'
                  : 'CreativeWork',
              '@id': `${canonicalUrl}#project`,
              name: p.title,
              description: p.description,
              url: canonicalUrl,
              author: { '@id': `${origin}/#person` },
              keywords: techs.join(', '),
              ...((p.status === 'Completed' || Boolean(p.githubUrl)) && techs.length > 0
                ? { programmingLanguage: techs }
                : {}),
              ...(p.githubUrl ? { codeRepository: p.githubUrl } : {}),
              ...(p.liveDemo ? { sameAs: p.liveDemo } : {}),
            },
          ],
        },
      };
    });

  return [...mappedStatic, ...projectRoutes];
}

function main() {
  const origin = resolveConfiguredOrigin();
  const kb = buildEffectiveKnowledgeBase();
  const rawOverrides = loadRawOverrides();
  const seoDescriptions = loadSeoDescriptions();

  const llmsTxt = buildLlmsTxt(origin);
  const llmsFullTxt = buildLlmsFullTxt(origin);

  fs.mkdirSync(PUBLIC_DIR, { recursive: true });
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), llmsTxt, 'utf8');
  fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), llmsFullTxt, 'utf8');

  if (!fs.existsSync(DIST_DIR) || !fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    console.log('[SEO Build] Synced public/llms.txt and public/llms-full.txt (dist/ not present).');
    return;
  }

  fs.writeFileSync(path.join(DIST_DIR, 'llms.txt'), llmsTxt, 'utf8');
  fs.writeFileSync(path.join(DIST_DIR, 'llms-full.txt'), llmsFullTxt, 'utf8');

  const templateHtml = fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8');
  const routeConfigs = buildRouteConfigs(origin, kb, rawOverrides, seoDescriptions);

  for (const route of routeConfigs) {
    const rendered = injectRouteHead(templateHtml, route);
    const outPath = path.resolve(SEO_DIR, route.outFile);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, rendered, 'utf8');
  }

  console.log(
    `[SEO Build] Origin=${origin} | Synced llms.txt & llms-full.txt | Pre-rendered ${routeConfigs.length} SEO HTML shells.`,
  );
}

main();
