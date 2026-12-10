# Ajij Shaikh Developer Portfolio — Project Overview & Architecture

## A. Project Introduction

- **Project Name:** Ajij Shaikh — Personal Portfolio (`ajij-shaikh-portfolio`)
- **Production URL:** https://ajij-shaikh-portfolio.vercel.app/
- **GitHub Repository:** https://github.com/Ajijars/Ajij-Portfolio (`main`)
- **Purpose:** Personal engineering portfolio and GitHub-backed micro-CMS for **Ajij Shaikh (Shaikh Ajij Rafik)**, a B.Tech Computer Engineering student at Sanjivani College of Engineering, Kopargaon (Expected Graduation: 2028), focused on AI, Machine Learning, Data Science, Data Analytics, Full-Stack Web Development, and Cloud Computing.
- **Problem It Solves:** Presents verified academic credentials, projects, skills, and achievements transparently (explicitly separating completed software builds from early-stage concepts and active internship applications from verified employment), while providing static crawler-friendly SEO/AI discovery and optional self-service content updates without maintaining an external database (hosting costs depend on current Vercel Hobby, GitHub, and optional external provider free-tier terms and usage limits).
- **Main Objectives:**
  - Deliver a clean, responsive, accessible, Emerald Glassmorphism multi-route experience across desktop and mobile viewports.
  - Expose accurate metadata, Schema.org JSON-LD, XML sitemap, and `llms.txt` / `llms-full.txt` context for search engines and AI answer engines.
  - Provide optional backend capabilities (Ask AI grounded chat, Contact delivery, and `/admin` CMS) that fail gracefully with transparent setup messages when external keys are omitted.

---

## B. Technology Stack

Only technologies present in `package.json` and active project files are listed below:

| Layer | Actual Technologies Used |
| :--- | :--- |
| **Frontend Core** | React `^19.0.0`, React DOM `^19.0.0`, TypeScript `~5.7.2`, React Router DOM `^7.2.0` |
| **Build & Styling** | Vite `^6.2.0`, `@vitejs/plugin-react` `^4.3.4`, Tailwind CSS `^4.0.9`, `@tailwindcss/vite` `^4.0.9`, CSS custom properties (`tokens.css`, `global.css`) |
| **Animation & Icons** | Framer Motion `^12.4.7`, GSAP `^3.12.7`, Lucide React `^0.475.0` |
| **Backend & Serverless** | Node.js ESM (`"type": "module"`), Express `^4.21.2`, `dotenv` `^16.4.7`, Vercel Serverless Function adapter (`api/index.js`), Node built-ins (`node:crypto`, `node:fs`, `node:path`, `node:url`) |
| **Data Persistence** | Static TypeScript modules (`src/data/*.ts`), Git-tracked JSON override layer (`src/data/overrides.json`), unified SEO descriptions (`src/data/seoDescriptions.json`), browser `localStorage`/`sessionStorage` for theme & Ask AI chat history |
| **External APIs (Optional / Env-Gated)** | GitHub REST Contents API (CMS writes), Gemini / OpenAI / Groq LLM APIs (SSE chat), Resend API or Webhook (contact delivery), Google Analytics 4 (`gtag.js`), IndexNow API |
| **Hosting & CDN** | Vercel Static CDN + Serverless Functions (`vercel.json`) |

*(Note: No external SQL or NoSQL database is used; rate limiting and contact deduplication use bounded in-memory `Map` structures.)*

---

## C. Project Architecture

### High-Level Architecture

```mermaid
flowchart TB
  Visitor["Public Visitor / Search Crawler"]
  Admin["Portfolio Owner (/admin)"]

  subgraph VercelCDN["Vercel Edge CDN (vercel.json)"]
    Headers["CDN Security & Robots Headers\n(SAMEORIGIN, nosniff, /admin noindex)"]
    Static["Pre-built Static Assets\n(dist/index.html, dist/_seo/*.html, JS/CSS chunks, public/*)"]
  end

  subgraph ServerlessAPI["Vercel Serverless (api/index.js -> server/index.js)"]
    APISec["API Headers (X-Frame-Options: DENY) + JSON Parsers"]
    subgraph AdminRouter["/api/admin/* (server/adminRoutes.js)"]
      Auth["scrypt + timingSafeEqual + HMAC Cookie\n(HttpOnly, SameSite=Lax, 24h, IP Lockout)"]
      CSRF["verifyAdminCsrf\n(Sec-Fetch-Site, Origin/Referer, X-Admin-Action: 1)"]
      Sanitize["deepSanitizeOverrides + Magic-Byte Validators"]
    end
    AI["POST /api/ai/chat (SSE Stream)\nserver/knowledgeBase.js + overrides.json"]
    Contact["POST /api/contact\nResend / Webhook (10 req/15m, 60s Dedupe)"]
    Discovery["GET /sitemap.xml, /llms.txt, /llms-full.txt,\n/<INDEXNOW_KEY>.txt, /api/health"]
  end

  GitHub["GitHub Contents API (Ajijars/Ajij-Portfolio)"]
  LLM["Gemini / OpenAI / Groq API"]
  Mailer["Resend API / Custom Webhook"]

  Visitor -->|HTTPS| Headers --> Static
  Visitor -->|GET Dynamic XML/TXT| APISec --> Discovery
  Visitor -->|POST SSE| APISec --> AI --> LLM
  Visitor -->|POST JSON| APISec --> Contact --> Mailer
  Admin -->|Admin API + X-Admin-Action: 1| APISec --> CSRF --> Auth --> Sanitize --> GitHub
  GitHub -->|Triggers Rebuild| VercelCDN
```

