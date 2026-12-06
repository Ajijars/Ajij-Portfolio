# Ajij Shaikh Developer Portfolio — Detailed Project Overview

## 1. Executive Summary

A full-stack, responsive developer portfolio and GitHub-backed micro-CMS engineered for **Ajij Shaikh** (B.Tech Computer Engineering student at Sanjivani College of Engineering, Kopargaon, Expected Graduation: 2028).

- **Live Production URL:** https://ajij-shaikh-portfolio.vercel.app
- **GitHub Repository (`main`):** https://github.com/Ajijars/Ajij-Portfolio
- **Architecture Style:** React 19 + TypeScript + Vite 6 Single-Page Application paired with an Express 4 Node.js backend, deployable either as a single standalone Node server or natively on **Vercel CDN + Serverless Functions (`api/index.js`)**.
- **Visual Language:** Minimalist layout paired with an Emerald Glassmorphism system (`tokens.css` & `global.css`), organic animated SVG gradient blobs (`GradientBlob.tsx`), multi-variant flowing SVG wave separators (`WaveDivider`), GPU-accelerated Framer Motion transitions, and full Light/Dark theme persistence.

---

## 2. System Architecture & Request Flow

```mermaid
flowchart LR
  User["Visitor or Admin Browser"] -->|"Static Pages & Assets"| CDN["Vercel Edge CDN (dist/)"]
  User -->|"/api/* & /sitemap.xml"| Rewrites["vercel.json Rewrites"]
  Rewrites --> Entry["api/index.js (VERCEL=1 Serverless Entry)"]
  Entry --> Express["server/index.js (Express 4 + trust proxy)"]

  Express -->|"/api/ai/*"| AI["Gemini / OpenAI / Groq SSE Stream + Knowledge Base"]
  Express -->|"/api/contact/*"| Contact["Resend Email API or Webhook + Dedupe & Rate Limit"]
  Express -->|"/api/admin/*"| Admin["server/adminRoutes.js (scrypt + HMAC Cookie + GitHub Contents API)"]
  Admin -->|"Commits src/data/overrides.json or PDF"| GitHub["GitHub: Ajijars/Ajij-Portfolio (main)"]
  GitHub -->|"Auto-Triggers Build"| CDN
```

### Dual Deployment Mode
- **Vercel Production (`VERCEL=1`):** `vercel.json` routes `/api/(.*)` and `/sitemap.xml` to `api/index.js` (which default-exports the Express `app` from `server/index.js`). All static files (`dist/assets/*`, `favicon.svg`, `robots.txt`, `Ajij-Shaikh-Resume.pdf`) and SPA fallback routes `/(.*)` → `/index.html` are served directly from Vercel CDN. In `server/index.js`, static `dist/` serving is explicitly skipped when `process.env.VERCEL` is set.
- **Standalone Node Production (`NODE_ENV=production` without `VERCEL`):** Express serves `/assets` with 1-year immutable cache headers, root static assets with 1-hour cache headers, and fallback `index.html` with `no-cache`, binding `0.0.0.0:PORT` (suitable for Render, Railway, Docker, or local production verification).

---

## 3. Technology Stack & Scripts

Sourced directly from `package.json`, `index.html`, and `vite.config.ts`:

| Layer | Technologies & Versions |
| :--- | :--- |
| **Frontend Core** | React `^19.0.0`, React DOM `^19.0.0`, React Router DOM `^7.2.0`, TypeScript `~5.7.2` |
| **Build & Bundling** | Vite `^6.2.0`, `@vitejs/plugin-react` `^4.3.4`, `@tailwindcss/vite` `^4.0.9`, Tailwind CSS `^4.0.9` |
| **Animation & Icons** | Framer Motion `^12.4.7`, GSAP `^3.12.7`, Lucide React `^0.475.0` |
| **Typography** | Google Fonts: `Plus Jakarta Sans`, `Inter`, `Manrope`, `JetBrains Mono` |
| **Backend & Serverless** | Express `^4.21.2`, `dotenv` `^16.4.7`, Node.js built-ins (`node:crypto`, `node:fs`, `node:path`, `node:url`) |
| **Hosting & CMS** | Vercel (CDN + Node Serverless Function) & GitHub REST Contents API (`Ajijars/Ajij-Portfolio`) |

