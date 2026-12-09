# Ajij Shaikh Developer Portfolio — Complete Project Overview, Architecture & Admin Guide

## 1. Executive Summary

A production-hardened, full-stack developer portfolio and GitHub-backed micro-CMS engineered for **Ajij Shaikh (Shaikh Ajij Rafik)** (B.Tech Computer Engineering student at Sanjivani College of Engineering, Kopargaon, Expected Graduation: 2028) designed to run at **\$0/month on Vercel Hobby**.

- **Live Production URL:** https://ajij-shaikh-portfolio.vercel.app
- **GitHub Repository (`main`):** https://github.com/Ajijars/Ajij-Portfolio
- **Tech Stack:** React 19 + TypeScript 5.7 + Vite 6 + Tailwind CSS v4 + React Router v7 + Framer Motion + GSAP + Node.js + Express 4 + Vercel Serverless (`api/index.js`) + GitHub Contents API + Gemini/OpenAI/Groq AI SSE + Resend/Webhook Contact Delivery.
- **Visual Language:** Minimalist layout paired with an Emerald Glassmorphism design system (`tokens.css` & `global.css`), animated ambient SVG blobs, multi-variant flowing SVG wave dividers, reduced-motion awareness, and persistent Light/Dark theming.

---

## 2. System Architecture & Vercel Hobby Request Flow

```mermaid
flowchart TB
  Visitor["Public Visitor / Recruiter Browser"]
  Admin["Portfolio Owner Browser (/admin)"]

  subgraph VercelCDN["Vercel Edge Network & Static CDN (vercel.json)"]
    Headers["CDN Security Headers\n(SAMEORIGIN, nosniff, Referrer-Policy,\nPermissions-Policy, /admin noindex)"]
    Assets["Vite Code-Split Static Assets\n(index.html, JS chunks, ajij-portrait.jpg,\nAjij-Shaikh-Resume.pdf, /certificates/*)"]
  end

  subgraph ServerlessAPI["Vercel Serverless Function (api/index.js -> Express 4)"]
    APISec["API Security Headers (DENY) +\nTailored JSON Parsers (32kb / 512kb / 4mb)"]
    subgraph AdminRouter["/api/admin/* (server/adminRoutes.js)"]
      Auth["scrypt + timingSafeEqual\nHMAC-SHA256 Cookie (HttpOnly, SameSite=Lax)\nIP Lockout (5 fails/15m)"]
      CSRF["verifyAdminCsrf\n(Sec-Fetch-Site, Origin/Referer, X-Admin-Action: 1)"]
      Sanitize["deepSanitizeOverrides + Magic-Byte Validators\n(PDF, JPG, PNG, WebP; SVG Blocked)"]
    end
    AI["POST /api/ai/chat (SSE Streaming)\nserver/knowledgeBase.js + overrides.json"]
    Contact["POST /api/contact\nResend / Webhook (10 req/15m, 60s Dedupe)"]
    Sitemap["GET /sitemap.xml, /llms.txt,\n/llms-full.txt & GET /api/health"]
  end

  GitHub["GitHub Contents API\n(Ajijars/Ajij-Portfolio @ main)"]
  LLM["Gemini / OpenAI / Groq API"]
  Mailer["Resend / Webhook Endpoint"]

  Visitor -->|HTTPS| Headers --> Assets
  Visitor -->|POST SSE| APISec --> AI --> LLM
  Visitor -->|POST JSON| APISec --> Contact --> Mailer
  Admin -->|Admin API + X-Admin-Action: 1| APISec --> CSRF --> Auth --> Sanitize --> GitHub
  GitHub -->|Auto-Rebuild ~20-45s| VercelCDN
```