### Frontend Structure (`src/`)

- **Entry & Providers (`src/main.tsx`, `src/App.tsx`):** Wraps the app in `ErrorBoundary`, `MotionConfig` (`reducedMotion="user"`), `ThemeProvider`, `UIProvider`, and `BrowserRouter`. Mounts `RouteMeta`, `GoogleAnalytics`, `ScrollToTop`, `Preloader`, `ScrollProgress`, `CustomCursor`, `Navbar`, lazy-loaded route pages, `Footer`, `ActionModals`, and a lazy-loaded `CommandPalette` (only loaded when `Ctrl+K` / command menu is opened).
- **Config & Hooks (`src/config/site.ts`, `src/hooks/useDialogA11y.ts`):** Canonical URL resolution (`VITE_SITE_URL` / `DEFAULT_SITE_URL`), path normalization (`/achievements` -> `/skills/achievements`), and modal/drawer `Escape` handling, Tab focus trapping, and focus restoration.
- **Data Layer (`src/data/`):** Base domain data (`profile.ts`, `about.ts`, `projects.ts`, `skills.ts`, `achievements.ts`, `education.ts`, `experience.ts`, `journey.ts`, `navigation.ts`, `askAI.ts`, `contact.ts`), unified route/project meta descriptions (`seoDescriptions.json`), and typed override merge utilities (`overrides.ts` + `overrides.json` with `sanitizeHref`, `orderByList`, and `slugifyId`).
- **Components (`src/components/`):** `Navbar` (scroll-aware on `/`, Skills dropdown, mobile drawer, theme toggle, resume trigger, `Ctrl+K` trigger), `Footer`, `SEO/RouteMeta`, `Analytics/GoogleAnalytics`, `Chat/SafeMarkdown`, `Animations/MotionPrimitives`, `DesignSystem/*`, `Visuals/*`, `Modals/*`.
- **Pages (`src/pages/`):** 13 lazy-loaded routes including `Home`, `About`, `Projects`, `ProjectCaseStudy`, `Skills`, `Achievements`, `Education`, `Experience`, `Journey`, `AskAI`, `Contact`, `NotFound`, and the 12-tab `Admin` CMS (`AdminPage`, `AdminLoginCard`, `PhotoManagerCard`, `AdminSectionsA/B/C`, `AdminPrimitives`).

### Data Flow & Build-Time SEO Pre-Rendering

1. Base portfolio content in `src/data/*.ts` is merged with `src/data/overrides.json` via `apply*Overrides` helpers at build/runtime.
2. During `npm run build`, `vite build` builds `dist/`, and `node scripts/build-seo.mjs` reads `server/knowledgeBase.js`, `src/data/overrides.json`, and `src/data/seoDescriptions.json` to:
   - Sync `public/llms.txt`, `public/llms-full.txt`, `dist/llms.txt`, and `dist/llms-full.txt`.
   - Inject clean route-specific `<title>`, `<meta name="description">`, Open Graph, Twitter Cards, canonical links, Schema.org JSON-LD, and crawlable `<div id="root">` fallback HTML into `dist/index.html` and 20 `dist/_seo/*.html` route shells.
3. On Vercel, `vercel.json` rewrites public clean routes to `/_seo/*.html` for non-JS crawlers, routes `/api/*`, `/sitemap.xml`, `/llms.txt`, and `/llms-full.txt` to `/api/index.js`, and falls back to `/index.html`.
4. After hydration, `RouteMeta.tsx` updates `<head>` tags and JSON-LD dynamically on client-side navigation using the same `seoDescriptions.json` source (honoring `overrides.json` when present).