### NPM Scripts (`package.json`)
- `npm run dev` — Starts Vite dev server (`vite.config.ts` proxies `/api` to `http://127.0.0.1:3001`)
- `npm run server` — Starts Express backend (`node server/index.js`)
- `npm run typecheck` — Runs strict TypeScript validation (`tsc --noEmit`)
- `npm run build` — Runs project TypeScript build + Vite production bundle (`tsc -b && vite build`) with manual Rollup chunks (`vendor`, `motion`, `icons`)
- `npm run preview` — Previews built `dist/` bundle via Vite
- `npm run hash-password` — Generates a salted `scrypt` password hash for `ADMIN_PASSWORD_HASH` (`node scripts/hash-password.mjs`)

---

## 4. Complete File & Directory Inventory

### Root & Serverless Config
- `index.html` — Root HTML document (`title: Ajij Shaikh Portfolio`, Google Fonts, SEO/OpenGraph/Twitter meta defaults, `#087443` theme color)
- `package.json` & `package-lock.json` — Dependencies and workspace scripts
- `tsconfig.json`, `tsconfig.app.json` (`resolveJsonModule: true`, `strict: true`, `noUnusedLocals: true`), `tsconfig.node.json`
- `vite.config.ts` — React & Tailwind v4 Vite plugins, `/api` dev proxy (`127.0.0.1:3001`), manual Rollup chunk splits
- `vercel.json` — Production rewrites (`/api/(.*)` → `/api/index.js`, `/sitemap.xml` → `/api/index.js`, `/(.*)` → `/index.html`)
- `api/index.js` — Vercel Serverless Function entrypoint (`export default app` from `../server/index.js`)
- `scripts/hash-password.mjs` — Interactive/CLI salted `scrypt` hash generator for Admin credentials
- `.env.example` & `.gitignore` — Safe environment variable template and exclusions (`node_modules`, `dist`, `.env`, `.env.*`, `.vercel`)

### Public Static Assets (`public/`)
- `public/favicon.svg` — Custom emerald developer brand icon
- `public/robots.txt` — Search crawler allow-all policy referencing `/sitemap.xml`
- `public/assets/Ajij-Shaikh-Resume.pdf` — Downloadable PDF resume (`95,640` bytes) synced from user's verified LaTeX export

### Backend Server (`server/`)
- `server/index.js` (558 lines) — Express server, security headers, `trust proxy`, AI SSE chat proxy, Contact delivery handler, health check, dynamic `/sitemap.xml`, API JSON 404 guard, and standalone static hosting
- `server/adminRoutes.js` (458 lines) — `/api/admin` Express router: `scrypt`/SHA-256 constant-time verification, HMAC-SHA256 `HttpOnly` cookie sessions, brute-force rate limiter, GitHub Contents API read/commit with `409` SHA conflict retry, and `%PDF-` magic-header validated resume PDF upload
- `server/knowledgeBase.js` (384 lines) — Grounded portfolio knowledge base with live `src/data/overrides.json` merge (`buildEffectiveKnowledgeBase()`, `getSitemapProjectSlugs()`, `buildSystemPrompt()`) enforcing strict zero-fabrication rules