### Key Architectural Decisions (`\$0` Vercel Hobby Compatible)
- **Single Unified Express Function (`api/index.js`):** All API endpoints, `/sitemap.xml`, `/llms.txt`, and `/llms-full.txt` route through `api/index.js`, preserving consistent behavior locally (`npm run server`) and in serverless production. Unknown `/api/*` paths return JSON `404 { errorCode: 'NOT_FOUND' }` before Vercel Edge CDN SEO shells and the catch-all `/(.*) -> /index.html` rewrite.
- **Git-as-Database + CDN Assets (`src/data/overrides.json` + `public/*`):** Serverless functions cannot persist writes to local disk, so `/admin` commits structured JSON and binary assets directly to GitHub (`main`), triggering Vercel's free rebuild (~20–45 seconds) and serving static files globally via Vercel CDN.
- **Why GitHub Contents API vs. Vercel Blob for Photos:** Client-side HTML5 `<canvas>` crops portraits to `800×800` JPEG (~`80–160 KB`) before upload, comfortably below Vercel Serverless Functions' `4.5 MB` payload ceiling. This requires zero extra storage accounts, keeps full Git rollback history, and cache-busts immediately with `?v=<timestamp>`.

---

## 3. Technology Stack & NPM Scripts

| Layer | Technologies & Versions (`package.json`) |
| :--- | :--- |
| **Frontend Core** | React `^19.0.0`, React DOM `^19.0.0`, React Router DOM `^7.2.0`, TypeScript `~5.7.2` |
| **Build & Styling** | Vite `^6.2.0`, `@vitejs/plugin-react` `^4.3.4`, `@tailwindcss/vite` `^4.0.9`, Tailwind CSS `^4.0.9` |
| **Motion & UI** | Framer Motion `^12.4.7`, GSAP `^3.12.7`, Lucide React `^0.475.0` |
| **Backend & Security** | Express `^4.21.2`, `dotenv` `^16.4.7`, Node built-ins (`node:crypto`, `node:fs`, `node:path`, `node:url`) |
| **Hosting & CMS** | Vercel (Static CDN + Serverless Function) & GitHub REST Contents API |