### Backend Structure & Authentication Flow (`server/`)

- **`api/index.js`:** Exports the Express `app` from `server/index.js` for Vercel Serverless.
- **`server/index.js`:** Configures security headers, mounts `/api/admin`, parses JSON (`32kb` for chat/contact), serves `/api/contact*`, `/api/ai*`, `/api/health`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, dynamic `INDEXNOW_KEY` verification, JSON `404` for unknown `/api/*`, and `dist/` static/SEO fallback when running locally outside Vercel (`NODE_ENV=production`).
- **`server/adminRoutes.js` Authentication Flow:**
  1. `POST /api/admin/login` validates CSRF (`verifyAdminCsrf`), checks per-IP brute-force bucket (5 failures / 15 min -> `429`), verifies `ADMIN_USERNAME` and password (`scrypt:` salted hash via `crypto.scryptSync` + `crypto.timingSafeEqual`, or SHA-256 timing-safe comparison against `ADMIN_PASSWORD` if hash is unset).
  2. Issues signed HMAC-SHA256 session cookie (`ajij_admin_session`, 24h expiry, `HttpOnly`, `Path=/`, `SameSite=Lax`, `Secure` on HTTPS).
  3. Protected routes run `requireAdmin` + `verifyAdminCsrf` (mutating requests) and commit sanitized JSON/binary assets to GitHub via the GitHub Contents API (`15s` timeout, 409 retry).

---

## D. Features

### Public Portfolio Features (Complete & Live)
- **Home (`/`) & About (`/about`):** Hero presentation with semantic social links (`GitHub`, `LinkedIn`, `Email`), animated role typewriter, portrait/organic SVG composition (`ajij-portrait-cutout.png` / fallback `ajij-portrait.jpg` / abstract code card), mindset cards, focus areas, problem-solving methodology, and personal interests.
- **Projects (`/projects` & `/projects/:slug`):** Filterable catalog across `9` projects (`3` Completed AI/ML projects: `Vyapaar Insights`, `EurekaX – Local LLM Assistant`, `AQI Prediction System`; `6` Concept projects across Data Analytics, Python, Web Development, IoT), keyword & technology filters, quick-preview modal, URL query sync (`?project=slug` including project aliases), and full case study pages.
- **Skills (`/skills`) & Achievements (`/skills/achievements`):** `48` skills across `8` categories with stage filtering and detail modal; `8` verified credentials/milestones (`DATA SPRINT 2026 National Finalist`, `HackerRank 5-Star Ratings`, `4` Coursera certificates) with category filtering and proof viewer modal.
- **Education (`/education`), Experience (`/experience`), Journey (`/journey`):** Degree progression, coursework, and prior grades; transparent separation of empty verified employment from `3` tracked internship applications; interactive 7-step timeline with category filtering and quick-jump strip.
- **UX Utilities:** Light/Dark theme persistence (`localStorage`), `Ctrl+K` lazy-loaded Command Palette, Resume PDF viewer/downloader (`Ajij-Shaikh-Resume.pdf`), and custom `404` recovery page (`NotFoundPage`).

### Externally Configured Features (Graceful Fallbacks When Keys Are Omitted)
- **Ask AI (`/ask-ai`):** Streaming SSE chat UI with conversation history, saved answers, quick prompts, and `AbortController` stop support. **Requires** `GEMINI_API_KEY` (or `OPENAI_API_KEY` + `AI_PROVIDER` / `OPENAI_BASE_URL`) on the backend. When unconfigured (`/api/ai/status` -> `configured: false`), the UI displays a setup indicator and `/api/ai/chat` returns HTTP `503` (`AI_NOT_CONFIGURED`).
- **Contact Form (`/contact`):** Client + server validated inquiry form (`10` req/15m IP rate limit, `60s` deduplication). **Requires** `RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL` or `CONTACT_WEBHOOK_URL`. When unconfigured (`/api/contact/status` -> `configured: false`), the UI shows setup status and `/api/contact` returns HTTP `503` (`CONTACT_NOT_CONFIGURED`).
- **GitHub-Backed Admin CMS (`/admin`):** 12-tab editor (`Overview`, `Profile & Photo` canvas cropper, `About`, `Projects`, `Skills`, `Achievements`, `Education`, `Experience`, `Resume`, `Contact & Links`, `Site Settings`, `Security & Health`). **Requires** `ADMIN_USERNAME`, `ADMIN_PASSWORD_HASH` (or `ADMIN_PASSWORD`), `ADMIN_SESSION_SECRET`, and `GITHUB_TOKEN` (currently configured in live Vercel production per `/api/admin/status`).
- **Google Analytics 4:** Disabled (loads zero scripts) unless `VITE_GA_MEASUREMENT_ID` (`G-...`) is set.

