# FlowState Website

The official product website for **FlowState** — a local-first Windows desktop productivity suite combining Tasks, Habits, Notes, Focus Sessions, and Backup & Restore.

**Live:** [flowstate.xevesk.com](https://flowstate.xevesk.com)  
**Releases:** [github.com/xevesklabs/FlowState-Releases](https://github.com/xevesklabs/FlowState-Releases)

---

Both interactive demo windows (`Hero` and `Showcase`) show only the clickable logo at the top left (clicking it returns to `Dashboard`), with no yellow accent, logo dot, wordmark, breadcrumb, or bottom tab captions. Focus starts idle with an empty top bar — opening the `Focus` tab keeps it empty until a session is manually started, at which point a live countdown appears across tabs, freezes when paused, and clears when cancelled, completed, or reset.

## What is FlowState?

FlowState is a zero-latency desktop productivity app. All your tasks, habits, notes, and Focus sessions live entirely on your device using SQLite. No cloud. No subscriptions. No privacy trade-offs.

This repository is the **product website** — a React + Vite single-page app styled in the Starlight monochrome aesthetic that provides interactive browser demonstrations of the FlowState `v1.0.0` desktop workspace, public documentation, a near-term public roadmap, issue/feedback links to `FlowState-Releases`, and Windows installer downloads.

---

## Stack

| Layer | Tech |
|---|---|
| Frontend | React 19 + Vite 8 |
| Styling | Pure CSS (Starlight Monochrome Theme + HTML5 Canvas `<Starfield />`) |
| Icons | Lucide React |
| Fonts | Playfair Display · JetBrains Mono · Inter |
| Backend API | `flowstate-api` (separate repo) — Express + Node + MongoDB Atlas |
| Deployment | Vercel → `flowstate.xevesk.com` |

---

## Project Structure

```
flowstate-website/
├── index.html                        # Entry HTML with SEO, Open Graph & JSON-LD meta
├── vite.config.js                    # Vite + @vitejs/plugin-react
├── package.json
├── process_logo.py                   # Logo transparency/asset helper script
├── .gitignore
├── .env.example                      # Environment variable template
├── README.md
├── docs/
│   ├── architecture.md               # Technical architecture reference
│   └── changelog.md                  # Full feature history
├── public/
│   ├── logo.png                      # FlowState star for navigation and previews
│   ├── favicon.png                   # Browser tab icon
│   ├── favicon.ico                   # Browser tab icon fallback
│   ├── favicon.jpg                   # JPEG variant of the current icon
│   ├── icons.svg
│   ├── robots.txt
│   └── sitemap.xml
├── scripts/
│   └── lint.mjs                      # JSON/JS/JSX syntax, asset & public-disclosure check
├── tests/
│   ├── analytics.test.js             # Unit tests for analytics opt-out, DNT/GPC, click coalescing
│   └── websiteRegression.test.js     # Release URL, demo state, sitemap & SSR regression suite
├── vercel.json                       # SPA fallback rewrite for subpage routes
└── src/
    ├── main.jsx                      # React root
    ├── App.jsx                       # Route shell, lazy subpages, skip link, scroll-reveal
    ├── index.css                     # Starlight design tokens + global styles
    ├── data/
    │   └── docsContent.js            # Public v1.0.0 documentation topics
    ├── lib/
    │   ├── analytics.js              # Privacy-conscious cookieless website analytics
    │   ├── api.js                    # API base URL + endpoint map
    │   ├── release.js                # Canonical v1.0.0 download, release, and issue URLs
    │   └── router.js                 # Lightweight History API SPA router helpers
    ├── hooks/
    │   └── useDownloadCount.js       # Live download count from flowstate-api
    ├── pages/
    │   ├── Subpages.css              # Shared styling for Docs, Roadmap, and Feedback pages
    │   ├── DocsPage.jsx              # Public documentation (/docs, /docs/:topic)
    │   ├── RoadmapPage.jsx           # Limited near-term public roadmap (/roadmap)
    │   └── FeedbackPage.jsx          # Bug report and feature request routing (/feedback)
    ├── components/
    │   ├── showcase/                 # Interactive v1.0.0 desktop demonstrations
    │   │   ├── demoData.js           # Synthetic local demo dataset
    │   │   ├── useDemoWorkspace.js   # Local interactive state + drift-resistant countdown
    │   │   ├── FlowStateWindow.jsx/.css # Minimal titlebar (icon-only logo & active timer), nav shell
    │   │   ├── DashboardView.jsx     # Interactive Urgency Triage, Daily Launchpad & 30-day score
    │   │   ├── TasksView.jsx         # Three-column Kanban board, filters, search, card moves
    │   │   ├── HabitsView.jsx        # Daily Action Checklist, streaks, 30-day dots, add/pause/delete
    │   │   ├── NotesView.jsx         # Markdown Write/Preview editor, #tags, search & entity links
    │   │   └── FocusView.jsx         # Focus & Break modes, presets/custom timer & task linking
    │   ├── Navbar.jsx / .css         # Sticky glassmorphism top navbar with SPA links
    │   ├── Footer.jsx / .css         # Brand column, nav links, release & docs links
    │   └── Starfield.jsx             # Animated HTML5 Canvas starfield backdrop
    └── sections/
        ├── Hero.jsx / .css           # Above-the-fold hero with interactive FlowStateWindow preview
        ├── Stats.jsx / .css          # 4-item horizontal trust bar
        ├── Features.jsx / .css       # Asymmetric bento feature grid
        ├── Philosophy.jsx / .css     # Local-first architecture & privacy disclosure
        ├── Showcase.jsx / .css       # 5-tab interactive FlowState v1.0.0 module demo
        └── Download.jsx / .css       # Windows v1.0.0 (.exe / .msi) download card & resources
```

---

## Local Development

**1. Install dependencies:**
```bash
npm install
```

**2. Set up environment variables:**
```bash
cp .env.example .env
```
Open `.env` and set `VITE_API_URL` to your deployed `flowstate-api` URL (or leave it as `http://localhost:5000` if running the API locally).

**3. Start the dev server:**
```bash
npm run dev
# → http://localhost:5173
```

**4. Verification, lint & production build:**
```bash
npm run lint      # Checks JSON, JS/JSX syntax, public assets & privacy/disclosure rules
npm test          # Runs Node unit & React SSR regression suite
npm run build     # Builds production bundle into dist/
npm run preview   # Preview the production build locally
```

> This is a pure JavaScript project. There is no TypeScript compiler step — `npm run build` runs `vite build` directly.

---

## Environment Variables

| Variable | Description | Default |
|---|---|---|
| `VITE_API_URL` | Base URL of the deployed `flowstate-api` | `http://localhost:5000` |

> ⚠️ Never commit `.env`. It is gitignored. Use `.env.example` as the template, and set `VITE_API_URL` in Vercel's environment variables for production deployments.

---

## Page Sections & Routes

| Section / Route | Description |
|---|---|
| **Navbar** | Sticky top bar with FlowState icon + wordmark, section & subpage links (`Features`, `Docs`, `Roadmap`, `Feedback`), and Download CTA |
| **Hero** | Editorial headline, dual CTA pair, trust strip, and interactive `FlowStateWindow` preview |
| **Stats** | 4-item trust bar: Local-First · Instant UI · Private · Free for Windows |
| **Features** | Asymmetric bento grid showcasing Tasks, Habits, Notes, Focus, Themes, and Backup & Restore |
| **Philosophy** | Local-first privacy posture explaining on-device SQLite storage and optional launch telemetry opt-out |
| **Showcase** | Interactive 5-tab `v1.0.0` demonstration across Dashboard, Tasks, Notes, Habits, and Focus |
| **Download** | Windows v1.0.0 `.exe` and `.msi` downloads, SmartScreen guidance, live download count, and Docs/Roadmap/Feedback resource cards |
| **Docs (`/docs`)** | Public v1.0.0 guides: Overview, Features, Installation, Data Storage & Privacy, Updates & Troubleshooting, Changelog |
| **Roadmap (`/roadmap`)** | Limited public focus areas: stability, bug fixes, usability refinements, and user-feedback-driven improvements |
| **Feedback (`/feedback`)** | Issue reporting and feedback channels routing to public `FlowState-Releases` issues |
| **Footer** | Brand wordmark, tagline, and quick navigation links |

---

## Deployment to flowstate.xevesk.com

1. Push this repo to GitHub (`github.com/xevesklabs/FlowState-website`)
2. Connect it to [Vercel](https://vercel.com)
3. Set `VITE_API_URL` as an environment variable in the Vercel dashboard (Production and Preview)
4. In your domain registrar (`xevesk.com` DNS), add:
   ```
   CNAME  flowstate  →  cname.vercel-dns.com
   ```
5. Add `flowstate.xevesk.com` as a custom domain in Vercel — HTTPS is auto-provisioned

---

## How it connects to flowstate-api

The Download button calls:
```
GET ${VITE_API_URL}/api/downloads/windows
```
The API increments the MongoDB download counter, then redirects the user to the `.exe` installer on GitHub Releases.

The live download count widget calls `GET /api/stats` to aggregate total downloads. It silently hides itself if the API is unreachable, ensuring the marketing site degrades gracefully.

User productivity data (tasks, habits, notes, focus sessions) stays locally on the user's device inside the desktop app. The desktop app sends optional anonymous launch pings (`app_open`) when telemetry is enabled in Settings, which can be toggled off at any time.

On this website (`flowstate.xevesk.com`), `src/lib/analytics.js` sends optional cookieless events to `POST /api/telemetry/ping` using an ephemeral per-tab `sessionStorage` ID (`web-<uuid>`), `appVersion: "website-1.0.0"`, `platform: "web"`, and allowlisted events:
- `web_page_view:<route>` (normalized route path without query strings or hashes, deduplicated per route)
- `web_showcase_tab:<tab>` (`dashboard`, `tasks`, `notes`, `habits`, or `focus` when clicked in Showcase)
- `web_installer_click:<format>:<placement>` (`exe` or `msi` across `hero`, `navbar`, `navbar_mobile`, `download`, or `docs`, recording explicit installer link clicks via `sendBeacon` / `keepalive` fetch with 1-second duplicate-click coalescing so one click emits one event and download navigation still works if analytics is blocked)

Website analytics uses no cookies, ignores typed text inside the interactive demo, respects Do Not Track (`DNT`) and Global Privacy Control (`GPC`), and offers a persistent opt-out toggle in the Footer.

---

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — component tree, Starlight design system, conventions
- [`docs/changelog.md`](docs/changelog.md) — full feature history
