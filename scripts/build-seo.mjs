import 'dotenv/config';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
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

function astNodeToJs(node) {
  if (!node) return undefined;
  if (
    ts.isAsExpression(node) ||
    ts.isSatisfiesExpression(node) ||
    ts.isParenthesizedExpression(node) ||
    ts.isTypeAssertionExpression(node)
  ) {
    return astNodeToJs(node.expression);
  }
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  if (ts.isNumericLiteral(node)) {
    return Number(node.text);
  }
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (ts.isPrefixUnaryExpression(node) && node.operator === ts.SyntaxKind.MinusToken) {
    const val = astNodeToJs(node.operand);
    return typeof val === 'number' ? -val : undefined;
  }
  if (ts.isArrayLiteralExpression(node)) {
    return node.elements.map((el) => astNodeToJs(el));
  }
  if (ts.isObjectLiteralExpression(node)) {
    const obj = {};
    for (const prop of node.properties) {
      if (ts.isPropertyAssignment(prop)) {
        const key = ts.isIdentifier(prop.name) || ts.isStringLiteral(prop.name) ? prop.name.text : null;
        if (key !== null) obj[key] = astNodeToJs(prop.initializer);
      }
    }
    return obj;
  }
  return undefined;
}

function extractTsConst(relPath, exportName, fallback = null) {
  try {
    const absPath = path.join(ROOT_DIR, relPath);
    const code = fs.readFileSync(absPath, 'utf8');
    const sf = ts.createSourceFile(absPath, code, ts.ScriptTarget.Latest, true);
    let found = fallback;
    const visit = (node) => {
      if (ts.isVariableDeclaration(node) && ts.isIdentifier(node.name) && node.name.text === exportName && node.initializer) {
        const val = astNodeToJs(node.initializer);
        if (val !== undefined) found = val;
      }
      if (found === fallback) ts.forEachChild(node, visit);
    };
    ts.forEachChild(sf, visit);
    return found;
  } catch {
    return fallback;
  }
}

function resolveFilesLastmod(relPaths) {
  const candidates = [];
  let dirtyFiles = new Set();
  try {
    const dirtyOut = execFileSync('git', ['status', '--porcelain', '--', ...relPaths], {
      cwd: ROOT_DIR,
      encoding: 'utf8',
    });
    dirtyFiles = new Set(
      dirtyOut
        .split(/\r?\n/)
        .map((line) => line.slice(3).trim().replace(/^"|"$/g, ''))
        .filter(Boolean),
    );
  } catch {
    // ignore if git unavailable
  }

  for (const rel of relPaths) {
    const abs = path.join(ROOT_DIR, rel);
    if (dirtyFiles.has(rel) && fs.existsSync(abs)) {
      candidates.push(fs.statSync(abs).mtimeMs);
      continue;
    }
    try {
      const dateStr = execFileSync('git', ['log', '-1', '--format=%cs', '--', rel], {
        cwd: ROOT_DIR,
        encoding: 'utf8',
      }).trim();
      if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) {
        const tsMs = Date.parse(`${dateStr}T00:00:00.000Z`);
        if (Number.isFinite(tsMs)) candidates.push(tsMs);
        continue;
      }
    } catch {
      // ignore git log errors
    }
    if (fs.existsSync(abs)) {
      candidates.push(fs.statSync(abs).mtimeMs);
    }
  }
  if (!candidates.length) return '';
  return new Date(Math.max(...candidates)).toISOString().slice(0, 10);
}