---

## E. Pages and Routes

| Route | Purpose | Indexing / Canonical Policy |
| :--- | :--- | :--- |
| `/` | Landing hero, identity summary, crawlable overview & featured projects | `index, follow` · Canonical `/` · In Sitemap |
| `/about` | Biography, college background, mindset, approach, currently exploring, interests | `index, follow` · Canonical `/about` · In Sitemap |
| `/projects` | Filterable catalog of 3 completed builds and 6 concept projects | `index, follow` · Canonical `/projects` · In Sitemap |
| `/projects/:slug` | 9 dedicated case-study routes (`vyapaar-insights`, `eurekax-local-llm-assistant`, etc.) | `index, follow` · Canonical `/projects/:slug` · In Sitemap |
| `/skills` | Interactive 8-category skills directory (48 skills) and exploration tracks | `index, follow` · Canonical `/skills` · In Sitemap |
| `/skills/achievements` | Verified hackathon finalist honors, HackerRank 5-star ratings, Coursera certs | `index, follow` · Canonical `/skills/achievements` · In Sitemap |
| `/achievements` | Route alias for `/skills/achievements` | `index, follow` · Canonical `/skills/achievements` · Excluded from Sitemap |
| `/education` | B.Tech CSE progression, prior grades, coursework, self-learning topics | `index, follow` · Canonical `/education` · In Sitemap |
| `/experience` | Transparent distinction of verified roles vs. active internship applications | `index, follow` · Canonical `/experience` · In Sitemap |
| `/journey` | Expandable 7-step learning and milestone timeline + future direction | `index, follow` · Canonical `/journey` · In Sitemap |
| `/ask-ai` | Grounded portfolio AI assistant chat workspace | `index, follow` · Canonical `/ask-ai` · In Sitemap |
| `/contact` | Inquiry form, direct email copy, and verified external profiles | `index, follow` · Canonical `/contact` · In Sitemap |
| `/admin` | Protected 12-tab portfolio CMS and diagnostics | `noindex, nofollow` (Meta + Header) · Disallowed in `robots.txt` |
| `*` (Unknown routes) | Custom `404` page with quick portfolio navigation | Client-side `noindex, follow` (HTTP 200 SPA shell) |

---

## F. API Documentation

All API endpoints are served via `server/index.js` (and `/api/*` via `api/index.js`). Unknown `/api/*` paths return HTTP `404` `{ "errorCode": "NOT_FOUND", "message": "Requested API endpoint does not exist." }`.

