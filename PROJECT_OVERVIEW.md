# Ajij Shaikh Developer Portfolio — Technical Overview & Architecture

## A. Project Introduction

- **Project Name:** Ajij Shaikh — Personal Developer Portfolio (`ajij-shaikh-portfolio`)
- **Primary Production URL:** https://ajij-shaikh-portfolio.vercel.app/
- **GitHub Repository:** https://github.com/Ajijars/Ajij-Portfolio (`main`)
- **Identity & Academic Scope:** Personal software engineering and AI/ML portfolio of **Ajij Shaikh (Shaikh Ajij Rafik)**, a B.Tech Computer Engineering student at **Sanjivani College of Engineering, Kopargaon**, Maharashtra, India (Expected Graduation: `2028`), focused on Artificial Intelligence, Machine Learning, LLMs/RAG, Data Science, Data Analytics, Software Development, Full-Stack Development, and Cloud Computing.
- **Problem It Solves:** Presents verified education, completed software projects, early-stage concepts, skills, credentials, and internship tracking transparently without fabricated metrics or unearned roles, while providing non-JS crawler HTML, Schema.org JSON-LD, `llms.txt` context, and an optional GitHub-backed micro-CMS without an external database (hosting costs depend on current Vercel Hobby, GitHub, and optional provider free-tier terms and usage limits).

---

## B. Actual Technology Stack

Every package below is verified directly against `package.json`:

| Layer | Actual Packages & Technologies |
| :--- | :--- |
| **Frontend Runtime** | `react` (`^19.0.0`), `react-dom` (`^19.0.0`), `react-router-dom` (`^7.2.0`), TypeScript (`~5.7.2`) |
| **Build & Styling** | `vite` (`^6.2.0`), `@vitejs/plugin-react` (`^4.3.4`), `tailwindcss` (`^4.0.9`), `@tailwindcss/vite` (`^4.0.9`), CSS tokens (`src/styles/tokens.css`, `src/styles/global.css`) |
| **Motion & Icons** | `framer-motion` (`^12.4.7`), `gsap` (`^3.12.7`), `lucide-react` (`^0.475.0`) |
| **Backend & Serverless** | Node.js ESM (`"type": "module"`), `express` (`^4.21.2`), `dotenv` (`^16.4.7`), Vercel adapter (`api/index.js`), Node built-ins (`node:crypto`, `node:fs`, `node:path`, `node:url`) |
| **Optional Integrations** | GitHub Contents REST API (`/admin` CMS), Gemini / OpenAI / Groq API (`/ask-ai`), Resend API or Webhook (`/contact`), Google Analytics 4 (`gtag.js`), IndexNow CLI (`scripts/submit-indexnow.mjs`) |
| **Hosting & Edge** | Vercel Static CDN + Serverless Functions (`vercel.json`) |

---

## C. High-Level Architecture

```mermaid
flowchart TB
  Visitor["Public Visitor / Search & AI Crawlers"]
  Admin["Portfolio Owner (/admin)"]

  subgraph VercelEdge["Vercel Edge CDN (vercel.json)"]
    Headers["Security & Crawler Headers\n(SAMEORIGIN, nosniff, /admin & /_seo/* noindex)"]
    Static["dist/ Assets & Optimized Media\n(index.html, _seo/*.html, WebP/PNG cutouts)"]
  end

  subgraph ServerlessAPI["Vercel Serverless (api/index.js -> server/index.js)"]
    APISec["API Headers (DENY Framing) + Bounded JSON Parsers"]
    subgraph AdminCMS["/api/admin/* (server/adminRoutes.js)"]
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
  GitHub -->|Triggers Rebuild| VercelEdge
```

---

## D. Frontend Architecture (`src/`)

- **Entry & Shell (`src/main.tsx`, `src/App.tsx`):** Wraps the router in `ErrorBoundary`, `MotionConfig` (`reducedMotion="user"`), `ThemeProvider`, and `UIProvider`. Eagerly bundles `HomePage` (eliminating initial landing `Suspense` layout shifts), lazy-loads `12` additional page routes and `CommandPalette` (`Ctrl+K`), sets `PageLoaderFallback` to `min-h-[100svh]`, and synchronizes `<head>` metadata via `RouteMeta` and optional analytics via `GoogleAnalytics`.
- **Navigation & Footer (`src/components/Navbar/Navbar.tsx`, `src/components/Footer/Footer.tsx`):** Scroll-aware header on `/`, accessible Skills dropdown, mobile slide drawer, light/dark toggle, resume trigger, and footer explicitly identifying `Ajij Shaikh (Shaikh Ajij Rafik)` alongside semantic GitHub/LinkedIn `rel="me noopener noreferrer"` links.
- **Visuals & Modals (`src/components/Visuals/`, `src/components/Projects/`, `src/components/Modals/`):** `OrganicBlobPortrait` serves `<picture>` WebP (`/assets/ajij-portrait-cutout.webp`) with compressed PNG fallback, `ProjectArchitectureDiagram` renders interactive architecture stage inspection, `ProjectComparisonPanel` renders side-by-side comparisons, and `useDialogA11y` manages focus trapping and `Escape` restoration across modals/drawers.
- **Data & Override Layer (`src/data/*.ts`, `overrides.ts`, `overrides.json`):** Typed base data merged with Git-tracked CMS overrides via `apply*Overrides` helpers, `sanitizeHref`, `orderByList`, and `slugifyId`. Unified descriptions live in `src/data/seoDescriptions.json`.

---

## E. Backend Architecture (`api/`, `server/`)