function writeSitemapLastmodManifest(projects) {
  const sharedBuild = ['scripts/build-seo.mjs', 'src/data/seoDescriptions.json'];
  const routeDeps = {
    '/': [...sharedBuild, 'index.html', 'src/pages/Home/HomePage.tsx', 'src/data/profile.ts', 'src/data/projects.ts'],
    '/about': [...sharedBuild, 'src/pages/About/AboutPage.tsx', 'src/data/about.ts', 'src/data/profile.ts'],
    '/projects': [...sharedBuild, 'src/pages/Projects/ProjectsPage.tsx', 'src/data/projects.ts'],
    '/skills': [...sharedBuild, 'src/pages/Skills/SkillsPage.tsx', 'src/data/skills.ts'],
    '/skills/achievements': [...sharedBuild, 'src/pages/Achievements/AchievementsPage.tsx', 'src/data/achievements.ts'],
    '/education': [...sharedBuild, 'src/pages/Education/EducationPage.tsx', 'src/data/education.ts'],
    '/experience': [...sharedBuild, 'src/pages/Experience/ExperiencePage.tsx', 'src/data/experience.ts'],
    '/journey': [...sharedBuild, 'src/pages/Journey/JourneyPage.tsx', 'src/data/journey.ts'],
    '/ask-ai': [...sharedBuild, 'src/pages/AskAI/AskAIPage.tsx', 'src/data/askAI.ts'],
    '/contact': [...sharedBuild, 'src/pages/Contact/ContactPage.tsx', 'src/data/contact.ts', 'src/data/profile.ts'],
  };
  for (const p of projects) {
    if (p.slug) {
      routeDeps[`/projects/${encodeURIComponent(p.slug)}`] = [
        ...sharedBuild,
        'src/pages/Projects/ProjectCaseStudyPage.tsx',
        'src/data/projects.ts',
      ];
    }
  }
  const routes = {};
  for (const [routePath, files] of Object.entries(routeDeps)) {
    const d = resolveFilesLastmod(files);
    if (d) routes[routePath] = d;
  }
  const outPath = path.join(ROOT_DIR, 'server/sitemapLastmod.json');
  fs.writeFileSync(outPath, `${JSON.stringify({ generatedAt: new Date().toISOString(), routes }, null, 2)}\n`, 'utf8');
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

  const richAbout = extractTsConst('src/data/about.ts', 'baseAboutData', {});
  const richEducation = extractTsConst('src/data/education.ts', 'baseEducationData', {});
  const richExperience = extractTsConst('src/data/experience.ts', 'baseExperienceData', {});
  const richJourney = extractTsConst('src/data/journey.ts', 'journeyData', {});
  const richAskAI = extractTsConst('src/data/askAI.ts', 'askAIConfig', {});
  const richProjects = extractTsConst('src/data/projects.ts', 'baseProjectsData', []);
  const richProjectMap = new Map(
    (Array.isArray(richProjects) ? richProjects : []).map((rp) => [rp.slug, rp]),
  );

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
      const completedItems = projects
        .filter((p) => p.status === 'Completed')
        .map(
          (p) =>
            `<li><a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(p.slug)}`)}">${escapeHtml(p.title)}</a> (Completed — ${escapeHtml(p.category)}): ${escapeHtml(p.description)}</li>`,
        );
      const conceptItems = projects
        .filter((p) => p.status !== 'Completed')
        .map(
          (p) =>
            `<li><a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(p.slug)}`)}">${escapeHtml(p.title)}</a> (${escapeHtml(p.status)} — ${escapeHtml(p.category)}): ${escapeHtml(p.description)}</li>`,
        );
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>${escapeHtml(personalProfile.name)}</h1>
<p><strong>${escapeHtml(personalProfile.name)} (${escapeHtml(personalProfile.fullName || 'Shaikh Ajij Rafik')})</strong> — <strong>${escapeHtml(kb.education.degree)} in ${escapeHtml(kb.education.branch)}</strong> at ${escapeHtml(personalProfile.college)} (${escapeHtml(personalProfile.location)}, Expected ${escapeHtml(kb.education.expectedGraduation)}).</p>
<p>${escapeHtml(homeDesc)}</p>
<h2>Focus Areas</h2>
<p>${escapeHtml((personalProfile.careerInterests || []).join(', '))}</p>
<h2>Completed Software &amp; AI/ML Projects</h2>
<ul>${completedItems.join('')}</ul>
${conceptItems.length ? `<h2>Concept &amp; Academic Prototypes</h2>\n<ul>${conceptItems.join('')}</ul>` : ''}
<h2>Explore Portfolio Sections</h2>
<ul>
  <li><a href="${escapeAttr(`${origin}/about`)}">About ${escapeHtml(personalProfile.name)}</a> — Background, engineering approach &amp; verified profiles</li>
  <li><a href="${escapeAttr(`${origin}/projects`)}">All Projects &amp; Comparison Explorer</a> — Filter Completed builds and Concept prototypes</li>
  <li><a href="${escapeAttr(`${origin}/skills`)}">Technical Skills</a> — 48 tracked technologies &amp; frameworks</li>
  <li><a href="${escapeAttr(`${origin}/skills/achievements`)}">Achievements &amp; Certifications</a> — DATA SPRINT 2026 Finalist, HackerRank 5-Star &amp; Coursera</li>
  <li><a href="${escapeAttr(`${origin}/education`)}">Education &amp; Coursework</a> — B.Tech CSE progression at Sanjivani College of Engineering</li>
  <li><a href="${escapeAttr(`${origin}/experience`)}">Experience &amp; Internship Tracker</a> — Practical exposure &amp; active applications</li>
  <li><a href="${escapeAttr(`${origin}/journey`)}">Professional Journey</a> — 7-step learning and milestone timeline</li>
  <li><a href="${escapeAttr(`${origin}/ask-ai`)}">Ask AI Portfolio Assistant</a> — Query verified portfolio knowledge</li>
  <li><a href="${escapeAttr(`${origin}/contact`)}">Contact ${escapeHtml(personalProfile.name)}</a> — Collaboration &amp; internship inquiries</li>