### Frontend Core, Styling & Context (`src/`)
- `src/main.tsx` — React 19 `StrictMode` mount (`createRoot`) + global stylesheet entry
- `src/App.tsx` (135 lines) — `ErrorBoundary`, Framer `MotionConfig` (`reducedMotion="user"`), `ThemeProvider`, `UIProvider`, `BrowserRouter`, lazy-loaded code-split pages wrapped in `AnimatePresence` + `Suspense`, `RouteMeta`, `ScrollToTop`, `Preloader`, `ScrollProgress`, `CustomCursor`, skip-to-content link, `Navbar`, `Footer`, `ActionModals`, `CommandPalette`
- `src/styles/tokens.css` (74 lines) — CSS custom properties for Light & Dark themes
- `src/styles/global.css` (276 lines) — Tailwind v4 import, `@custom-variant dark`, Glassmorphism utilities, animated emerald text shimmer, dot matrix & aurora gradients, GPU keyframes, mobile backdrop optimization, and `prefers-reduced-motion` overrides
- `src/context/ThemeContext.tsx` (38 lines) — Light/Dark mode persisted in `localStorage` (`ajij-portfolio-theme`), toggling `data-theme` attribute & `.dark` class
- `src/context/UIContext.tsx` (92 lines) — Global modal state (`isResumeModalOpen`, `unconfiguredNotice`, `isCommandPaletteOpen`), `Cmd/Ctrl+K` listener, and one-click PDF download (`triggerResumeDownload`)

### Reusable Components (`src/components/`)
- `DesignSystem/GradientBlob.tsx` (119 lines) — `GradientBlob` (`emerald`, `mint`, `aurora`) + per-page `PageAmbientBackdrop` (`11` presets)
- `DesignSystem/GlassPrimitives.tsx` (117 lines) — `GlassCard` (`default`, `frosted`, `white`, `mint`, `panel`), `RevealText` (blur-to-sharp entrance), `GradientText`, `SectionHeading`
- `Animations/MotionPrimitives.tsx` (201 lines) — `Reveal`, `SwooshUnderline`, `TypewriterRoles`, `MagneticWrapper`, `WaveDivider` (`organic`, `layered`, `floating`, `liquid` SVG transitions)
- `Effects/CustomCursor.tsx` (62 lines) — Desktop-only (`pointer: fine`) spring-smoothed ambient spotlight aura & interactive ring
- `Effects/Preloader.tsx` (48 lines) — Session-once 450ms branded initial loader (`sessionStorage: ajij-preloader-seen`)
- `Effects/ScrollProgress.tsx` (19 lines) — Top fixed 3px emerald gradient reading progress bar
- `Navbar/Navbar.tsx` (347 lines) — Transparent (`backdrop-blur-md`) compact bar (`h-12 sm:h-14`), auto-hidden at scroll top on `/` (`scrollY <= 40`) and revealed on scroll, Skills dropdown menu (`Technical Skills` + `Achievements & Certifications`), `⌘K` Command Palette trigger, Dark/Light toggle, `Resume` CTA button, and responsive mobile drawer
- `Footer/Footer.tsx` (225 lines) — Glass-mint 3-column footer (Brand Summary, Explore, Journey, Connect buttons), discreet `Admin` lock link (`/admin`), and `Back to top` button (omits redundant Resume button)
- `CommandPalette/CommandPalette.tsx` (295 lines) — `Cmd/Ctrl+K` quick launcher searching navigation routes, all projects, theme toggle, and resume download with keyboard navigation
- `Chat/SafeMarkdown.tsx` (114 lines) — Safe markdown renderer for Ask AI responses preventing raw HTML injection
- `Modals/ActionModals.tsx` (229 lines) — Resume PDF modal fallback + unconfigured external link fallback dialog
- `Modals/ProjectDetailsModal.tsx` (258 lines) — Quick preview modal synced with URL query `?project=<slug>`
- `Modals/CertificateViewerModal.tsx` (248 lines) — Credential proof & verification viewer modal
- `Modals/SkillDetailsModal.tsx` (151 lines) — Interactive skill detail dialog linking directly to related projects
- `Visuals/PortraitOrAbstractFrame.tsx` (344 lines) — Interactive 3D tilt & levitating hero/about frame (`ajij.workspace.ts` snippet, animated *Signal & Insights* bars, halo ring, floating `Data Science`, `AI / ML`, `Full-Stack`, `</>` badges)
- `Visuals/ProjectThumbnails.tsx` (240 lines) — `9` bespoke inline SVG project artworks (`vyapaar`, `eurekax`, `aqi`, `travel`, `mentor`, `movie`, `queue`, `pollution`, `marketplace`)
- `Visuals/SkillIcon.tsx` (189 lines) — Uniform color-keyed icon badge library (`48`+ skill icon mappings)
- `SEO/RouteMeta.tsx` (129 lines) — Dynamic route-aware `document.title`, `meta[name="description"]`, Open Graph, Twitter cards, canonical link, and `robots` directives (`noindex, follow` on 404s; `noindex, nofollow` on `/admin`)
- `ErrorBoundary.tsx` (37 lines) — Top-level React error boundary with reload recovery