- **`api/index.js`:** Exports the Express `app` for Vercel Serverless deployment (`iad1`).
- **`server/index.js`:** Sets security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `X-DNS-Prefetch-Control`), mounts `/api/admin`, parses `32kb` JSON for public chat/contact endpoints, handles `POST /api/ai/chat` streaming SSE with `25s` timeout + `20` req/min IP limit, handles `POST /api/contact` with `15s` timeout + `10` req/15m IP limit + `60s` deduplication, serves dynamic `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, and `INDEXNOW_KEY` verification, returns JSON `404` on unknown `/api/*`, and serves `dist/` locally when `!process.env.VERCEL`.
- **`server/knowledgeBase.js`:** Merges `overrides.json` to emit dynamic `llms.txt`, `llms-full.txt`, `/sitemap.xml` project slugs, and the grounded `buildSystemPrompt()` containing prompt-injection refusal rules.
- **`server/adminRoutes.js`:** Implements `/admin` auth, CSRF validation, override sanitization (`deepSanitizeOverrides`), diagnostics, and GitHub Contents API commits (`15s` timeout, `409` conflict retry).

---

## F. Complete Implemented Features

- **Home (`/`) & About (`/about`):** Hero presentation with WebP/PNG organic portrait cutout (`PortraitOrAbstractFrame`), semantic GitHub/LinkedIn/Unstop/Email anchors, animated role typewriter, engineering mindset, areas of focus, approach timeline, and explicit `Ajij Shaikh (Shaikh Ajij Rafik)` identity copy.
- **Projects (`/projects`, `/projects/:slug`):** `9` projects (`3` Completed builds + `6` Concepts), keyword/category/tech filters, quick-preview modal synced with `?project=` aliases, gallery lightbox (`useDialogA11y`), and full case studies.
- **Skills (`/skills`) & Achievements (`/skills/achievements`):** `48` skills across `8` categories with stage filtering and related-project modal; `8` verified credentials/milestones with proof viewer modal.
- **Education (`/education`), Experience (`/experience`), Journey (`/journey`):** Degree details, prior academic standing, coursework; strict separation of empty formal employment from `3` tracked internship applications; interactive 7-step timeline.
- **Externally Env-Gated Integrations:**
  - **Ask AI (`/ask-ai`):** SSE chat workspace with history, saved answers, markdown link sanitization (`SafeMarkdown`), and `AbortController` stop. Displays setup status (`configured: false`) and returns HTTP `503` (`AI_NOT_CONFIGURED`) when `GEMINI_API_KEY` / `OPENAI_API_KEY` is omitted.
  - **Contact Form (`/contact`):** Client + server validation and honest setup notice (`configured: false`, HTTP `503` `CONTACT_NOT_CONFIGURED`) when Resend/Webhook credentials are omitted.
  - **Admin CMS (`/admin`):** 12-tab editor (`Overview`, `Profile & Photo` cropper, `About`, `Projects`, `Skills`, `Achievements`, `Education`, `Experience`, `Resume`, `Contact & Links`, `Site Settings`, `Security & Health`) publishing JSON/PDF/image commits to GitHub (active on live Vercel deployment).

---

## G. Newly Added Features (Latest Development Pass)

| Feature | Purpose & Implementation | Verification Scope |
| :--- | :--- | :--- |
| **1. Recruiter Snapshot on `/`** (`HomePage.tsx`) | Adds a `#recruiter-snapshot` section below the full-screen Hero displaying verified academic standing, `DATA SPRINT 2026` + HackerRank/Coursera credentials, `48` tracked skills, internship availability policy, clickable Completed Builds (`3` cards), visible `Ajij Shaikh (Shaikh Ajij Rafik)` prose, and `Resume PDF` / `Ask AI` / `Contact` CTAs. Hero `Scroll` button scrolls smoothly (`prefers-reduced-motion`-safe) to `#recruiter-snapshot`. | Verified locally across 88 viewport checks (`320–1440px`), heading hierarchy (`H1->H2->H3->H4`), WebP rendering, `CLS 0.0005` |
| **2. Advanced Project Explorer & Side-by-Side Comparison** (`ProjectsPage.tsx`, `ProjectComparisonPanel.tsx`) | Adds `All (9)` / `Completed (3)` / `Concept (6)` status filters, sort selector (`Featured`, `Completed First`, `A – Z`), quick `"Compare Completed (3)"` button, and per-card `Compare` toggle opening an accessible, scrollable comparison matrix across up to `3` projects (status, domain, architecture flow, core stack, implemented features, links). | Verified status filter counts (`3` Completed, `6` Concept), `3`-column comparison matrix, column removal, zero overflow at `320px` & `1440px` |
| **3. Interactive Project Architecture Visualizer** (`ProjectArchitectureDiagram.tsx`, `ProjectCaseStudyPage.tsx`) | Upgrades case-study `Architecture & Workflow` sections into an interactive stage pipeline (`tablist` / `tabpanel`, Left/Right/Home/End keyboard navigation, Prev/Next buttons) inspecting each stage's role, mapped workflow step, and associated tech stack for projects with verified architectures; preserves honest conceptual placeholders otherwise. | Verified interactive click & `ArrowRight` keyboard transitions on `/projects/eurekax-local-llm-assistant` (`Layer 01 -> Layer 02`) and conceptual placeholder on `/projects/movie-analytics-dashboard` |

---

## H. Pages and Routes

| Route | Purpose | Indexing / Canonical Policy |
| :--- | :--- | :--- |
| `/` | Hero, WebP/PNG portrait showcase, Recruiter Snapshot & Completed Builds | `index, follow` · Canonical `/` · In Sitemap |
| `/about` | Biography (`Ajij Shaikh (Shaikh Ajij Rafik)`), mindset, approach, interests | `index, follow` · Canonical `/about` · In Sitemap |
| `/projects` | Advanced explorer (`Completed` / `Concept` filters, sort, comparison matrix) | `index, follow` · Canonical `/projects` · In Sitemap |
| `/projects/:slug` | 9 case studies with Interactive Architecture Visualizer | `index, follow` · Canonical `/projects/:slug` · In Sitemap |
| `/skills` | Interactive 8-category skills directory (`48` items) & project modal | `index, follow` · Canonical `/skills` · In Sitemap |
| `/skills/achievements` | Verified hackathon honors, HackerRank 5-star ratings, Coursera certs | `index, follow` · Canonical `/skills/achievements` · In Sitemap |
| `/achievements` | Route alias for `/skills/achievements` | `index, follow` · Canonical `/skills/achievements` · Excluded from Sitemap |
| `/education` | B.Tech CSE progression, coursework, prior academic standing | `index, follow` · Canonical `/education` · In Sitemap |
| `/experience` | Transparent separation of empty formal roles vs. internship applications | `index, follow` · Canonical `/experience` · In Sitemap |
| `/journey` | Expandable 7-step learning and milestone timeline | `index, follow` · Canonical `/journey` · In Sitemap |
| `/ask-ai` | Grounded AI portfolio assistant chat workspace | `index, follow` · Canonical `/ask-ai` · In Sitemap |
| `/contact` | Inquiry form, direct email copy, and verified profile links | `index, follow` · Canonical `/contact` · In Sitemap |
| `/admin` | Protected 12-tab GitHub-backed portfolio CMS | `noindex, nofollow` (Meta + Header) · Disallowed in `robots.txt` |
| `*` (Unknown) | Custom `404` recovery view | Client-side `noindex, follow` (HTTP `200` SPA fallback) |

---

## I. API Documentation

All API endpoints live under `/api/*` (`api/index.js` -> `server/index.js`). Unmapped `/api/*` routes return HTTP `404` `{ "errorCode": "NOT_FOUND", "message": "Requested API endpoint does not exist." }`.

| Endpoint | Method | Auth | Request / Limits | Response & Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `/api/health` | `GET` | Public | None | `200`: `{ ok, status, aiConfigured, contactConfigured, timestamp }` |
| `/api/ai/status` | `GET` | Public | None | `200`: `{ configured, provider, model, requiredEnvVars }` |
| `/api/ai/chat` | `POST` | Public | `32kb` JSON `{ message (<=1200 chars), history (<=10) }`; `20` req/min/IP | `200` SSE `{ delta }` / `{ done: true }`; `400 INVALID_INPUT`; `429 RATE_LIMITED`; `503 AI_NOT_CONFIGURED`; `502 UPSTREAM_ERROR`; `504 TIMEOUT` |
| `/api/contact/status` | `GET` | Public | None | `200`: `{ configured, transport, requiredEnvVars }` |
| `/api/contact` | `POST` | Public | `32kb` JSON `{ fullName, email, inquiryType, subject, message }`; `10` req/15m/IP, `60s` dedupe | `200` `{ ok: true, message }`; `400 INVALID_INPUT`; `409 DUPLICATE_SUBMISSION`; `429 RATE_LIMITED`; `503 CONTACT_NOT_CONFIGURED`; `502 DELIVERY_FAILED`; `504 TIMEOUT` |
| `/api/admin/status` | `GET` | Public | Safe cookie check | `200`: `{ authConfigured, githubConfigured, configured, authenticated, username, security, githubTarget, requiredEnvVars }` |
| `/api/admin/diagnostics` | `GET` | Admin Cookie | None | `200` runtime/security/asset diagnostics; `401 UNAUTHORIZED`; `503 ADMIN_NOT_CONFIGURED` |
| `/api/admin/login` | `POST` | CSRF | `16kb` JSON `{ username, password }`, `X-Admin-Action: 1`; `5` fails/15m/IP | `200` sets `HttpOnly` cookie; `401 INVALID_CREDENTIALS`; `403 CSRF_*`; `429 RATE_LIMITED`; `503 ADMIN_NOT_CONFIGURED` |
| `/api/admin/logout` | `POST` | CSRF | `X-Admin-Action: 1` | `200` clears cookie; `403 CSRF_*` |
| `/api/admin/content` | `GET` | Admin Cookie | None | `200` `{ source, githubConfigured, sha?, overrides }`; `401`; `502 GITHUB_READ_ERROR` |
| `/api/admin/content` | `PUT` | Admin + CSRF | `512kb` JSON `{ overrides, commitMessage? }` | `200` commits `src/data/overrides.json`; `400`; `401`; `403`; `502`; `503` |
| `/api/admin/upload-resume` | `POST` | Admin + CSRF | `4mb` JSON `{ base64 }` (`%PDF-`, `100B–2.5MB`) | `200` commits `public/assets/Ajij-Shaikh-Resume.pdf`; `400`; `401`; `403`; `502`; `503` |
| `/api/admin/upload-photo` | `POST` | Admin + CSRF | `3mb` JSON `{ base64 }` (JPEG/PNG/WebP magic bytes, `100B–1.5MB`) | `200` `{ ok, avatarUrl, mime, bytes, commitSha }`; `400`; `401`; `403`; `502`; `503` |
| `/api/admin/photo` | `DELETE` | Admin + CSRF | `X-Admin-Action: 1` | `200` removes portrait variants in GitHub; `401`; `403`; `502`; `503` |
| `/api/admin/upload-certificate` | `POST` | Admin + CSRF | `4mb` JSON `{ fileName, base64 }` (PDF/JPEG/PNG/WebP, `100B–2MB`) | `200` `{ ok, filePath, fileType, bytes, commitSha }`; `400`; `401`; `403`; `502`; `503` |
| `/sitemap.xml`, `/llms.txt`, `/llms-full.txt`, `/<INDEXNOW_KEY>.txt` | `GET` | Public | None | `200` XML / UTF-8 plain text |

---

## J. Database and Data Persistence Explanation

- **No External SQL/NoSQL Database:** Domain data (`profile.ts`, `about.ts`, `projects.ts`, `skills.ts`, `achievements.ts`, `education.ts`, `experience.ts`, `journey.ts`) is stored in static TypeScript modules and versioned in Git.
- **Git-Backed Overrides (`src/data/overrides.json`):** Authenticated `/admin` saves commit validated JSON overrides and uploaded binary assets (`public/assets/*`, `public/certificates/*`) directly to GitHub via the Contents API, triggering Vercel rebuilds.
- **Ephemeral Server & Client State:** IP rate limits (`ipBuckets`, `contactIpBuckets`, `loginFailBuckets`) and contact deduplication (`recentContactHashes`) live in bounded Node `Map` structures (capped at `2000` keys / pruned per window); theme preference and Ask AI conversations persist in browser `localStorage` (`ajij-preloader-seen` uses `sessionStorage`).

---

## K. Authentication and Security

- **Password & Session Security:** Salted `scrypt` verification (`ADMIN_PASSWORD_HASH`) via `crypto.timingSafeEqual` (or SHA-256 fallback if `ADMIN_PASSWORD` is used), `24h` HMAC-SHA256 signed `HttpOnly` `SameSite=Lax` cookie (`ajij_admin_session`, `Secure` on HTTPS), resilient null-prototype cookie parser (`parseCookies`), and `5`-failure / `15m` IP brute-force lockout (`429`).
- **CSRF Defense:** `verifyAdminCsrf` enforces `Sec-Fetch-Site`, `Origin`/`Referer` host verification, and `X-Admin-Action: 1`.
- **XSS, Prototype Pollution & Upload Safety:** Zero `dangerouslySetInnerHTML`; `SafeMarkdown` restricts links to safe `/path` (blocking `//`) and `http(s):`; `deepSanitizeOverrides` blocks `__proto__`/`constructor`/`prototype` keys and unsafe URL schemes; `sanitizeHref` guards frontend links & admin previews; binary magic-byte validation (`%PDF-`, JPEG, PNG, WebP) blocks SVGs and malformed uploads.
- **HTTP Headers & Prompt Guardrails:** Security headers (`nosniff`, `SAMEORIGIN`/`DENY`, `strict-origin-when-cross-origin`, `Permissions-Policy`, `/admin` and `/_seo/*` `X-Robots-Tag: noindex, nofollow`), `0` vulnerable packages reported by `npm audit`, and Rule #10 prompt-injection resistance in `buildSystemPrompt()`.

---

## L. SEO and Structured Data

- **Pre-Rendered Crawler Shells (`scripts/build-seo.mjs`):** `npm run build` outputs `dist/index.html` and `20` `dist/_seo/*.html` files (`21` HTML shells total) containing full head tags, Schema.org `@graph` JSON-LD, semantic links, and visible `<div id="root">` crawler fallback copy including `Ajij Shaikh (Shaikh Ajij Rafik)`.
- **Dynamic Runtime Head Sync (`RouteMeta.tsx`):** Consumes `src/data/seoDescriptions.json` (`123–150` chars across all `19` canonical sitemap URLs; homepage `147` chars), preserving `meta[description]`, `og:description`, `twitter:description`, canonical URL, and `robots` parity.
- **JSON-LD (`@graph`):** Emits `Person` (`name: "Ajij Shaikh"`, `alternateName: "Shaikh Ajij Rafik"`, `affiliation: Sanjivani College of Engineering, Kopargaon`, `sameAs`: verified GitHub, LinkedIn, HackerRank, Unstop, site URL), `WebSite`, `ProfilePage` (`/` and `/about`), `BreadcrumbList`, and `SoftwareSourceCode` / `CreativeWork` per project.

---

## M. Google and Bing Indexing Readiness

- **Sitemap (`server/index.js` -> `/sitemap.xml`):** Dynamically outputs `19` canonical HTTPS URLs using per-route genuine `<lastmod>` dates generated from tracked source commit/modification dates (`server/sitemapLastmod.json`), excluding `/achievements` alias, `/admin`, `/api/*`, and `/404`.
- **Verification & IndexNow (`public/googleb27369d9d97e146c.html`, `public/eb0515e9c2a1dd5cdea5176050ea5eda.txt`):**
  - **Completed Actions:** Verified live Google HTML verification and IndexNow key verification (`HTTP 200`); verified `.indexnow-cache.json` (`19` URLs previously submitted `2026-12-09T08:29:36.878Z`); ran `npm run indexnow -- --dry-run` (skipped because sitemap `<lastmod>` stayed `2026-12-06`), verified dry-run `--force` payload, and submitted the `19` canonical URLs changed by `2d9ffd6` once to `api.indexnow.org` (`HTTP 200` on `2026-12-10`); observed `Googlebot/2.1` fetching `/robots.txt` on `dpl_5kSB7qdaZr5JrQ4PZvtbaFdHxG6f` (`2026-12-10T15:27:27Z`, `HTTP 200`, `wafAction: Allow`).
  - **Pending External Actions:** Check Google Search Console (**Page Indexing report** & **URL Inspection tool**) and **Bing Webmaster Tools** (**URL Inspection**, **Site Scan**, **IndexNow** reports) manually, as direct account access is unavailable in this workspace.
  - **Limitations & Lifecycle Distinction:** IndexNow notifies Bing/participating search engines only (not Google); `.indexnow-cache.json` keys off sitemap `<lastmod>` rather than HTML content diffs; technical readiness (`HTTP 200`, valid sitemap, canonicals, JSON-LD, IndexNow `200`) does **not** prove Google or Bing have indexed any URL.
- **Legacy Alias Note:** `https://portfolioooo-bice.vercel.app` is no longer linked to `ajij-shaikh-portfolio` (the old `portfolioooo` project was deleted and the alias currently returns `HTTP 404` with no redirect configured; if reclaimable under your account, an optional permanent redirect can be attached manually via Vercel).

---

## N. OpenAI and Other AI Crawler Access & External References

- **`robots.txt` Policy (`public/robots.txt`):** Explicitly allows `OAI-SearchBot`, `ChatGPT-User`, `Googlebot`, `Bingbot`, `PerplexityBot`, and `Applebot` on `/` while disallowing `/admin` and `/api/`; disallows `GPTBot` model-training crawling on `/`.
- **Vercel Firewall:** Managed `AI Bots: Allow`, `Bot Protection: Off`, `Attack Mode: Off`, `No IP blocks`, `0` custom blocking rules.
- **Observed Production Crawler Evidence (`openai.com/searchbot.json` & `chatgpt-user.json`):**
  - **Genuine `OAI-SearchBot`:** IPs `51.8.102.16` (`2026-12-10T13:18:42Z`, `HTTP 200`) and `51.8.102.44` (`2026-12-09T23:00 UTC`), verified inside OpenAI's official `51.8.102.0/24` prefix, fetched `/robots.txt` (`wafAction: Allow`). Neither IP had crawled `/` or project pages inside the observable 24-hour Vercel Hobby traffic/12-hour CDN log retention window (`NOT VERIFIED` beyond `24h`).
  - **Genuine `ChatGPT-User`:** IPs `9.129.55.250` and `9.129.55.245`, verified inside OpenAI's `9.129.0.0/16` prefix, fetched `/`, `/sitemap.xml`, and `/api/ai/status` (`HTTP 200`, `wafAction: Allow`).
  - **Simulated Requests:** `18` firewall-logged hits from Indian IP `152.56.3.153` carrying a test `OAI-SearchBot` User-Agent reflect audit HTTP checks rather than genuine OpenAI crawls.
- **External Identity & Repository Audit (`2026-12-10`):**
  - **Public GitHub (`Ajijars`):** `Ajijars` (`HTTP 200`, links `blog` -> `ajij-shaikh-portfolio.vercel.app`) hosts real project repos `Vapaar-Insight`, `Vyapaar-view-Customer-Lifetime-Value-Prediction-CLV-` (with Vercel homepage), `Offline-Workspace-EurekaX`, `EurekaX_Offline_Industry_Workspace`, `aqi-predictor`, and `Ajij-Portfolio` (`16` public repos; none currently set GitHub `description` or `topics`, and `Ajijars/Ajijars` profile README returns `404`).
  - **Public Profile Links:** `hackerrank.com/profile/Its_Ajij_Shaikh` (`301 -> 200`), `unstop.com/u/ajijsha96447` (`200`), and `linkedin.com/in/ajij-shaikh` (`999` automated-fetch wall). Prepared GitHub README drafts and LinkedIn/external authority recommendations await owner application (not altered externally).
- **LLM Context:** `/llms.txt` (`8.0 KB`) and `/llms-full.txt` (`9.4 KB`) serve `text/plain; charset=utf-8` grounded summaries with `Ajij Shaikh (Shaikh Ajij Rafik)`, college, education, skills, completed vs. concept projects, and verified profiles.

---

## O. Project Setup Instructions

```powershell
# 1. Install dependencies
npm install

# 2. TypeScript verification (client + node build/API scripts)
npm run typecheck
npx tsc -p tsconfig.node.json --noEmit

# 3. Local development (run backend API & Vite dev server in separate terminals)
npm run server
npm run dev

# 4. Production build (compiles TypeScript, bundles Vite app, generates 21 SEO shells & llms*.txt)
npm run build

# 5. Preview production build locally with Express API on http://127.0.0.1:3001
$env:NODE_ENV="production"; npm run server
# or static Vite preview only (without /api/* endpoints):
npm run preview

# 6. Utilities
npm run hash-password
npm run indexnow -- --dry-run
```

---

## P. Environment Variables (Names & Purpose Only)

Configure locally in `.env` (gitignored) or Vercel Project Environment Variables. Never expose secret values.

| Variable Name | Scope | Purpose & Feature | Live Production Status |
| :--- | :--- | :--- | :--- |
| `PORT` / `HOST` | Server | Local Express port (`3001`) and bind host | Local runtime only |
| `ADMIN_USERNAME` | Server | `/admin` CMS login username | Configured |
| `ADMIN_PASSWORD_HASH` | Server | Salted `scrypt:...` password hash (`npm run hash-password`) | Configured (`usingPasswordHash: true`) |
| `ADMIN_PASSWORD` | Server | Optional plaintext/SHA-256 fallback if hash unset | Omitted (hash active) |
| `ADMIN_SESSION_SECRET` | Server | HMAC-SHA256 signing secret for `24h` session cookies | Configured (`usingExplicitSessionSecret: true`) |
| `GITHUB_TOKEN` | Server | Fine-grained PAT (`Contents: Read & Write`) for CMS commits | Configured |
| `GITHUB_OWNER` / `GITHUB_REPO` / `GITHUB_BRANCH` | Server | Override CMS target repo (`Ajijars` / `Ajij-Portfolio` / `main`) | Optional defaults |
| `AI_PROVIDER` | Server | `/ask-ai` backend provider (`gemini`, `openai`, or `groq`) | Unconfigured (default `gemini`) |
| `GEMINI_API_KEY` / `GEMINI_MODEL` | Server | `/ask-ai` Google Gemini credentials & model (`gemini-2.5-flash`) | Unconfigured (`/api/ai/status` -> `false`) |
| `OPENAI_API_KEY` / `OPENAI_BASE_URL` / `OPENAI_MODEL` | Server | `/ask-ai` OpenAI/Groq-compatible credentials | Unconfigured |
| `RESEND_API_KEY` / `CONTACT_RECEIVER_EMAIL` / `CONTACT_FROM_EMAIL` | Server | `/contact` email delivery via Resend API | Unconfigured (`/api/contact/status` -> `false`) |
| `CONTACT_WEBHOOK_URL` | Server | `/contact` alternative HTTP(S) webhook endpoint | Unconfigured |
| `SITE_URL` / `VITE_SITE_URL` | Server & Client | Canonical site origin (default `https://ajij-shaikh-portfolio.vercel.app`) | Optional override |
| `VITE_GA_MEASUREMENT_ID` | Client | Optional GA4 measurement ID (`G-...`) | Unconfigured (no GA scripts loaded) |
| `INDEXNOW_KEY` | Server / CLI | Overrides static `public/<key>.txt` key | Optional override |

---

## Q. Hosting and Deployment

- **Hosting Architecture:** Vercel Edge Static CDN for `dist/` + `_seo/*.html` rewrites, paired with Vercel Serverless Function `api/index.js` (`server/index.js`, `iad1`).
- **Deployment Process:** Pushes to `origin/main` or `vercel --prod` build `npm run build` and deploy static CDN + `api/index.js`.
- **Production URLs:** Canonical production domain `https://ajij-shaikh-portfolio.vercel.app/` (`ajij-shaikh-portfolio-ajijshaikh2005-8980s-projects.vercel.app` team alias). Legacy `portfolioooo-bice.vercel.app` is disconnected (`HTTP 404`, no redirect).

---

## R. Performance Measurements

- **Optimized Static Media (`public/`):**
  - `public/og-image.png`: compressed from `561,601` bytes to `206,019` bytes (`-63.3%`) at `1200x630`.
  - `public/assets/ajij-portrait-cutout.png`: compressed from `310,233` bytes to `68,190` bytes (`-78.0%`) PLUS generated `public/assets/ajij-portrait-cutout.webp` at `31,482` bytes (`-89.9%` vs original PNG), delivered via `<picture>` on Hero & About.
  - `public/assets/ajij-portrait.jpg`: optimized to `48,013` bytes (progressive JPEG).
- **Production Bundle Sizes (`vite build`):** Main entry `dist/assets/index-*.js` `383.14 kB` (`111.92 kB` gzip — includes eagerly loaded `HomePage` to prevent landing CLS), `vendor` `51.83 kB` (`18.32 kB` gzip), `motion` `210.61 kB` (`74.07 kB` gzip), `icons` `43.58 kB` (`8.82 kB` gzip), `index-*.css` `104.19 kB` (`16.69 kB` gzip); secondary routes remain code-split (`5–34 kB`, Admin `103.17 kB`).
- **Local Production Chrome CDP Measurements (`127.0.0.1`, `1440x900`):**
  - **TTFB:** `18 ms` | **FCP:** `424 ms` | **LCP:** `928 ms` (improved from `1,212 ms` pre-optimization) | **CLS:** `0.0005` (reduced from `0.4366` before fixing `Suspense` fallback / eager `HomePage` loading).
  - *Note:* Lighthouse CLI is not installed on this workstation, so Lighthouse numerical scores are not claimed.

---

## S. Accessibility Status

- Verified WCAG essentials across `320px–1440px` viewports: semantic landmarks, `"Skip to main content"` first `Tab` stop, sequential headings (`H1 -> H2 -> H3 -> H4` on `/` with Recruiter Snapshot), `useDialogA11y` focus trap + `Escape` restoration on lightbox/project/skill/achievement/mobile drawers, `role="tablist"`/`role="tabpanel"` + `ArrowLeft`/`ArrowRight`/`Home`/`End` keyboard support on `ProjectArchitectureDiagram`, accessible comparison matrix toggles (`aria-pressed`), dark-mode button contrast `#047857` (`5.48:1`), and `prefers-reduced-motion` scroll & animation guards.

---

## T. Known Limitations

- **Unconfigured External Integrations:** `/ask-ai` (`GEMINI_API_KEY` / `OPENAI_API_KEY`), `/contact` (`RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL` or `CONTACT_WEBHOOK_URL`), and optional GA4 (`VITE_GA_MEASUREMENT_ID`) require Vercel environment configuration before live LLM chat replies or email/webhook delivery operate.
- **Serverless In-Memory Buckets:** Rate limiters and `recentContactHashes` live per Express instance and reset across cold starts.
- **Single-Admin Model & 200 SPA Fallback:** `/admin` supports one administrator identity (`ADMIN_USERNAME`); unknown non-API client routes return `HTTP 200` from the SPA catch-all before React renders `NotFoundPage` (`noindex, follow`); `/_seo/*` shells rely on `X-Robots-Tag: noindex, nofollow`.
- **Placeholder/External Link Advisories:** `priorQualifications` in `src/data/education.ts` keep generic board labels (`Higher Secondary Board` / `Secondary School Board`); two Coursera verification URLs in `src/data/achievements.ts` use `lnkd.in` shortlinks; the linked `Vyapaar Insights` Railway demo (`https://vyapar-project-production.up.railway.app/`) currently returns `HTTP 404` while Vercel deployments `https://vyapaar-insight-main.vercel.app/` and `https://vyapaar-view-customer-lifetime-valu.vercel.app/` return `HTTP 200`; external GitHub repos (`Offline-Workspace-EurekaX`, `Vapaar-Insight`, `aqi-predictor`) are not yet linked in `src/data/projects.ts` and currently contain uncleaned `.env` (`EurekaX`) / `telegram_config.json` (`Vyapaar`) files that should be secured/purged before linking publicly.

---

## U. Completed Versus Concept Projects

| Project | Slug | Status | Category | Availability |
| :--- | :--- | :--- | :--- | :--- |
| **Vyapaar Insights** | `vyapaar-insights` | **Completed** | AI / ML | Case Study + Legacy Railway URL (`HTTP 404` observed; active Vercel repos exist under `Ajijars`) |
| **EurekaX – Local LLM Assistant** | `eurekax-local-llm-assistant` | **Completed** | AI / ML | Case Study + Interactive 3-Stage Architecture Visualizer |
| **AQI Prediction System** | `aqi-prediction-system` | **Completed** | AI / ML | Case Study + Interactive 3-Stage Architecture Visualizer |
| **Movie Analytics Dashboard** | `movie-analytics-dashboard` | **Concept** | Data Analytics | Case Study (Conceptual scope) |
| **Travel Itinerary Planner** | `travel-itinerary-planner` | **Concept** | Python | Case Study + Conceptual Architecture Flow |
| **Mentor Connect App** | `mentor-connect-app` | **Concept** | Web Development | Case Study (Conceptual scope) |
| **Smart Queue Management System** | `smart-queue-management-system` | **Concept** | Web Development | Case Study (Conceptual scope) |
| **Air Pollution Micro-Monitoring Network** | `air-pollution-micro-monitoring-network` | **Concept** | IoT | Case Study + Conceptual Hardware Flow |
| **Student Marketplace** | `student-marketplace` | **Concept** | Web Development | Case Study (Conceptual scope) |

---

## V. Latest Development Changelog

- **AI Search & Identity Consistency:** Added visible `Ajij Shaikh (Shaikh Ajij Rafik)` linkage across [src/components/Footer/Footer.tsx](src/components/Footer/Footer.tsx), [src/data/about.ts](src/data/about.ts), [src/pages/Home/HomePage.tsx](src/pages/Home/HomePage.tsx), and pre-rendered HTML ([scripts/build-seo.mjs](scripts/build-seo.mjs)) to match Schema.org `Person.alternateName` and `/llms.txt`.
- **New Features Implemented:** Built Recruiter Snapshot & Completed Builds below-Hero section on `/`; added Status Filter, Sort, and Side-by-Side Comparison Matrix (`ProjectComparisonPanel.tsx`) on `/projects`; added Interactive Project Architecture Visualizer (`ProjectArchitectureDiagram.tsx`) on `/projects/:slug`; fixed Completed-project screenshot gallery placeholder phrasing (`Visual Preview Placeholder`).
- **Performance & Asset Optimization:** Compressed `og-image.png` (`-63.3%`), compressed `ajij-portrait-cutout.png` (`-78.0%`) and added `ajij-portrait-cutout.webp` (`31.5 KB`) via `<picture>`, optimized `ajij-portrait.jpg`; eagerly imported `HomePage` and raised `PageLoaderFallback` height to `min-h-[100svh]` to eliminate landing `Suspense` layout shift (`CLS` `0.4366 -> 0.0005`).
- **Security Hardening:** Applied `sanitizeHref` on new `HomePage` live demo links and added explicit prompt-injection & secret-refusal guardrail rule #10 in `server/knowledgeBase.js`.
- **Bing Crawl Discovery, Static Case-Study Enrichment & Unstop Profile (`2026-12-11`):** Added `Unstop` profile pills to `/about` (`AboutPage.tsx`, `build-seo.mjs`), enriched all `19` pre-rendered crawler HTML shells with full verified sections + related-project links (`22–54 -> 99–416` `<main>` words), replaced `/projects?project=` cross-links with canonical `/projects/:slug` links across `HomePage`/`SkillsPage`/`JourneyPage`/`experience.ts`, added `/projects/:slug/` trailing-slash rewrites in `vercel.json`, generated `public/favicon.ico`, and added per-route `server/sitemapLastmod.json` tracking in `server/index.js`.

---

## Bing Crawling, Discovery and Indexing Diagnosis

- **Audit Date:** `2026-12-11` (evaluating live production commit `2d9ffd6`, local fixes pending deployment).
- **Observed URL Inspection Evidence (User-Reported + Screenshots `2026-12-11 09:52 IST`):**
  - `/about` (**Bing Index** tab): `Indexed successfully — URL can appear on Bing`, showing `1` older SEO/GEO warning (`Meta Description too long or too short`) and `1 Markup type found`.
  - `/about` (**Live URL** tab, tested `2026-12-11 09:52 IST`): `URL can be indexed by Bing`, `No SEO/GEO issues found`, `2 Markup types found`.
  - `/projects/movie-analytics-dashboard`, `/projects/aqi-prediction-system`, and other inner URLs: **Bing Index** shows `Discovered but not crawled`, whereas **Live URL** shows `URL can be indexed by Bing`, `No SEO/GEO issues found`, `2 Markup types found`.
- **Bing Index vs. Live URL Distinction:** `Live URL` performs a real-time fetch against production (`2d9ffd6`), confirming the updated `148`-character `/about` meta description and dual markup (`Schema.org` + `Open Graph`). The `Bing Index` tab reflects Bing's older cached snapshot prior to commits `0f0fe04`/`8adeb5c`/`2d9ffd6`; passing `Live URL` proves technical indexability, **not** that all `19` pages are already indexed.
- **Root Causes Confirmed & Eliminated:**
  - **Eliminated Technical Blockers:** Verified across all `19` live canonical URLs as `Bingbot`: `HTTP 200`, `x-robots-tag: null` (`/_seo/*` `noindex, nofollow` header in `vercel.json` does **not** leak onto rewritten canonical paths), `<meta name="robots" content="index, follow">`, valid self-referencing canonicals, single descriptions (`123–150` chars), and valid JSON-LD. `/robots.txt` explicitly allows `Bingbot` on `/`.
  - **Vercel Firewall Findings:** Managed rules show `Bot Protection: Off`, `AI Bots: Allow`, `BotID: Basic`, zero custom blocks; Vercel Firewall recorded `132/132` verified `msnbot-*.search.msn.com` requests (`40.77.167.*`, `52.167.144.*`, `157.55.39.222` matching `bingbot.json`) with action `Allow`. However, within the 24-hour window `Bingbot` only fetched `/robots.txt`, `/`, `/experience`, `/about` (Live URL test), and JS/CSS assets (`0` verified hits on `/projects`, `/projects/*`, `/skills*`, `/education`, `/journey`, `/ask-ai`, `/contact`).
  - **Confirmed Weaknesses (`2d9ffd6` Pre-Fix State):**
    1. *Ultra-thin static pre-rendered `<main>` HTML:* `scripts/build-seo.mjs` previously emitted `36–54` `<main>` words on `/projects/:slug` pages (`0` related-project links) and `22–33` `<main>` words (`<h1>` + 1 sentence, `0` `<main>` links) on `/journey`, `/ask-ai`, `/contact`, and `/education`.
    2. *Suboptimal internal linking:* `SkillsPage.tsx`, `JourneyPage.tsx`, and `experience.ts` linked to `/projects?project=<slug>` modals instead of canonical `/projects/<slug>` pages; `/` static HTML omitted `/projects/smart-queue-management-system`, `/projects/air-pollution-micro-monitoring-network`, `/projects/student-marketplace` and React `<main>` lacked `/about`, `/journey`, and Concept prototype links.
    3. *Stagnant global `<lastmod>` & soft-404 favicon noise:* `server/index.js` emitted `2026-12-06` for all `19` sitemap URLs; `/favicon.ico` fell through `/(.*) -> /index.html` returning `HTTP 200` HTML (correlating with `msnbot-40-77-167-26` loading `NotFoundPage` JS); `/projects/:slug/` trailing slashes lacked rewrites in `vercel.json`.
    4. *Low external backlinks & crawl budget allocation (external factor):* New `.vercel.app` portfolios with few external links receive modest initial Bingbot crawl quotas (`2–3` HTML routes/day observed).
- **Fixes Applied Locally (Pending Deploy):**
  - Enriched all `19` pre-rendered HTML shells in `scripts/build-seo.mjs` via TypeScript AST extraction (`22–54` -> `99–416` `<main>` words grounded strictly in verified data files; added Related Projects + Prev/Next links across case studies; kept Concept projects explicitly labeled Concept).
  - Canonicalized internal cross-links (`SkillsPage.tsx`, `JourneyPage.tsx`, `src/data/experience.ts`) from `/projects?project=<slug>` to `/projects/<slug>`, and added `/about`, `/journey`, and Concept prototype links cleanly inside `HomePage.tsx` (`#recruiter-snapshot`).
  - Verified full static & hydrated internal link graph locally: all `18` non-home URLs are `1` click from `/` in `<main>`, every project has `5–9` incoming contextual `<main>` links and `3–5` outgoing links, and `0` `?project=` link leaks remain (`32/32` headless Chrome viewport checks `320–1440px` passed with `0` overflow / `0` console errors).
  - Generated `public/favicon.ico` (`890` bytes, valid `200 image/x-icon`), wired `<link rel="icon" href="/favicon.ico" sizes="any" />` in `index.html`, added trailing-slash rewrites for all `9` `/projects/:slug/` paths in `vercel.json`, and implemented genuine per-route `server/sitemapLastmod.json` tracking in `scripts/build-seo.mjs` + `server/index.js`.
- **IndexNow Status:** Live verification key `/eb0515e9c2a1dd5cdea5176050ea5eda.txt` returns `HTTP 200`; local `npm run indexnow -- --dry-run` verified (`skipped` because live production still serves `2026-12-06` until the new build is deployed). Do **not** submit IndexNow again before deploying these changes.
- **Remaining External Actions:** (1) Authorize commit, GitHub push, and Vercel deployment; (2) Trigger a single `npm run indexnow -- --dry-run` -> `npm run indexnow` after production deploys; (3) Clean committed `.env` / `telegram_config.json` from external GitHub repos (`Offline-Workspace-EurekaX`, `Vapaar-Insight`) and apply portfolio backlinks across GitHub, LinkedIn, and Unstop; (4) Fix or update `Vyapaar Insights`'s Railway `demoUrl` (`HTTP 404` -> verified `vyapaar-insight-main.vercel.app` when approved); (5) Allow time for Bingbot's natural re-crawl schedule rather than repeatedly clicking `Request indexing`.

---

## W. Future Improvements

1. Configure `GEMINI_API_KEY` (or OpenAI/Groq credentials) and `RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL` (or `CONTACT_WEBHOOK_URL`) in Vercel when ready to activate live Ask AI and Contact delivery.
2. Add verified public `githubUrl` repositories and application screenshots (`gallery`) to completed builds when ready to share code/visuals publicly.
3. Monitor Google Search Console (**Page Indexing report** & **URL Inspection tool**) and **Bing Webmaster Tools**, maintain consistent portfolio links across GitHub/LinkedIn, and optionally attach a `308` redirect on `portfolioooo-bice.vercel.app` only if reclaimed under Vercel domains.
4. Upgrade rate limiting to a shared store (e.g., Upstash Redis / Vercel KV) if strict cross-instance rate enforcement becomes necessary.