| Endpoint | Method | Auth | Request / Limits | Response & Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | None | `200`: `{ ok, status, aiConfigured, contactConfigured, timestamp }` |
| `/api/ai/status` | `GET` | Public | None | `200`: `{ configured, provider, model, requiredEnvVars }` |
| `/api/ai/chat` | `POST` | Public | `32kb` JSON `{ message (<=1200 chars), history (<=10) }`; `20` req/min/IP | `200` SSE `{ delta }` / `{ done: true }`; `400 INVALID_INPUT`; `429 RATE_LIMITED`; `503 AI_NOT_CONFIGURED`; `502 UPSTREAM_ERROR`; `504 TIMEOUT` |
| `/api/contact/status` | `GET` | Public | None | `200`: `{ configured, transport, requiredEnvVars }` |
| `/api/contact` | `POST` | Public | `32kb` JSON `{ fullName, email, inquiryType, subject, message }`; `10` req/15m/IP, `60s` dedupe | `200` `{ ok: true, message }`; `400 INVALID_INPUT`; `409 DUPLICATE_SUBMISSION`; `429 RATE_LIMITED`; `503 CONTACT_NOT_CONFIGURED`; `502 DELIVERY_FAILED`; `504 TIMEOUT` |
| `/api/admin/status` | `GET` | Public | Cookie inspected safely | `200`: `{ authConfigured, githubConfigured, configured, authenticated, username, security, githubTarget, requiredEnvVars }` |
| `/api/admin/diagnostics` | `GET` | Admin Cookie | None | `200` runtime/security/asset diagnostics; `401 UNAUTHORIZED`; `503 ADMIN_NOT_CONFIGURED` |
| `/api/admin/login` | `POST` | CSRF | `16kb` JSON `{ username, password }`, `X-Admin-Action: 1`; `5` fails/15m/IP | `200` sets `HttpOnly` cookie; `401 INVALID_CREDENTIALS`; `403 CSRF_*`; `429 RATE_LIMITED`; `503 ADMIN_NOT_CONFIGURED` |
| `/api/admin/logout` | `POST` | CSRF | `X-Admin-Action: 1` | `200` clears cookie; `403 CSRF_*` |
| `/api/admin/content` | `GET` | Admin Cookie | None | `200` `{ source, githubConfigured, sha?, overrides }`; `401`; `502 GITHUB_READ_ERROR` |
| `/api/admin/content` | `PUT` | Admin + CSRF | `512kb` JSON `{ overrides, commitMessage? }` | `200` commits `src/data/overrides.json`; `400 INVALID_INPUT`; `401`; `403`; `502 GITHUB_COMMIT_ERROR`; `503 GITHUB_NOT_CONFIGURED` |
| `/api/admin/upload-resume` | `POST` | Admin + CSRF | `4mb` JSON `{ base64 }` (`%PDF-`, `100B–2.5MB`) | `200` commits `public/assets/Ajij-Shaikh-Resume.pdf`; `400`; `401`; `403`; `502`; `503` |
| `/api/admin/upload-photo` | `POST` | Admin + CSRF | `3mb` JSON `{ base64 }` (JPEG/PNG/WebP magic bytes, `100B–1.5MB`) | `200` `{ ok, avatarUrl, mime, bytes, commitSha }`; `400`; `401`; `403`; `502`; `503` |
| `/api/admin/photo` | `DELETE` | Admin + CSRF | `X-Admin-Action: 1` | `200` removes portrait variants in GitHub; `401`; `403`; `502`; `503` |
| `/api/admin/upload-certificate` | `POST` | Admin + CSRF | `4mb` JSON `{ fileName, base64 }` (PDF/JPEG/PNG/WebP, `100B–2MB`) | `200` `{ ok, filePath, fileType, bytes, commitSha }`; `400`; `401`; `403`; `502`; `503` |
| `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/<INDEXNOW_KEY>.txt` | `GET` | Public | None | `200` XML / UTF-8 plain text |

---

## G. Security