### Data Layer (`src/data/`)
- `src/data/overrides.json` & `src/data/overrides.ts` (320 lines) — GitHub-backed CMS override payload & typed merge helpers (`applyProfileOverrides`, `applyProjectOverrides`, `applySkillOverrides`, `applyAchievementOverrides`, `createProjectRecordFromCustom`)
- `src/data/profile.ts` (153 lines) — Verified identity, bio, `animatedRoles`, `heroShowcaseBadge` (`Data / Science`), `resumeUrl` (`/assets/Ajij-Shaikh-Resume.pdf`), social links (`github`, `linkedin`, `email`, `hackerrank`, `unstop`, **phone omitted from web**), `currentlyExploringHome`
- `src/data/about.ts` (225 lines) — Personal introduction, 4 info cards, motivation cards, interactive 4-step engineering approach, personal interests
- `src/data/projects.ts` (1453 lines) — `9` rich projects + structured `caseStudy` objects + `findProjectBySlug` (supports slug aliases such as `/projects/mentor-connect`)
- `src/data/skills.ts` (648 lines) — `48` skills across `8` categories + `7` `currentlyExploringSkills` topics + `getSkillStage` helper
- `src/data/achievements.ts` (286 lines) — `8` verified credentials/achievements + `4` `learningMilestones`
- `src/data/education.ts` (235 lines) — B.Tech profile (`Expected Graduation: 2028`, Distinction), `priorQualifications` (HSC 12th Grade `A`, SSC 10th Grade `A+`), 3-year progression timeline, academic interests, beyond-classroom learning
- `src/data/experience.ts` (217 lines) — Transparent record: empty verified employment (`[]`), `3` tracked internship applications (`Jio`, `Bharat Academix`, `AICTE`), technical exposure mapping, growth themes
- `src/data/journey.ts` (214 lines) — `7`-step interactive milestone timeline (`01`–`07`) + future focus areas
- `src/data/navigation.ts` (39 lines) — Main navigation structure including nested `Skills` dropdown
- `src/data/askAI.ts` (72 lines) — Suggested prompts, quick sidebar questions, contextual internal link inference
- `src/data/contact.ts` (64 lines) — Contact page config, inquiry types, `/api/contact` endpoints

