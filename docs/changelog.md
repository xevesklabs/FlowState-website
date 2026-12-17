# Changelog

All notable changes to **flowstate-website** will be documented here.
Format follows [Keep a Changelog](https://keepachangelog.com/en/1.0.0/).

---

## [Unreleased]

- Gave the transparent browser icon a new URL so browsers can refresh the previous dark tile.

- Switched the site logo and browser icons to the transparent star and retired the JPEG favicon.

- Updated the navbar, footer, interactive previews, and browser favicon to use the new FlowState star.

### Added
- **Regression Suite & Repository Lint Script (`tests/websiteRegression.test.js`, `scripts/lint.mjs`, `package.json`):** Added automated release-URL safety assertions, interactive demo snapshot/habit helper tests, `vercel.json`/`sitemap.xml` route parity verification, full React SSR render coverage across `/` (Hero/Showcase/Download/Footer) and subpages (`/docs`, `/roadmap`, `/feedback`), plus `npm run lint` (`scripts/lint.mjs`) validating JSON, JS, JSX syntax, asset paths, and public disclosure rules.
- **Installer Click Tracking (`src/lib/analytics.js`, `Hero.jsx`, `Navbar.jsx`, `Download.jsx`, `DocsPage.jsx`):** Added explicit click instrumentation (`web_installer_click:<format>:<placement>`) across `.exe` and `.msi` installer links using non-blocking `sendBeacon` / `keepalive` fetch with 1-second duplicate-click coalescing, single-event delivery verification, and guaranteed download fallback if analytics fails or is blocked.
- **Privacy-Conscious Website Analytics (`src/lib/analytics.js`, `tests/analytics.test.js`, `Footer.jsx`):** Added cookieless session analytics emitting allowlisted `web_page_view:<route>` and `web_showcase_tab:<tab>` pings (`appVersion: "website-1.0.0"`, `platform: "web"`) to `POST /api/telemetry/ping`. Uses an ephemeral `sessionStorage` ID, strips query strings and hashes, ignores interactive demo inputs, honors Do Not Track and Global Privacy Control automatically, and adds a persistent opt-out control in the footer with automated `node --test` unit coverage.
- **Interactive FlowState v1.0.0 Windows (`src/components/showcase/`):** Replaced static `v1.0.0` screenshots in `Hero` and `Showcase` with responsive interactive browser recreations of Dashboard (Urgency Triage, Daily Launchpad, 30-day score heatmap), Tasks (three-column Kanban, create, search, derived overdue filter, card movement, complete/delete/undo), Habits (Daily Action Checklist, streaks, pause/resume, 30-day dots, add/delete), Notes (Markdown Write/Preview, `#tags`, pin, search, entity linking), and Focus (Focus/Break modes, presets/custom timer, task linking, start/pause/reset/cancel, on-demand top-bar countdown), with full mobile responsiveness and `prefers-reduced-motion` support.
- **Public Docs, Roadmap & Feedback Pages (`src/pages/DocsPage.jsx`, `RoadmapPage.jsx`, `FeedbackPage.jsx`, `src/data/docsContent.js`, `vercel.json`):** Added client-side routes (`/docs`, `/docs/:topic`, `/roadmap`, `/feedback`) with Vercel SPA rewrite fallback covering overview, module guides, Windows setup + SmartScreen, SQLite/telemetry/backup privacy guarantees, signed updates/troubleshooting, `v1.0.0` changelog, post-1.0 stability roadmap, and public `FlowState-Releases` issue-reporting links.

### Changed
- **Documentation & Guidance Refinements (`src/data/docsContent.js`, `Download.jsx`, `docs/architecture.md`):** Replaced internal component names in user-facing docs with plain-language UI terminology, added clear guidance comparing the temporary browser demo with the persistent desktop installer, labeled `.exe` vs `.msi` downloads consistently, and synced `docs/architecture.md` API snippets.
- **Product Positioning & Download Links (`Hero.jsx`, `Stats.jsx`, `Features.jsx`, `Philosophy.jsx`, `Showcase.jsx`, `Download.jsx`, `Footer.jsx`, `index.html`):** Updated copy and links to reflect Windows x64 `v1.0.0` (`.exe` and `.msi` assets on `FlowState-Releases`), removed outdated `Open Source` / `100% Offline` / `v2` claims, and disclosed optional `app_open` telemetry with built-in Settings opt-out.

### Fixed
- **Minimal Titlebar, Idle Focus Start & Captionless Showcase (`FlowStateWindow.jsx/.css`, `demoData.js`, `Showcase.jsx/.css`):** Removed the top amber accent line, logo urgency dot, top-bar wordmark, slash/breadcrumb, and bottom Showcase captions so each tab ends cleanly at the window border. Simplified the top-left bar to the clickable Dashboard logo only and started Focus idle (`25:00`) with an empty top-bar center until a visitor starts a session (showing a live countdown across tabs when running, freezing on pause, and clearing on cancel, completion, or reset).
- **Interactive Showcase v1 Parity & Polish (`DashboardView.jsx`, `TasksView.jsx`, `NotesView.jsx`, `FocusView.jsx`, `useDemoWorkspace.js`, `FlowStateWindow.jsx/.css`, `Navbar.css`):** Aligned `Focus` muted label (`Muted`) and dynamic `FOCUS (NM)` tab label with `FlowState v1.0.0`, added the `Tasks.` header/subtitle, kept overdue items prioritized first in `Urgency Triage`, fixed singular/plural `1 focus session` copy, preserved hyphens in `Notes` excerpts, anchored Notes list alignment, reset transient view inputs synchronously on `Reset`, strengthened active sidebar & scrolled navbar contrast, and updated SSR regression assertions.
- **Accessibility & Performance (`Starfield.jsx`, `App.jsx`, `Navbar.jsx`, `index.css`, `Subpages.css`):** Added a keyboard skip-to-main-content link, `Escape` dismissal with focus restoration on the mobile navbar menu, extended `:focus-visible` outlines across all form controls and focusable regions, raised `--text-muted` contrast to `#8B9098`, switched subpages to `React.lazy` code-splitting, fixed canvas DPR resize scaling, replaced per-star `shadowBlur` with lightweight halo circles, and paused `<Starfield />` cleanly under `prefers-reduced-motion` and hidden tabs.

---

### Previous Website Alignment
- **Focus Product Alignment:** Renamed `PomodoroMockup.jsx` / `PomodoroMockup.css` to `FocusMockup.jsx` / `FocusMockup.css` and aligned active copy in `DashboardMockup.jsx`, `Features.jsx`, `Showcase.jsx`, `README.md`, and `docs/architecture.md` with FlowState's **Focus** and local **SQLite** terminology.

---

## [1.1.0] - Starlight Overhaul & Interactive Showcase

### Added
- **Starlight Visual Identity:** Overhauled root tokens in `src/index.css` to pure black (`#000000`) and star-white monochrome (`#FFFFFF` / `#F4F4F1` / `#D4D6D3`), replacing the previous Midnight/green/violet accents across sections and mockup components.
- **Canvas Starfield:** Added `<Starfield />` (`src/components/Starfield.jsx`) mounted globally in `App.jsx` with transparent section backgrounds.
- **Brand Assets:** Added `process_logo.py`, `public/logo.png` (used in `Navbar` and `index.html` favicon), and `public/favicon.jpg`.
- **Interactive Hero & Showcase Mockups:** Made `DashboardMockup` sidebar tabs (`Dashboard`, `Tasks`, `Pomodoro`, `Notes`) clickable to switch embedded views live, syncing the centered window header title in both `Hero.jsx` and `Showcase.jsx`.

### Changed
- **Showcase Layout & Sizing:** Centered the Showcase section subheading, removed the duplicate lower window header/dots on `KanbanMockup` via `hideChrome`, and switched `Showcase` and `DashboardMockup` containers to CSS Grid `grid-area: 1 / 1` layering so all tabs keep the exact Dashboard height without scrollbars or bottom gaps.
- **Navbar:** Removed the redundant text `Download` link in favor of the primary CTA button and added the `logo.png` brand mark.
- **API Configuration:** Kept `http://localhost:5000` as the safe local fallback in `src/lib/api.js` and `.env.example` while supporting `VITE_API_URL` via `.env` locally and Vercel environment variables in production.

### Fixed
- **Vercel Production Build:** Restored a missing closing brace in `.hero` inside `src/sections/Hero.css` that broke LightningCSS minification (`Unknown at rule: @keyframes`).

---

## [1.0.0] - 2026-09-16

### Added
- **Midnight Visual Formula:** Completely reimagined the visual identity to align with the "flow" philosophy. Shifted to a cinematic, calm "Midnight" aesthetic featuring `Void` (`#05070B`) backgrounds, `Starlight` (White) hierarchy, and `Moonlight` (`#9AAFD3`) / `Night-Violet` (`#8D8AB6`) atmospheric lighting. Added subtle cursor-reactive glow (`requestAnimationFrame` + `mix-blend-mode`), and smoother eased CSS transitions.
- **Philosophy Section:** Added a new manifesto section communicating the local-first, zero-cloud architecture with a visual data flow diagram.
- **Accessibility & Motion System:** Added robust `prefers-reduced-motion` handling to selectively disable atmospheric cursor effects and scroll-reveals for sensitive users.
- **SEO & Structured Data:** Overhauled `index.html` with full Open Graph tags, Twitter cards, canonical link, and JSON-LD `SoftwareApplication` structured data. Added `robots.txt` and `sitemap.xml`.

### Changed
- **Showcase Continuity:** Showcase tabs now morph and transition smoothly without hard cuts via absolute positioning and scale/opacity transforms.
- **Hero Redesign:** Cleaned up typography rhythm (sans vs serif). Hero mockup now features a subtle 3D parallax effect mapped to mouse position.
- **Features Hierarchy:** Shifted from an equal 6-card grid to a dominant Dashboard feature card spanning two columns, with refined accent colors (violet, cyan, primary green).
- **Download Conversion:** Replaced scattered download layout with a trust-oriented `FLOWSTATE.EXE` product card. Platform selector now uses disabled states for upcoming platforms.
- **Typography:** Removed excessive italic usage in favor of a cleaner typographic rhythm (Sans for descriptions, Mono for technical labels, Serif strictly for emotional moments).
- **Favicon:** Added custom "fs" monogram logo as the site favicon (`/favicon.png`).
- **KanbanMockup Component:** Pixel-faithful CSS replica of the FlowState Kanban board including window chrome bar, 3-column layout, priority badges, and task cards.
- **Stats Bar:** Horizontal 4-item trust row (Offline, Zero Latency, Private by Design, No Subscriptions) with Lucide icons, column dividers, and hover highlight. Responsive 2-column on mobile.
- **Features Grid:** Asymmetric 3-column bento grid showcasing all 6 app modules. Dashboard card spans 2 columns. Per-accent radial hover glow, IntersectionObserver scroll-reveal with staggered delays.
- **DashboardMockup Component:** CSS-drawn Dashboard screen with sidebar nav, 30-day heatmap grid (4 intensity levels), urgent tasks with OVR badges, and a habit checklist launchpad.
- **NotesMockup Component:** CSS-drawn Notes screen with sidebar note list (pin badge, active state), rich-text editor panel with heading/paragraph/bullet styles, and a blinking green cursor.
- **PomodoroMockup Component:** SVG circular progress ring at 72% with green drop-shadow glow, mode tab strip (Focus / Short Break / Long Break), pause and reset controls, daily stats row (sessions, focused time, streak).
- **Showcase Section:** Tab switcher (Dashboard / Tasks / Notes / Pomodoro) connected to a glassmorphism app frame with window chrome. Active tab connects visually to the frame border. Each screen swaps in with a 250ms fade-in animation. Horizontally scrollable on mobile.
- **Download Section:** Centred layout with a green radial background glow, oversized download button with glow shadow, live download counter (gracefully hidden when API is offline), platform pills, and a reassurance strip (later updated in v1.0.0 to remove unverified open-source phrasing while the desktop source repository remains private).
- **useDownloadCount Hook:** Async hook fetching `/api/stats` from flowstate-api for the total download count. Silently fails so the UI degrades gracefully when the API is offline.
### Fixed
- **Download icon naming conflict:** Renamed Lucide `Download` import to `DownloadIcon` in `Download.jsx` to prevent collision with the component's own name, which caused a parse error during build.
- **Missing icon exports:** Replaced `Github` and `Twitter` (removed from lucide-react v1) with `ExternalLink` and `XIcon`. Updated Footer social links accordingly.
- **Build script:** Removed `tsc &&` from `package.json` build script — project is pure JavaScript, no TypeScript compiler needed.



---

## Phase 1 — Foundation & Design System

### Added
- **Project Scaffold:** Initialized Vite + React 19 project in `flowstate-website/`.
- **Design Token System:** Defined full CSS custom property palette in `src/index.css`, mirroring the FlowState desktop app's dark premium theme (`#030303` → `#111111`, Playfair Display / JetBrains Mono / Inter).
- **Global Styles:** Grain overlay, scroll-reveal animation system (`.reveal` / `.reveal.visible` via `IntersectionObserver`), button variants (`.btn-primary`, `.btn-ghost`), section label + heading utilities.
- **`src/lib/api.js`:** Centralized API endpoint config reading `VITE_API_URL` from environment variables. Placeholder: `localhost:5000`.
- **Navbar:** Sticky top navigation with scroll-aware glassmorphism (`backdrop-filter: blur`), desktop nav links, Download CTA button, and mobile hamburger drawer.
- **Footer:** 3-column grid layout with brand column (logo + tagline + social icons), Product and Developer link groups, and bottom copyright bar.
- **`src/App.jsx`:** Root component assembling all sections. Mounts global `useScrollReveal` `IntersectionObserver` hook.
- **Documentation:** `README.md`, `docs/architecture.md`, `docs/changelog.md` written and committed.

### Tech
- React 19, Vite 8, Lucide React, Pure CSS
- Target deployment: `flowstate.xevesk.com` via Vercel