</ul>`,
      );
    } else if (route.canonicalPath === '/about') {
      const aboutLinks = personalProfile.links || {};
      const profileListItems = [
        aboutLinks.github
          ? `<li><a href="${escapeAttr(aboutLinks.github)}" rel="me noopener noreferrer">${escapeHtml(personalProfile.name)} on GitHub</a></li>`
          : '',
        aboutLinks.linkedin
          ? `<li><a href="${escapeAttr(aboutLinks.linkedin)}" rel="me noopener noreferrer">${escapeHtml(personalProfile.name)} on LinkedIn</a></li>`
          : '',
        aboutLinks.unstop
          ? `<li><a href="${escapeAttr(aboutLinks.unstop)}" rel="me noopener noreferrer">${escapeHtml(personalProfile.name)} on Unstop</a></li>`
          : '',
      ].filter(Boolean);
      const introParas = (richAbout.introParagraphs || [])
        .map((para) => `<p>${escapeHtml(para)}</p>`)
        .join('\n');
      const areas = (richAbout.interestAreas || [])
        .map((a) => `<li><strong>${escapeHtml(a.title)}:</strong> ${escapeHtml(a.description)}</li>`)
        .join('');
      const exploring = (richAbout.currentlyExploring || [])
        .map((e) => `<li><strong>${escapeHtml(e.name)}</strong> (${escapeHtml(e.category)}): ${escapeHtml(e.note)}</li>`)
        .join('');
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>About ${escapeHtml(personalProfile.name)}</h1>
${introParas || `<p>${escapeHtml(personalProfile.name)} (${escapeHtml(personalProfile.fullName || 'Shaikh Ajij Rafik')}) is a ${escapeHtml(kb.education.degree)} in ${escapeHtml(kb.education.branch)} student at ${escapeHtml(kb.education.institution)} (${escapeHtml(kb.education.location)}).</p>`}
${areas ? `<h2>What Excites Me</h2><ul>${areas}</ul>` : ''}
${exploring ? `<h2>Currently Exploring</h2><ul>${exploring}</ul>` : ''}
${profileListItems.length ? `<h2>Verified Profiles</h2>\n<ul>\n  ${profileListItems.join('\n  ')}\n</ul>` : ''}
<h2>Explore Portfolio Sections</h2>
<ul>
  <li><a href="${escapeAttr(`${origin}/projects`)}">Projects</a></li>
  <li><a href="${escapeAttr(`${origin}/skills`)}">Technical Skills</a></li>
  <li><a href="${escapeAttr(`${origin}/education`)}">Education</a></li>
  <li><a href="${escapeAttr(`${origin}/experience`)}">Experience</a></li>
  <li><a href="${escapeAttr(`${origin}/journey`)}">Professional Journey</a></li>
  <li><a href="${escapeAttr(`${origin}/contact`)}">Contact</a></li>
</ul>`,
      );
    } else if (route.canonicalPath === '/projects') {
      const completedList = projects
        .filter((p) => p.status === 'Completed')
        .map(
          (p) => `<li><a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(p.slug)}`)}">${escapeHtml(p.title)}</a> — Completed | ${escapeHtml(p.category)} (${escapeHtml((p.technologies || []).join(', '))}): ${escapeHtml(p.description)}</li>`,
        );
      const conceptList = projects
        .filter((p) => p.status !== 'Completed')
        .map(
          (p) => `<li><a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(p.slug)}`)}">${escapeHtml(p.title)}</a> — ${escapeHtml(p.status)} | ${escapeHtml(p.category)} (${escapeHtml((p.technologies || []).join(', '))}): ${escapeHtml(p.description)}</li>`,
        );
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Projects by ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(route.description)}</p>
<h2>Completed Builds</h2>
<ul>${completedList.join('')}</ul>
<h2>Concept &amp; Academic Prototypes</h2>
<ul>${conceptList.join('')}</ul>
<p>Explore <a href="${escapeAttr(`${origin}/skills`)}">Technical Skills</a>, <a href="${escapeAttr(`${origin}/experience`)}">Practical Exposure</a>, or <a href="${escapeAttr(`${origin}/contact`)}">Contact ${escapeHtml(personalProfile.name)}</a>.</p>`,
      );
    } else if (route.canonicalPath === '/skills') {
      const tsData = kb.technicalSkills;
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Technical Skills — ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(route.description)}</p>
<ul>
  <li><strong>Programming Languages:</strong> ${escapeHtml(tsData.programmingLanguages.join(', '))}</li>
  <li><strong>Frontend Development:</strong> ${escapeHtml(tsData.frontendDevelopment.join(', '))}</li>
  <li><strong>Backend Development:</strong> ${escapeHtml(tsData.backendDevelopment.join(', '))}</li>
  <li><strong>Databases:</strong> ${escapeHtml(tsData.databases.join(', '))}</li>
  <li><strong>Data Analytics:</strong> ${escapeHtml(tsData.dataAnalytics.join(', '))}</li>
  <li><strong>AI &amp; Machine Learning:</strong> ${escapeHtml(tsData.aiAndMachineLearning.join(', '))}</li>
  <li><strong>Cloud &amp; DevOps:</strong> ${escapeHtml(tsData.cloudAndDevOps.join(', '))}</li>
  <li><strong>Tools:</strong> ${escapeHtml(tsData.developmentTools.join(', '))}</li>
</ul>
<h2>Applied in Projects</h2>
<ul>
  <li><a href="${escapeAttr(`${origin}/projects/vyapaar-insights`)}">Vyapaar Insights</a> — Python, Machine Learning &amp; Data Analysis</li>
  <li><a href="${escapeAttr(`${origin}/projects/eurekax-local-llm-assistant`)}">EurekaX – Local LLM Assistant</a> — Python, FastAPI, Next.js, LangGraph &amp; Qdrant</li>
  <li><a href="${escapeAttr(`${origin}/projects/movie-analytics-dashboard`)}">Movie Analytics Dashboard</a> — Power BI &amp; Visual Analytics</li>
  <li><a href="${escapeAttr(`${origin}/projects/travel-itinerary-planner`)}">Travel Itinerary Planner</a> — Python &amp; Geolocation</li>
  <li><a href="${escapeAttr(`${origin}/projects/mentor-connect-app`)}">Mentor Connect App</a> — Full-Stack Web &amp; Database Design</li>
  <li><a href="${escapeAttr(`${origin}/projects/air-pollution-micro-monitoring-network`)}">Air Pollution Micro-Monitoring Network</a> — IoT Telemetry &amp; REST APIs</li>
</ul>
<p>See verified credentials on <a href="${escapeAttr(`${origin}/skills/achievements`)}">Achievements &amp; Certifications</a> or browse <a href="${escapeAttr(`${origin}/projects`)}">All Projects</a>.</p>`,
      );
    } else if (route.canonicalPath === '/skills/achievements') {
      const items = [
        ...kb.achievementsAndCertifications.verifiedAchievements.map(
          (a) => `<li><strong>${escapeHtml(a.title)}</strong>${a.description ? `: ${escapeHtml(a.description)}` : ''}${a.url ? ` (<a href="${escapeAttr(a.url)}" rel="me noopener noreferrer">Profile Verification</a>)` : ''}</li>`,
        ),
        ...kb.achievementsAndCertifications.verifiedCertifications.map(
          (c) => `<li><strong>${escapeHtml(c.title)}</strong> — ${escapeHtml(c.issuer)}</li>`,
        ),
      ];
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Achievements &amp; Certifications — ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(route.description)}</p>
<ul>${items.join('')}</ul>
<p>Related pages: <a href="${escapeAttr(`${origin}/skills`)}">Technical Skills</a> · <a href="${escapeAttr(`${origin}/education`)}">Education</a> · <a href="${escapeAttr(`${origin}/projects`)}">Projects</a></p>`,
      );
    } else if (route.canonicalPath === '/education') {
      const progression = (richEducation.academicProgression || [])
        .map((st) => `<li><strong>${escapeHtml(st.stage)} (${escapeHtml(st.status)}):</strong> ${escapeHtml(st.description)}</li>`)
        .join('');
      const prior = (richEducation.priorQualifications || [])
        .map((q) => `<li><strong>${escapeHtml(q.title)}</strong> (${escapeHtml(q.status)}): ${escapeHtml(q.score || '')}</li>`)
        .join('');
      const beyond = (richEducation.beyondAcademicsTopics || [])
        .map((b) => `<li><strong>${escapeHtml(b.title)}</strong> (${escapeHtml(b.status)}): ${escapeHtml(b.summary)}</li>`)
        .join('');
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Education — ${escapeHtml(personalProfile.name)}</h1>
<p><strong>${escapeHtml(kb.education.degree)} in ${escapeHtml(kb.education.branch)}</strong> at ${escapeHtml(kb.education.institution)}, ${escapeHtml(kb.education.location)} (Expected Graduation: ${escapeHtml(kb.education.expectedGraduation)}). ${escapeHtml(kb.education.academicPerformance)}.</p>
<p>${escapeHtml(richEducation.mainProfile?.description || '')}</p>
${progression ? `<h2>Academic Progression</h2><ul>${progression}</ul>` : ''}
${prior ? `<h2>Prior Qualifications</h2><ul>${prior}</ul>` : ''}
<h2>Relevant Coursework</h2>
<p>${escapeHtml(kb.education.relevantCoursework.join(', '))}</p>
${beyond ? `<h2>Learning Beyond Academics</h2><ul>${beyond}</ul>` : ''}
<p>Continue exploring: <a href="${escapeAttr(`${origin}/skills`)}">Technical Skills</a> · <a href="${escapeAttr(`${origin}/skills/achievements`)}">Achievements</a> · <a href="${escapeAttr(`${origin}/projects`)}">Projects</a></p>`,
      );
    } else if (route.canonicalPath === '/experience') {
      const exposureItems = (richExperience.technicalExposure || [])
        .map(
          (area) =>
            `<li><strong>${escapeHtml(area.title)} (${escapeHtml(area.categoryLabel)}):</strong> ${(area.technologies || []).map(escapeHtml).join(', ')} — <a href="${escapeAttr(`${origin}${area.linkTo}`)}">${escapeHtml(area.linkLabel)}</a></li>`,
        )
        .join('');
      const growthItems = (richExperience.growthThemes || [])
        .map((g) => `<li><strong>${escapeHtml(g.title)}:</strong> ${escapeHtml(g.note)}</li>`)
        .join('');
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Experience — ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(kb.experience.policyNote)}</p>
<h2>Internship Applications in Progress</h2>
<ul>${kb.experience.internshipApplicationsInProgress.map((item) => `<li>${escapeHtml(typeof item === 'string' ? item : item.role || '')}</li>`).join('')}</ul>
${exposureItems ? `<h2>Practical Technical Exposure</h2><ul>${exposureItems}</ul>` : ''}
${growthItems ? `<h2>Growing Through Experience</h2><ul>${growthItems}</ul>` : ''}
<p>Explore <a href="${escapeAttr(`${origin}/projects`)}">Projects</a>, <a href="${escapeAttr(`${origin}/skills`)}">Technical Skills</a>, <a href="${escapeAttr(`${origin}/education`)}">Education</a>, or <a href="${escapeAttr(`${origin}/contact`)}">Contact for Internships</a>.</p>`,
      );
    } else if (route.canonicalPath === '/journey') {
      const milestoneItems = (richJourney.milestones || [])
        .map((m) => {
          const links = [
            ...(m.relatedProjects || []).map(
              (rp) => `<a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(rp.slug)}`)}">${escapeHtml(rp.title)}</a>`,
            ),
            m.internalRoute?.to ? `<a href="${escapeAttr(`${origin}${m.internalRoute.to}`)}">${escapeHtml(m.internalRoute.label)}</a>` : '',
          ].filter(Boolean);
          return `<li><strong>Step ${escapeHtml(m.stepNumber)} — ${escapeHtml(m.title)}:</strong> ${escapeHtml(m.expandedDescription || m.shortDescription)}${links.length ? ` (${links.join(' · ')})` : ''}</li>`;
        })
        .join('');
      const focusItems = (richJourney.futureDirection?.focusAreas || [])
        .map((f) => `<li><strong>${escapeHtml(f.title)}:</strong> ${escapeHtml(f.subtitle)}</li>`)
        .join('');
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Professional Journey — ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(route.description)}</p>
<h2>Learning &amp; Project Milestones</h2>
<ul>${milestoneItems}</ul>
${focusItems ? `<h2>What's Next</h2><ul>${focusItems}</ul>` : ''}
<p>Related: <a href="${escapeAttr(`${origin}/projects`)}">Projects</a> · <a href="${escapeAttr(`${origin}/skills/achievements`)}">DATA SPRINT 2026 Achievement</a> · <a href="${escapeAttr(`${origin}/contact`)}">Contact</a></p>`,
      );
    } else if (route.canonicalPath === '/ask-ai') {
      const sampleQs = (richAskAI.sidebarQuickQuestions || []).map((q) => `<li>${escapeHtml(q)}</li>`).join('');
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Ask AI About ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(route.description)}</p>
<p>This interactive assistant answers recruiter, engineering, and project questions using strictly verified portfolio facts without fabricating experience or metrics.</p>
${sampleQs ? `<h2>Example Topics &amp; Questions</h2><ul>${sampleQs}</ul>` : ''}
<h2>Direct Portfolio References</h2>
<ul>
  <li><a href="${escapeAttr(`${origin}/about`)}">About ${escapeHtml(personalProfile.name)}</a></li>
  <li><a href="${escapeAttr(`${origin}/projects`)}">Projects &amp; Architecture Case Studies</a></li>
  <li><a href="${escapeAttr(`${origin}/skills`)}">Technical Skills Directory</a></li>
  <li><a href="${escapeAttr(`${origin}/education`)}">Academic Background</a></li>
  <li><a href="${escapeAttr(`${origin}/experience`)}">Internship &amp; Practical Exposure</a></li>
  <li><a href="${escapeAttr(`${origin}/contact`)}">Contact Form &amp; Direct Links</a></li>
</ul>`,
      );
    } else if (route.canonicalPath === '/contact') {
      const links = personalProfile.links || {};
      const channels = [
        links.github ? `<li><a href="${escapeAttr(links.github)}" rel="me noopener noreferrer">GitHub (${escapeHtml(links.github)})</a></li>` : '',
        links.linkedin ? `<li><a href="${escapeAttr(links.linkedin)}" rel="me noopener noreferrer">LinkedIn (${escapeHtml(links.linkedin)})</a></li>` : '',
        links.unstop ? `<li><a href="${escapeAttr(links.unstop)}" rel="me noopener noreferrer">Unstop (${escapeHtml(links.unstop)})</a></li>` : '',
        personalProfile.email ? `<li>Email: <a href="mailto:${escapeAttr(personalProfile.email)}">${escapeHtml(personalProfile.email)}</a></li>` : '',
      ].filter(Boolean);
      crawlableBody = wrapCrawlablePage(
        origin,
        kb,
        `<h1>Let's Connect — ${escapeHtml(personalProfile.name)}</h1>
<p>${escapeHtml(route.description)}</p>
<p>Based in ${escapeHtml(personalProfile.location)} · ${escapeHtml(kb.education.degree)} in ${escapeHtml(kb.education.branch)} at ${escapeHtml(kb.education.institution)}.</p>
<h2>Direct Profiles &amp; Channels</h2>
<ul>${channels.join('')}</ul>
<h2>Topics I Enjoy Discussing</h2>
<ul>
  <li>Data Analytics, SQL &amp; Power BI visualization projects</li>
  <li>Applied Machine Learning &amp; Local LLM / RAG systems</li>
  <li>Full-Stack Software Development (React, TypeScript, FastAPI, Express)</li>
  <li>Internship opportunities &amp; hackathon collaborations</li>
</ul>
<p>Review my <a href="${escapeAttr(`${origin}/projects`)}">Projects</a>, <a href="${escapeAttr(`${origin}/about`)}">About page</a>, or <a href="${escapeAttr(`${origin}/experience`)}">Experience status</a>.</p>`,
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
    .map((p, idx, arr) => {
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
      const rich = richProjectMap.get(p.slug);
      const cs = rich?.caseStudy;
      const details = rich?.details;
      const prevProj = arr[idx > 0 ? idx - 1 : arr.length - 1];
      const nextProj = arr[idx < arr.length - 1 ? idx + 1 : 0];
      const relatedSlugs = (cs?.relatedSlugs || []).filter((s) => s !== p.slug && richProjectMap.has(s));
      const relatedItems = relatedSlugs
        .map((relSlug) => projects.find((cand) => cand.slug === relSlug))
        .filter(Boolean)
        .map(
          (rel) =>
            `<li><a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(rel.slug)}`)}">${escapeHtml(rel.title)}</a> (${escapeHtml(rel.status)} — ${escapeHtml(rel.category)})</li>`,
        );

      const caseStudySections = [];
      if (cs?.overview || details?.overview) {
        caseStudySections.push(
          `<h2>Project Overview</h2>
<p>${escapeHtml(cs?.overview?.whatItIs || details?.overview || p.description)}</p>
${cs?.overview?.whyCreated ? `<p><strong>Purpose:</strong> ${escapeHtml(cs.overview.whyCreated)} <strong>Intended Users:</strong> ${escapeHtml(cs.overview.intendedUsers || '')}</p>` : ''}`,
        );
      }
      if (cs?.problem || details?.problemStatement) {
        caseStudySections.push(
          `<h2>Problem Statement</h2>
<p>${escapeHtml(cs?.problem?.existingChallenge || details?.problemStatement || '')}</p>
${cs?.problem?.userDifficulties ? `<p>${escapeHtml(cs.problem.userDifficulties)} ${escapeHtml(cs.problem.existingLimitations || '')}</p>` : ''}`,
        );
      }
      if (cs?.solution || details?.proposedSolution) {
        const wf = (cs?.solution?.mainWorkflow || [])
          .map((step) => `<li>${escapeHtml(step)}</li>`)
          .join('');
        const feats = (cs?.solution?.implementedFeatures?.length ? cs.solution.implementedFeatures : cs?.solution?.plannedFeatures || [])
          .map((feat) => `<li>${escapeHtml(feat)}</li>`)
          .join('');
        const featHeading = cs?.solution?.implementedFeatures?.length ? 'Implemented Capabilities' : 'Planned Capabilities (Concept Scope)';
        caseStudySections.push(
          `<h2>Solution &amp; Architecture Workflow</h2>
<p>${escapeHtml(cs?.solution?.proposedApproach || details?.proposedSolution || '')}</p>
${cs?.architecture?.summary ? `<p><strong>Architecture Pipeline:</strong> ${escapeHtml(cs.architecture.summary)}</p>` : ''}
${wf ? `<ol>${wf}</ol>` : ''}
${feats ? `<h3>${featHeading}</h3><ul>${feats}</ul>` : ''}`,
        );
      }
      if (cs?.features?.length) {
        caseStudySections.push(
          `<h2>Key Features</h2>
<ul>${cs.features.map((f) => `<li><strong>${escapeHtml(f.title)}:</strong> ${escapeHtml(f.description)}</li>`).join('')}</ul>`,
        );
      }
      if (cs?.challengesAndLearnings) {
        const cl = [
          ...(cs.challengesAndLearnings.challenges || []).map((c) => `<li><strong>Challenge:</strong> ${escapeHtml(c)}</li>`),
          ...(cs.challengesAndLearnings.solutions || []).map((s) => `<li><strong>Approach:</strong> ${escapeHtml(s)}</li>`),
          ...(cs.challengesAndLearnings.keyLearnings || []).map((l) => `<li><strong>Key Learning:</strong> ${escapeHtml(l)}</li>`),
        ].join('');
        if (cl) {
          caseStudySections.push(`<h2>Engineering Challenges &amp; Learnings</h2><ul>${cl}</ul>`);
        }
      }

      const navLinks = [
        ...relatedItems,
        prevProj && prevProj.slug !== p.slug
          ? `<li>Previous Project: <a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(prevProj.slug)}`)}">${escapeHtml(prevProj.title)}</a></li>`
          : '',
        nextProj && nextProj.slug !== p.slug && nextProj.slug !== prevProj?.slug
          ? `<li>Next Project: <a href="${escapeAttr(`${origin}/projects/${encodeURIComponent(nextProj.slug)}`)}">${escapeHtml(nextProj.title)}</a></li>`
          : '',
        `<li><a href="${escapeAttr(`${origin}/projects`)}">All Projects by ${escapeHtml(personalProfile.name)}</a></li>`,
      ].filter(Boolean);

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
<p><strong>Author:</strong> ${escapeHtml(personalProfile.name)} (${escapeHtml(personalProfile.fullName || 'Shaikh Ajij Rafik')}) | <strong>Status:</strong> ${escapeHtml(p.status)} | <strong>Category:</strong> ${escapeHtml(p.category)}</p>
<p>${escapeHtml(p.description)}</p>
<p><strong>Technologies:</strong> ${escapeHtml(techs.join(', '))}</p>
${caseStudySections.join('\n')}
<h2>Related Projects &amp; Navigation</h2>
<ul>${navLinks.join('')}</ul>`,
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

  writeSitemapLastmodManifest(kb.projects || []);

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