### Routed Pages (`src/pages/`)
13 lazily loaded route components (`12` public/portfolio routes + `Admin`):
- `Home/HomePage.tsx` (171 lines) — Minimalist single-viewport hero (`HELLO, I'M`, `AJIJ SHAIKH`, `B.Tech Computer Engineering Student`, `TypewriterRoles`, bio, `GitHub`/`LinkedIn`/`Email` pills, interactive `PortraitOrAbstractFrame`, scroll cue + `WaveDivider`)
- `About/AboutPage.tsx` (448 lines) — Bio, info cards, values, focus areas, interactive 4-step approach tabs, exploring grid, personal interests
- `Projects/ProjectsPage.tsx` (552 lines) — Featured spotlight, category filter tabs (`All`, `Web Development`, `Data Analytics`, `Python`, `AI / ML`, `IoT`), search, technology filter badges, Quick Preview modal trigger, and case study navigation
- `Projects/ProjectCaseStudyPage.tsx` (712 lines) — Deep structured breakdown (`Overview`, `Problem`, `Solution`, `Features`, categorized stack, `Architecture` nodes, development process, challenges/learnings, related projects, prev/next navigation)
- `Skills/SkillsPage.tsx` (637 lines) — 8 grouped category overview cards, domain filters, stage distinction toggle (`All Stages`, `Project & Coursework`, `Active Exploration`), search, interactive skill modal, Currently Exploring section
- `Achievements/AchievementsPage.tsx` (622 lines) — Featured spotlight (*National Finalist – DATA SPRINT 2026*), category filter tabs, search, certificate proof viewer modal, learning milestones
- `Education/EducationPage.tsx` (523 lines) — Academic snapshot (B.Tech + HSC/SSC), interactive progression timeline switcher, coursework interests, beyond-classroom cards, learning philosophy
- `Experience/ExperiencePage.tsx` (616 lines) — Empty-state transparency for verified employment + filterable/expandable internship application tracker + technical exposure links
- `Journey/JourneyPage.tsx` (532 lines) — Category-filterable `01`–`07` milestone timeline with expandable details & internal deep links
- `AskAI/AskAIPage.tsx` (925 lines) — 3-panel AI chat workspace with conversation history (`localStorage`), saved answers, search chats, suggested prompts, live SSE streaming reader, provider readiness banner, contextual internal link chips, retry/stop/clear/export actions
- `Contact/ContactPage.tsx` (765 lines) — Copyable email & verified links, delivery status indicator, inquiry category selector, client + server validation, live delivery feedback
- `NotFound/NotFoundPage.tsx` (173 lines) — Custom `404` handler displaying attempted path, quick navigation cards, and `noindex, follow` SEO meta
- `Admin/AdminPage.tsx` (410 lines), `AdminLoginCard.tsx` (154 lines), `AdminEditors.tsx` (1202 lines) — Protected `/admin` CMS UI (`Profile & Resume` including direct PDF upload, `Links & Contact`, `About & Education`, `Projects`, `Skills & Certs`, `JSON` inspector/download fallback)

---

## 5. Visual Design System & Motion Details

### Color Tokens (`src/styles/tokens.css`)
- **Light Mode (`:root`)**:
  - Brand greens: `--color-primary: #087443`, `--color-secondary: #064E3B`, `--color-button: #047857`, `--color-button-hover: #065F46`, `--color-mint: #D1FAE5`, `--color-mint-soft: #ECFDF5`
  - Surfaces: `--color-bg: #FFFFFF`, `--color-section-bg: #F0FDF4`, `--color-surface: #FFFFFF`, `--color-glass: rgba(255, 255, 255, 0.65)`, `--color-glass-strong: rgba(255, 255, 255, 0.88)`
  - Text: `--color-text: #111827`, `--color-text-secondary: #475569`, `--color-text-muted: #64748B`, `--color-border: #E5E7EB`
- **Dark Mode (`[data-theme='dark']`)**:
  - Brand greens: `--color-primary: #10B981`, `--color-secondary: #34D399`, `--color-button: #059669`, `--color-button-hover: #047857`
  - Surfaces: `--color-bg: #070E0B`, `--color-section-bg: #0B1611`, `--color-surface: #0F1D17`, `--color-glass: rgba(12, 24, 19, 0.72)`
  - Text: `--color-text: #F8FAFC`, `--color-text-secondary: #CBD5E1`, `--color-text-muted: #94A3B8`

### Glass & Effect Classes (`src/styles/global.css`)
- **Glass Utilities:** `.glass-surface`, `.glass-frosted`, `.glass-white`, `.glass-mint`, `.glass-panel`, `.glass-card` (hover lift + emerald border glow), `.glass-badge`, `.glass-btn`, `.glass-modal`.
- **Performance & Accessibility:** Blur softens automatically to `blur(10px)` on mobile (`max-width: 640px`), and `@media (prefers-reduced-motion: reduce)` disables ambient keyframes (`floatSlow`, `blobDrift`, `waveFloat`, `pulseRing`, `textShimmer`) and reduces transitions to `0.01ms`.