### Implemented Controls
- **Authentication & Sessions:** Salted `scrypt` password verification (`ADMIN_PASSWORD_HASH`) using `crypto.timingSafeEqual`, 24-hour HMAC-SHA256 `HttpOnly` `SameSite=Lax` cookies (`Secure` when HTTPS), null-prototype cookie parser (`parseCookies`) resilient to malformed `decodeURIComponent` strings, and IP login lockout (`5` failures / `15m` -> `429`).
- **CSRF Defense:** `verifyAdminCsrf` enforces `Sec-Fetch-Site` validation, `Origin`/`Referer` host comparison against `x-forwarded-host` / `host`, and mandatory `X-Admin-Action: 1` custom header.
- **XSS, Prototype Pollution & URL Sanitization:** Zero `dangerouslySetInnerHTML` usage. `SafeMarkdown` permits only safe relative (`/path`, blocking protocol-relative `//`) and `http(s):` links. Server `deepSanitizeOverrides` strips `__proto__`/`constructor`/`prototype`, enforces `http(s):`/`/` on URL fields, and frontend `sanitizeHref` validates external/CMS links and previews (`AdminResumeTab`, `PhotoManagerCard`, `ProjectDetailsModal`, `ProjectsPage`, `ProjectCaseStudyPage`, `AchievementsPage`, `AdminPage`).
- **Upload Validation:** Server validates strict base64 syntax and binary magic bytes (`%PDF-`, JPEG `FF D8 FF`, PNG, WebP), blocks SVG uploads, and sanitizes certificate slugs; client validates MIME and byte size before encoding.
- **HTTP Headers:** `vercel.json` and `server/index.js` apply `X-Content-Type-Options: nosniff`, `X-Frame-Options` (`DENY` on `/api/*`, `SAMEORIGIN` on pages), `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, and `X-Robots-Tag: noindex, nofollow` on `/admin` and `/_seo/*`.

### Security Limitations
- **Serverless In-Memory Rate Limits:** `ipBuckets`, `contactIpBuckets`, `recentContactHashes`, and `loginFailBuckets` live in process memory and reset across Vercel serverless cold starts or separate instances.
- **Fallback Env Modes:** If `ADMIN_PASSWORD_HASH` is omitted and `ADMIN_PASSWORD` is used, plaintext comparison fallback is active; if `ADMIN_SESSION_SECRET` is omitted, the session key derives deterministically from credentials. Both states are flagged in `/api/admin/status` and `/api/admin/diagnostics`.
- **Single-Admin Model:** Only one administrator account (`ADMIN_USERNAME`) is supported; no multi-user RBAC exists.

---

## H. SEO and AI Discoverability

- **Sitemap (`server/index.js` -> `/sitemap.xml`):** Dynamically generates `19` canonical indexable URLs (`/`, `/about`, `/projects`, `9` project case studies, `/skills`, `/skills/achievements`, `/education`, `/experience`, `/journey`, `/ask-ai`, `/contact`), excluding `/admin`, `/api/*`, `/404`, and `/achievements` alias.
- **Crawler Rules (`public/robots.txt`):** Explicitly allows `Googlebot`, `Bingbot`, `OAI-SearchBot` (ChatGPT Search), `ChatGPT-User` (ChatGPT live browsing), `PerplexityBot`, and `Applebot` on `/` while disallowing `/admin` and `/api/`; explicitly disallows `GPTBot` (model-training crawler) on `/`; keeps `User-agent: *` allowing `/` and blocking `/admin` & `/api/`.
- **Metadata & Parity (`src/data/seoDescriptions.json`, `RouteMeta.tsx`, `scripts/build-seo.mjs`):** All 19 sitemap pages share a single source of truth for descriptions (`123–150` characters, unique, matching `meta[name="description"]`, `og:description`, and `twitter:description`). Homepage description is `147` characters.
- **Structured Data (`@graph` JSON-LD):** Emits `Person` (`alternateName: "Shaikh Ajij Rafik"`, `sameAs` verified GitHub/LinkedIn/HackerRank/Unstop/site), `WebSite`, `ProfilePage` (on `/` and `/about`), `BreadcrumbList` (on subpages), and `SoftwareSourceCode` / `CreativeWork` (on project case studies).
- **Semantic Links:** `HomePage` hero, `Footer`, and pre-rendered HTML expose crawlable `<a href>` links with `rel="me noopener noreferrer"` for GitHub and LinkedIn.
- **LLM Context & Verification:** `llms.txt` and `llms-full.txt` (both static in `public/`/`dist/` and dynamic via `server/index.js`), Google verification file (`public/googleb27369d9d97e146c.html`), and IndexNow key (`public/eb0515e9c2a1dd5cdea5176050ea5eda.txt`).
- **Indexing Readiness vs. Live Search Lifecycle:** Search engine visibility involves distinct stages that should not be conflated:
  - **Technical SEO Readiness (Verified):** Valid metadata, canonical URLs, Schema.org `@graph` JSON-LD, XML sitemap (`19` URLs), `robots.txt`, and `llms.txt` / `llms-full.txt` are live (`HTTP 200`) and verified.
  - **URL Discovery:** Search engines locate URLs via sitemap submissions, verification tools, and external links (e.g., reciprocal links from GitHub and LinkedIn profiles).
  - **Crawling:** Search bots (`Googlebot`, `Bingbot`, etc.) fetch and parse public URLs allowed by `robots.txt` and HTTP headers.
  - **Actual Indexing:** Search engines independently evaluate whether discovered and crawled URLs are stored in their index. An informal Google `site:` search operator returning no results does **not** constitute definitive evidence of a property's complete indexing status; use **Google Search Console's Page Indexing report** (property-wide) and **URL Inspection tool** (per-URL), along with **Bing Webmaster Tools**, for authoritative status.
  - **Search Ranking:** Appearance and position in search results or AI answers depend on relevance, authority, entity consistency, and query competition even after URLs are indexed.

---

## I. Project Setup

```powershell
# 1. Install dependencies
npm install

# 2. Run TypeScript checks
npm run typecheck
npx tsc -p tsconfig.node.json --noEmit

# 3. Start local frontend + API (run in separate terminals)
npm run server
npm run dev

# 4. Build production bundle + pre-render SEO shells & llms*.txt
npm run build

# 5. Preview production build locally (dist/ + Express API on http://127.0.0.1:3001)
$env:NODE_ENV="production"; npm run server
# or static Vite preview only (without Express API):
npm run preview

# 6. Utilities
npm run hash-password
npm run indexnow -- --dry-run
```

---

## J. Environment Variables

Configure these in `.env` locally (never commit) or Vercel Project Environment Variables. Never expose secret values in frontend code or documentation.

| Variable Name | Scope | Required For | Purpose |
| :--- | :--- | :--- | :--- |
| `PORT` / `HOST` | Server | Local server | Express port (`3001`) and bind host (`127.0.0.1` / `0.0.0.0`) |
| `ADMIN_USERNAME` | Server | `/admin` CMS | Administrator login username |
| `ADMIN_PASSWORD_HASH` | Server | `/admin` CMS (Recommended) | Salted `scrypt:...` hash from `npm run hash-password` |
| `ADMIN_PASSWORD` | Server | `/admin` CMS (Fallback) | Plaintext fallback if `ADMIN_PASSWORD_HASH` is not set |
| `ADMIN_SESSION_SECRET` | Server | `/admin` CMS (Recommended) | Random HMAC-SHA256 signing key for session cookies |
| `GITHUB_TOKEN` | Server | `/admin` publishing | Fine-grained PAT (`Contents: Read & Write`) |
| `GITHUB_OWNER` / `GITHUB_REPO` / `GITHUB_BRANCH` | Server | `/admin` (Optional) | Target repository override (defaults: `Ajijars` / `Ajij-Portfolio` / `main`) |
| `AI_PROVIDER` | Server | `/ask-ai` (Optional) | `gemini` (default), `openai`, or `groq` |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | Server | `/ask-ai` (Gemini) | Google Gemini API key and model (`gemini-2.5-flash`) |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` / `OPENAI_MODEL` | Server | `/ask-ai` (OpenAI/Groq) | OpenAI-compatible API key, base URL, and model |
| `RESEND_API_KEY` / `CONTACT_RECEIVER_EMAIL` / `CONTACT_FROM_EMAIL` | Server | `/contact` (Resend) | Email delivery via Resend API |
| `CONTACT_WEBHOOK_URL` | Server | `/contact` (Webhook) | Alternative HTTP(S) webhook delivery endpoint |
| `SITE_URL` / `VITE_SITE_URL` | Server & Client | Custom domain (Optional) | Canonical site origin (default: `https://ajij-shaikh-portfolio.vercel.app`) |
| `VITE_GA_MEASUREMENT_ID` | Client | Analytics (Optional) | GA4 measurement ID (`G-...`); zero scripts load if unset |
| `INDEXNOW_KEY` | Server / CLI | IndexNow (Optional) | Overrides static `public/<key>.txt` key for IndexNow verification/submission |

---

## K. Deployment

- **Hosting Architecture:** Deployed on Vercel using `vercel.json` (static CDN for `dist/` + `_seo/*.html` rewrites, Node.js serverless function `api/index.js` for `/api/*`, `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`).
- **Deployment Process:** Pushing to `main` triggers Vercel's automatic build (`npm run build`), or running `vercel --prod` deploys manually via Vercel CLI.
- **Production Aliases & Deployment:** Primary canonical domain `https://ajij-shaikh-portfolio.vercel.app/` (production deployment `dpl_3qz4Zf9GEC4vCjaJxLzGdfbYkRB2`, status `Ready`, Git commit `8adeb5c` on `main`; project-scoped Vercel alias `https://ajij-shaikh-portfolio-ajijshaikh2005-8980s-projects.vercel.app`). The legacy `https://portfolioooo-bice.vercel.app` alias was removed and currently returns HTTP `404` with no redirect configured.
- **Production Verification:** Check `GET /api/health`, `GET /api/ai/status`, `GET /api/contact/status`, `GET /api/admin/status`, `/sitemap.xml` (19 URLs), `/robots.txt`, `/llms.txt`, and `<meta name="description">`.

---

## L. Current Status and Limitations

- **Completed:** Full multi-route React SPA, Emerald Glassmorphism light/dark design system, 21 pre-rendered SEO HTML shells, unified 123–150 char meta descriptions across all 19 sitemap routes, Schema.org `@graph` JSON-LD, crawler-differentiated `robots.txt`, Express API + `/admin` CMS (`configured: true` on live Vercel deployment `dpl_3qz4Zf9GEC4vCjaJxLzGdfbYkRB2`, commit `8adeb5c`), grounded `knowledgeBase.js`, and isolated headless Chrome CDP Browser QA (`77` viewport checks passed across `320px–1440px`).
- **Pending External Configuration:** Live `/ask-ai` LLM credentials (`GEMINI_API_KEY` or `OPENAI_API_KEY`, currently `/api/ai/status` -> `configured: false`), live `/contact` delivery (`RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL` or `CONTACT_WEBHOOK_URL`, currently `/api/contact/status` -> `configured: false`), and optional Google Analytics (`VITE_GA_MEASUREMENT_ID`) must be configured in Vercel Environment Variables to activate those runtime integrations.
- **Known Limitations:**
  - Unknown non-API client routes return HTTP `200` from the SPA catch-all rewrite before React renders `NotFoundPage` (`noindex, follow`).
  - `/_seo/*` static SEO shells are excluded from search indexing via `X-Robots-Tag: noindex, nofollow` headers rather than `robots.txt` `Disallow` rules.
  - Two Coursera verification URLs in `src/data/achievements.ts` use `lnkd.in` shortlinks rather than direct `coursera.org/share/...` URLs.
  - `public/og-image.png` (`561.6 KB`) and `public/assets/ajij-portrait-cutout.png` (`310.2 KB`) remain uncompressed PNGs; `priorQualifications` in `src/data/education.ts` still use generic board placeholders (`Higher Secondary Board` / `Secondary School Board`).
  - **Verification Scope:** Automated headless Chrome CDP QA (`77` viewport checks passed across `320px`, `375px`, `390px`, `430px`, `768px`, `1366px`, and `1440px` over `11` routes, plus dialogs, Escape/focus restoration, theme toggle, reduced-motion behavior, and 404 UI) ran against `https://ajij-shaikh-portfolio.vercel.app/`. Live AI streaming responses, live contact delivery emails/webhooks, and live authenticated `/admin` mutations/GitHub commits were not executed because Ask AI / Contact external keys are unconfigured and live production/repo state was preserved without test mutations.
- **Recommended Improvements:**
  1. Submit `https://ajij-shaikh-portfolio.vercel.app/sitemap.xml` and monitor discovery, crawling, and indexing using **Google Search Console's Page Indexing report** and **URL Inspection tool** (using existing `googleb27369d9d97e146c.html`), alongside Bing Webmaster Tools.
  2. Add reciprocal portfolio links on GitHub (`Ajijars` profile + README) and ensure LinkedIn Public Profile visibility is enabled so search engines and AI search tools discover your profiles.
  3. Compress `og-image.png` and serve a WebP/compressed cutout for `ajij-portrait-cutout.png`.
  4. Configure `GEMINI_API_KEY` (or OpenAI-compatible credentials) and `RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL` (or `CONTACT_WEBHOOK_URL`) in Vercel when ready to enable live Ask AI responses and Contact form delivery.

---

## M. Latest Changes (Audit & Optimization Pass)

- **Security:** Blocked protocol-relative `//` URLs in `SafeMarkdown`; added render-time `sanitizeHref` guards on Admin previews (`AdminResumeTab`, `PhotoManagerCard`), project/achievement links, and `AdminPage` commit links; expanded `validateDraftOverrides` to cover project overrides, achievements, and experience links; added pre-encode client MIME/byte limits for resume & certificate uploads; added `X-Robots-Tag: noindex, nofollow` on `/admin` in Express static fallback.
- **SEO & Crawlability:** Converted `HomePage` hero GitHub, LinkedIn, and Email controls from `<button>` handlers to semantic `<a href>` links (`rel="me noopener noreferrer"` / `mailto:`); updated `robots.txt` to allow `Googlebot`, `Bingbot`, `OAI-SearchBot`, `ChatGPT-User`, `PerplexityBot`, and `Applebot` while disallowing `GPTBot` training scraping; preserved unified `123–150` char meta descriptions (`seoDescriptions.json`).
- **Accessibility & Contrast:** Raised `[data-theme='dark'] --color-button` to `#047857` (`5.48:1` white-text contrast) and Ask AI user timestamp to `text-emerald-50` (`5.21:1`); wired `useDialogA11y` focus traps onto `ProjectCaseStudyPage` lightbox and `AskAIPage` mobile drawer; auto-bound `Field` `<label htmlFor>` associations; added `aria-label`s to Admin sliders/inputs; made Admin file inputs keyboard-accessible (`sr-only` + `focus-within:ring-2`); fixed `NotFoundPage` heading hierarchy; added `prefers-reduced-motion` support across CSS utility animations, smooth scroll calls, and `AnimatedRoutes`.
- **Bug Fixes, Performance & Code Quality:** Fixed `ProjectsPage` `?project=` alias lookup (`findProjectBySlug`) and dynamic spotlight copy; fixed `AchievementsPage` dynamic featured card and section scroll ref; prevented empty `Planned` list render on completed project case studies; hid stale `JourneyPage` jump chips; added `overflow-hidden` to `ExperiencePage` accordion; synced `AdminOverviewTab` with live draft `overrides`; debounced `AskAIPage` streaming `localStorage` writes; lazy-loaded `CommandPalette`; dropped unused `Manrope` font request; consolidated `orderByList` / `slugifyId` helpers; updated `python.relatedProjectSlugs` and fixed Concept wording in `Travel Itinerary Planner`.