### NPM Scripts
- `npm run dev` — Starts Vite dev server with `/api` proxy to `http://127.0.0.1:3001`
- `npm run server` — Starts Express API server (`node server/index.js`)
- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`)
- `npm run build` — Production TypeScript, Vite bundle (`dist/`), plus `scripts/build-seo.mjs` (syncs `llms.txt`/`llms-full.txt` and pre-renders per-route SEO/Open Graph/JSON-LD HTML shells into `dist/_seo/`)
- `npm run hash-password` — CLI generator for salted `scrypt` `ADMIN_PASSWORD_HASH`
- `npm run indexnow` — Submits changed indexable sitemap URLs to IndexNow (`--dry-run` / `--force` supported)

---

## 4. Directory & Module Inventory

### Root Config & Entrypoints
- `README.md` — GitHub repository overview (Ajij Shaikh profile, education, technical skills, featured projects, achievements, official links)
- `index.html` — Default SEO, Open Graph, Twitter Card meta, canonical link, `llms.txt` discovery hint, favicon, Google Fonts (`Plus Jakarta Sans`, `Inter`, `Manrope`, `JetBrains Mono`)
- `vercel.json` — Production rewrites (`/api/(.*)`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, optional `INDEXNOW_KEY` `*.txt` -> `/api/index.js`, per-route SEO shells `/_seo/*.html`, `/(.*)` -> `/index.html`) + CDN security headers (`X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `/admin` & `/_seo/*` `X-Robots-Tag: noindex, nofollow`)
- `api/index.js` — Vercel Serverless entrypoint exporting Express `app`
- `scripts/` — `hash-password.mjs` (`scrypt` hashes), `build-seo.mjs` (`llms.txt` / `llms-full.txt` sync + per-route HTML metadata/JSON-LD pre-renderer), `submit-indexnow.mjs` (sitemap-aware IndexNow submitter with `.indexnow-cache.json` dedupe)
- `.env.example` & `.gitignore` — Clean env template; `.env`, `.env.*`, and `.indexnow-cache.json` excluded from Git

### Public Assets (`public/`)
- `public/favicon.svg`, `public/og-image.png` (`1200×630` dark-emerald Open Graph preview banner), `public/robots.txt` (`Allow: /`, `Disallow: /admin`, `Disallow: /api/`, absolute sitemap URL), `public/googleb27369d9d97e146c.html` (Google Search Console verification), `public/eb0515e9c2a1dd5cdea5176050ea5eda.txt` (IndexNow verification key), `public/llms.txt` & `public/llms-full.txt` (synced AI discovery guides), `public/assets/Ajij-Shaikh-Resume.pdf`, plus `public/assets/ajij-portrait.<ext>`, `public/assets/ajij-portrait-cutout.png`, and `public/certificates/*`.

### Backend (`server/`)
- `server/index.js` — Security headers, configurable `SITE_URL` canonical origin resolver, dynamic `INDEXNOW_KEY` verification handler, `/api/ai/*` SSE proxy (`25s` timeout, explicit/inferred provider config), `/api/contact/*` mailer (`http(s):`-validated webhook + bounded `recentContactHashes` FIFO cache), `/api/health`, dynamic `/llms.txt` & `/llms-full.txt`, sanitized XML `/sitemap.xml` (`lastmod`, `changefreq`, `priority`, 19 canonical URLs), local `_seo/*.html` resolver, JSON `404` API handler.
- `server/adminRoutes.js` — Hardened `/api/admin` router with null-prototype `decodeURIComponent`-safe `parseCookies`, normalized `x-forwarded-host` `verifyAdminCsrf` (`Sec-Fetch-Site` + `Origin`/`Referer` + `X-Admin-Action: 1`), `scrypt`/`timingSafeEqual` login + 5-fail/15m IP lockout, `deepSanitizeOverrides`, strict base64 & magic-byte asset validators (`/upload-resume`, `/upload-photo`, `/upload-certificate`), `DELETE /photo`, `GET /diagnostics`, and `15s`-timeout GitHub API helper.
- `server/knowledgeBase.js` — Grounded AI portfolio knowledge base & `buildLlmsTxt`/`buildLlmsFullTxt` generators dynamically merging `src/data/overrides.json` (profile, education, projects including `githubUrl` overrides, skills, achievements, verified vs. application experience separation) with strict zero-fabrication prompt rules.

### Frontend Architecture (`src/`)
- **Core, Config & Hooks:** `config/site.ts` (`SITE_URL` canonical & path normalization), `App.tsx` (`ErrorBoundary`, `MotionConfig reducedMotion="user"`, `ThemeProvider`, `UIProvider`, `RouteMeta`, `GoogleAnalytics`, skip link, lazy routes), `hooks/useDialogA11y.ts` (modal focus trapping, `Escape` handling, and trigger focus restoration).
- **UI, Analytics & Visuals (`src/components/`):** `Analytics/GoogleAnalytics.tsx` (env-gated GA4 React Router tracker), `SEO/RouteMeta.tsx` (per-route `<title>`, description, keywords, canonicals, Open Graph, Twitter Cards, and Schema.org `@graph` JSON-LD `Person` / `WebSite` / `ProfilePage` / `BreadcrumbList` / `SoftwareSourceCode`), `Navbar.tsx`, `Footer.tsx`, `CommandPalette.tsx` (`Ctrl+K`), `Chat/SafeMarkdown.tsx`, `Modals/` (`ActionModals.tsx`, `ProjectDetailsModal.tsx`, `CertificateViewerModal.tsx`, `SkillDetailsModal.tsx`), `Visuals/` (`HeroOrganicBackdrop.tsx`, `OrganicBlobPortrait.tsx` with eager/high-priority LCP image attributes, `PortraitOrAbstractFrame.tsx`, `ProjectThumbnails.tsx`, `SkillIcon.tsx`).
- **Data (`src/data/`):** `overrides.json` + `overrides.ts` (`sanitizeHref`, `orderByList`, typed override helpers), `profile.ts`, `about.ts`, `projects.ts` (`9` projects), `skills.ts` (`48` skills across `8` categories), `achievements.ts` (`8` credentials/achievements), `education.ts`, `experience.ts` (verified roles separated strictly from `3` tracked applications), `journey.ts`, `navigation.ts`, `askAI.ts`, `contact.ts`.
- **Pages (`src/pages/`):** 13 lazy-loaded pages — `Home`, `About`, `Projects`, `ProjectCaseStudy`, `Skills`, `Achievements`, `Education`, `Experience`, `Journey`, `AskAI` (with `AbortController` **Stop** stream cancellation), `Contact`, `NotFound`, and the modular **12-Tab `/admin` CMS** (`AdminPage.tsx`, `AdminLoginCard.tsx`, `PhotoManagerCard.tsx`, `AdminSectionsA.tsx`, `AdminSectionsB.tsx`, `AdminSectionsC.tsx`, `AdminPrimitives.tsx`, `types.ts`).

---

## 5. Portfolio Admin CMS & Profile Photo Guide (`/admin`)

Access `/admin` via the discreet **`Admin`** link in the footer (`noindex, nofollow`). After 5 failed login attempts in 15 minutes from one IP, login is paused (`429 RATE_LIMITED`). Signed `HttpOnly` sessions last **24 hours**.

### Updating Your Profile Photo (`Profile & Photo` Tab)
1. Sign in to `/admin` and select **`Profile & Photo`**.
2. Click **`Choose Photo`** (or **`Replace Photo`**) and pick a **JPG, PNG, or WebP** file (`<= 10 MB`; SVG is blocked for XSS safety).
3. **Drag** inside the square frame or adjust **Zoom (`1.00×–2.20×`)**, **Horizontal (X%)**, and **Vertical (Y%)** sliders while inspecting the live **Desktop Hero Preview** and **Mobile & About Frame** cards side by side.
4. Click **`Upload & Publish Photo`**. The browser compresses to `800×800` JPEG (~`80–160 KB`), the backend verifies binary magic bytes, commits `public/assets/ajij-portrait.<ext>` + `src/data/overrides.json` to GitHub, and Vercel deploys the update in ~20–45 seconds.
5. **Restoring Abstract Canvas:** Click **`Remove Photo` → `Confirm Remove?`** to remove portrait assets from GitHub and revert cleanly to the interactive code card.

### All 12 CMS Tabs
- **Overview:** Counts of Projects, Skills, Achievements, Experience records, Portrait mode, and platform posture.
- **Profile & Photo:** Portrait Crop/Upload manager + Name, Headline, Degree, College, Location, Floating Badge, Animated Roles, Focus Tracks.
- **About:** Hero subtitle, Intro heading/paragraphs, 4 Info Cards, 4 Mindset Pillars, `Outside the Editor`, Closing CTA.
- **Projects:** Full CRUD + Case Study fields (problem, solution, features, architecture) + Up/Down Reorder + Duplicate slug validation + Delete/Hide confirmation.
- **Skills:** Full CRUD + Up/Down Reorder + Qualitative stage labels (no fake percentages) + Delete/Hide confirmation.
- **Achievements:** Full CRUD + **Direct Certificate Upload (`PDF`/`JPG`/`PNG`/`WebP`, <=2 MB)** + Reorder + Delete/Hide confirmation.
- **Education:** Degree details, B.Tech Year Progression (`First/Second/Third Year`), Prior Qualifications (`12th`/`10th`), Interests.
- **Experience:** Strict two-tier separation: **Verified Roles & Completed Internships** vs **Internship Applications & Onboarding Tracker** (`Application in Progress`, `Offer Received`, etc.).
- **Resume:** Embedded live PDF preview frame + `%PDF-` validated replacement uploader (`<= 2.5 MB`).
- **Contact & Links:** Public email, GitHub, LinkedIn, HackerRank, Unstop, YouTube, Contact closing banner.
- **Site Settings:** Customizable Home tab title, default SEO description, Footer tagline, Default Light/Dark visitor theme.
- **Security & Health:** Real-time non-secret diagnostics (`scrypt`, session/CSRF checks, runtime, AI/Contact integration flags, asset sizes) + Raw `overrides.json` editor/reset.

**Publishing Controls:** Top toolbar provides an **Unsaved draft edits** indicator, **Preview Draft** JSON dialog, **Discard Draft** confirmation, **Download JSON** fallback, and **Save & Publish to GitHub**.

---

## 6. Security Posture & API Endpoint Specification

### Security Hardening Summary
- **Authentication & Sessions:** 16-byte salted `scrypt` (`ADMIN_PASSWORD_HASH`) + `crypto.timingSafeEqual`, `24h` HMAC-SHA256 `HttpOnly` `SameSite=Lax` cookie (`Secure` on HTTPS), malformed cookie DoS resilience (`Object.create(null)` + `try/catch`).
- **CSRF Protection:** `verifyAdminCsrf` enforces `Sec-Fetch-Site` check, `Origin`/`Referer` host match, and required `X-Admin-Action: 1` header on every mutating admin request.
- **XSS & Injection Defense:** `SafeMarkdown` strips raw HTML/unsafe links; server `deepSanitizeOverrides` & client `sanitizeHref` block `javascript:` / `data:` URLs across all link fields (`github`, `linkedin`, `youtube`, `institutionLogoUrl`, etc.) and strip `__proto__` / `constructor` / `prototype`. Zero `dangerouslySetInnerHTML` in codebase.
- **Upload Safety:** Strict base64 format check + magic-byte verification for PDF (`%PDF-`), JPEG (`FF D8 FF`), PNG, WebP (SVG blocked); slugged filenames under `public/certificates/`.
- **Supply Chain:** `npm audit --json` verified **0 vulnerabilities** across 243 packages.

### Backend API Endpoints
| Method & Path | Purpose | Limits & Protection |
| :--- | :--- | :--- |
| `GET /api/health` | Service health probe | Non-secret status + integration booleans |
| `GET /api/ai/status` & `POST /api/ai/chat` | Grounded AI SSE stream | `32kb` JSON, `1200` char max, `20` req/min/IP, `25s` abort timeout |
| `GET /api/contact/status` & `POST /api/contact` | Resend / webhook contact mailer | `32kb` JSON, `<`/`>` sanitized, `10` req/15m/IP, `60s` dedupe |
| `GET /api/admin/status` & `GET /api/admin/diagnostics` | Auth/CSRF/system health flags | Non-secret diagnostics (`/diagnostics` requires session) |
| `POST /api/admin/login` & `POST /api/admin/logout` | Session sign-in/out | `verifyAdminCsrf`, `16kb` JSON, `5` fails/15m lockout |
| `GET/PUT /api/admin/content` | Read/publish `overrides.json` | Auth + `verifyAdminCsrf` + `deepSanitizeOverrides` + `512kb` JSON |
| `POST /api/admin/upload-resume` | Replace `Ajij-Shaikh-Resume.pdf` | Auth + `verifyAdminCsrf` + `4mb` JSON (`%PDF-` <= `2.5 MB`) |
| `POST /api/admin/upload-photo` & `DELETE /api/admin/photo` | Upload/remove `ajij-portrait.<ext>` | Auth + `verifyAdminCsrf` + `3mb` JSON (JPG/PNG/WebP <= `1.5 MB`) |
| `POST /api/admin/upload-certificate` | Upload cert to `public/certificates/` | Auth + `verifyAdminCsrf` + `4mb` JSON (PDF/Image <= `2.0 MB`) |
| `GET /sitemap.xml`, `/llms.txt`, `/llms-full.txt` | Dynamic XML sitemap & LLM context files | Canonical `SITE_URL`-aware output (`application/xml` & `text/plain`) |

### SEO, Bing Webmaster Tools, IndexNow & GA4 Setup
- **Google Search Console:** Verified via `public/googleb27369d9d97e146c.html`; sitemap `https://ajij-shaikh-portfolio.vercel.app/sitemap.xml` serves `19` canonical URLs.
- **Bing Webmaster Tools:** Use **Import from Google Search Console** (zero additional tokens needed), or upload `BingSiteAuth.xml` / add `<meta name="msvalidate.01">` cleanly if manual verification is chosen; submit `/sitemap.xml`.
- **IndexNow:** Public key verification file in `public/eb0515e9c2a1dd5cdea5176050ea5eda.txt` (`HTTP 200`). After production deploy, run `npm run indexnow` (supports `--dry-run` / `--force`). Key rotation via Vercel `INDEXNOW_KEY` env var is also handled dynamically by `server/index.js`.
- **Google Analytics 4:** Set `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in Vercel when ready (`src/components/Analytics/GoogleAnalytics.tsx` loads zero scripts when unset and deduplicates SPA navigation events).
- **Custom Domain Switch:** Update `SITE_URL` and `VITE_SITE_URL` env vars (plus `public/robots.txt` Sitemap URL) and rebuild.

---

## 7. Verified Test Coverage (Post-Cleanup)

- **TypeScript & Bundle:** `npm run typecheck`, `tsc --noUnusedLocals --noUnusedParameters`, `tsc -p tsconfig.node.json --noEmit` (`0` errors), and `npm run build` (`2,065` modules; CSS `102.35 kB` / `16.51 kB` gzip; `index` `96.16 kB` gzip; `AdminPage` isolated chunk `100.96 kB` / `21.42 kB` gzip; `scripts/build-seo.mjs` synced `public/llms*.txt` & `dist/llms*.txt` and pre-rendered `21` route SEO HTML configs).
- **SEO, Structured Data, Links & IndexNow Audit:** Verified `19/19` `/sitemap.xml` URLs (`HTTP 200`), `0` broken internal links, `Person` (`alternateName: "Shaikh Ajij Rafik"`), `WebSite`, `ProfilePage`, `BreadcrumbList`, and `SoftwareSourceCode`/`CreativeWork` JSON-LD schemas across routes, `og-image.png` (`1200×630` PNG), `ajij-portrait.jpg` (`800×800` JPEG), IndexNow key check (`200`, `0` secret leaks in JS bundles), and dry-run (`ok: true`).
- **Admin Security Suite (`verify-admin-api.mjs`):** **15 / 15 checks passed** (unauth `401`, malformed cookie `200`, missing `X-Admin-Action` `403`, cross-origin `403`, `scrypt` cookie flags, `/diagnostics`, `javascript:`/`data:` URLs blocked `400` including `youtube` & `institutionLogoUrl`, SVG/non-base64/path-traversal upload blocked `400`, valid JPEG magic-byte verification, brute-force `429`).
- **Full Browser QA (`qa-check.mjs` via Chrome CDP):**
  - **117 / 117** responsive checks across desktop (`1920`, `1440`, `1280`, `1024`), tablet (`768`), and mobile (`430`, `390`, `375`, `360`) viewports on all routes: `0` horizontal overflows, `0` duplicate/missing `<h1>`, `0` console errors.
  - Verified homepage title (`Ajij Shaikh | Computer Engineering Student | AI, ML & Data Science`), `index, follow` / `noindex, follow` (404) / `noindex, nofollow` (`/admin`) robots directives, modal & interactive state transitions, and persistent dark mode.
  - **Runtime Note:** External LLM (`AI_PROVIDER` + `GEMINI_API_KEY` / `OPENAI_API_KEY`), Contact email (`RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL`), and GA4 (`VITE_GA_MEASUREMENT_ID`) remain unconfigured in Vercel env (`503` honest setup indicators until set).

---

## 8. Environment Variables & Local Quick Start

### Required on Vercel (`ajij-shaikh-portfolio`) for `/admin` CMS
- `ADMIN_USERNAME` (Config)
- `ADMIN_PASSWORD_HASH` (Salted `scrypt` hash — Sensitive)
- `ADMIN_SESSION_SECRET` (Random HMAC secret — Sensitive)
- `GITHUB_TOKEN` (GitHub Contents Read & Write — Sensitive)

### Optional Runtime Variables (`.env.example`)
- **Ask AI (`/ask-ai`):** `AI_PROVIDER` (`gemini` | `openai` | `groq`), `GEMINI_API_KEY` + `GEMINI_MODEL`, or `OPENAI_API_KEY` + `OPENAI_BASE_URL` + `OPENAI_MODEL`
- **Contact Form (`/contact`):** (`RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL` + optional `CONTACT_FROM_EMAIL`) **or** `CONTACT_WEBHOOK_URL`
- **SEO, Analytics & IndexNow:** `SITE_URL`, `VITE_SITE_URL`, `VITE_GA_MEASUREMENT_ID` (`G-...`), `INDEXNOW_KEY` (optional override for key rotation)

### Local Development Commands
```powershell
npm install
npm run typecheck
npm run build
# Production preview serving dist/ + /api/* on http://127.0.0.1:3001:
$env:NODE_ENV="production"; npm run server
```