---

## 6. Verified Portfolio Data Summary

### Projects (`9` Total in `src/data/projects.ts`)
1. **Vyapaar Insights** (`vyapaar-insights`) — *Completed* (`AI / ML`, `Data Analytics`, `Python`) — Railway live demo (`https://vyapar-project-production.up.railway.app/`)
2. **EurekaX – Local LLM Assistant** (`eurekax-local-llm-assistant`) — *Completed* (`AI / ML`, `Python`, `Web Development`) — Offline LLM (`Ollama`, `Qwen3 8B`), RAG (`LangChain`, `BGE embeddings`, `Qdrant`), `LangGraph` multi-agent system, hardened `FastAPI` API (`JWT`, `RBAC`, audit logs, query sanitization, prompt guardrails), `Next.js` streaming workspace
3. **AQI Prediction System** (`aqi-prediction-system`) — *Completed* (`AI / ML`, `Data Analytics`, `Python` / `Scikit-learn`)
4. **Movie Analytics Dashboard** (`movie-analytics-dashboard`) — *Concept* / Featured Spotlight (`Data Analytics` / Power BI)
5. **Travel Itinerary Planner** (`travel-itinerary-planner`) — *Concept* (`Python` / Geopy)
6. **Mentor Connect App** (`mentor-connect-app`, alias `mentor-connect`) — *Concept* (`Web Development`)
7. **Smart Queue Management System** (`smart-queue-management-system`) — *Concept* (`Web Development`)
8. **Air Pollution Micro-Monitoring Network** (`air-pollution-micro-monitoring-network`) — *Concept* (`IoT` / ESP8266)
9. **Student Marketplace** (`student-marketplace`) — *Concept* (`Web Development`)

### Achievements & Certifications (`8` Total in `src/data/achievements.ts`)
- **National Finalist – DATA SPRINT 2026** (Featured Achievement, 2026)
- **Databases and SQL for Data Science with Python** — IBM (Coursera) (`https://coursera.org/share/b947498e019b8f6bd769c0d126d98141`)
- **AWS Cloud Practitioner Essentials** — Amazon Web Services (Coursera) (`https://coursera.org/share/ad1f1d21ba70c3c87982cbf5af897d4c`)
- **C for Everyone: Programming Fundamentals** — UC Santa Cruz (Coursera) (`https://lnkd.in/eccigv79`)
- **Python for Data Science, AI & Development** — IBM (Coursera) (`https://lnkd.in/ef2fk-yt`)
- **HackerRank 5-Star Ratings in C++, Python, MongoDB & SQL** (`https://hackerrank.com/profile/Its_Ajij_Shaikh`)
- **Technical Hackathon Participation** (`https://unstop.com/u/ajijsha96447`)
- **Real-World Project Collaboration & Leadership** (Milestone)

---

## 7. Backend API Specification (`server/index.js` & `server/adminRoutes.js`)

| Method & Path | Purpose | Security, Limits & Behavior |
| :--- | :--- | :--- |
| `GET /api/health` | Health probe | Returns `{ ok: true, status: 'healthy', timestamp }` |
| `GET /api/ai/status` | AI readiness status | Exposes `configured`, active `provider`, `model`, `requiredEnvVars` (zero secret leakage) |
| `POST /api/ai/chat` | Grounded AI assistant SSE chat | `32kb` JSON limit, max `1200` char message, last `10` turns history, `20` req/min per-IP limit (`429`), `25s` timeout, streams Gemini or OpenAI/Groq SSE with `beginSseStream`; returns `503 AI_NOT_CONFIGURED` if no LLM key set |
| `GET /api/contact/status` | Contact transport status | Reports `configured` & active transport (`resend` or `webhook`) |
| `POST /api/contact` | Contact form delivery | `32kb` JSON limit, field sanitization (`<`/`>` stripped), `10` req / 15 min per-IP limit, `60s` duplicate payload dedupe, Resend API or Webhook delivery; returns `503 CONTACT_NOT_CONFIGURED` if unconfigured |
| `GET /api/admin/status` | Admin auth & GitHub readiness | Returns `authConfigured`, `githubConfigured`, `configured`, `authenticated`, `username`, `githubTarget` |
| `POST /api/admin/login` | Admin sign-in | `16kb` JSON limit, brute-force guard (`5` failed attempts / 15 min → `429`), constant-time `scrypt` or SHA-256 verification, issues signed HMAC-SHA256 `HttpOnly` `SameSite=Lax` cookie (`24h` TTL) |
| `POST /api/admin/logout` | Admin sign-out | Clears `ajij_admin_session` cookie (`Max-Age=0`) |
| `GET /api/admin/content` | Read live overrides | Authenticated only (`401` otherwise). Reads latest `src/data/overrides.json` + SHA from GitHub Contents API (falls back to local file when `GITHUB_TOKEN` unset) |
| `PUT /api/admin/content` | Save & publish portfolio edits | Authenticated only, `256kb` JSON limit. Commits formatted JSON to `src/data/overrides.json` on GitHub (`PUT` with `409` SHA-conflict retry once) |
| `POST /api/admin/upload-resume` | Replace resume PDF | Authenticated only, `4mb` JSON limit (decoded PDF `100 B – 2.5 MB`), verifies `%PDF-` magic header, commits to `public/assets/Ajij-Shaikh-Resume.pdf` |
| `GET /sitemap.xml` | Dynamic XML sitemap | Generates full URL list using `req.protocol` + `req.get('host')` + `getSitemapProjectSlugs()` |
| `* /api/*` | Unmapped API guard | Always returns JSON `404 { errorCode: 'NOT_FOUND' }` instead of SPA HTML |

---

## 8. Environment Variables & Production Status

### Already Configured on Vercel (`ajij-shaikh-portfolio`)
Verified via `vercel env ls`:
- `ADMIN_USERNAME` (`ajij`) — Production, Preview, Development (Config)
- `ADMIN_PASSWORD_HASH` (salted `scrypt` hash) — Production, Preview (Sensitive)
- `ADMIN_SESSION_SECRET` (random 32-byte HMAC secret) — Production, Preview (Sensitive)
- `GITHUB_TOKEN` (OAuth token authorized by `Ajijars`) — Production, Preview (Sensitive)

*(Admin sign-in, GitHub read/write sync, and Footer `/admin` navigation were tested live on `https://ajij-shaikh-portfolio.vercel.app` and verified returning HTTP `200` with `source: "github"`.)*

### Optional Runtime Variables (`.env.example`)
Add these in **Vercel Project → Settings → Environment Variables** (or local `.env`) and redeploy to activate live Ask AI and Contact form emails:
- **Ask AI:** `AI_PROVIDER` (`gemini` | `openai` | `groq`), `GEMINI_API_KEY` + `GEMINI_MODEL` (`gemini-2.5-flash`), or `OPENAI_API_KEY` + `OPENAI_BASE_URL` + `OPENAI_MODEL`
- **Contact Form:** Either (`RESEND_API_KEY` + `CONTACT_RECEIVER_EMAIL` + optional `CONTACT_FROM_EMAIL`) **or** `CONTACT_WEBHOOK_URL`
- **Optional GitHub Target Overrides:** `GITHUB_OWNER` (defaults to `Ajijars`), `GITHUB_REPO` (defaults to `Ajij-Portfolio`), `GITHUB_BRANCH` (defaults to `main`)

---

## 9. Local Development Quick Start

```powershell
# 1. Install dependencies
npm install

# 2. Run Express API backend (http://127.0.0.1:3001)
npm run server

# 3. In a second terminal, run Vite frontend (http://localhost:5173)
npm run dev

# 4. Validate TypeScript + Production Build
npm run typecheck
npm run build
```

*(Production build outputs to `dist/`. When running standalone without Vercel, launch `NODE_ENV=production node server/index.js`.)*
