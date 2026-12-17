# FlowState Website — Architecture

## Overview

`flowstate-website` is the **React 19 + Vite 8** marketing site for the FlowState desktop productivity app. It is the frontend (R) layer of the ecosystem, paired with `flowstate-api`:

| Repo | Role | Stack |
|---|---|---|
| `flowstate-website` | Marketing site (this repo) | React 19 + Vite → `flowstate.xevesk.com` |
| `flowstate-api` | Anonymous telemetry + download tracking | Express + Node + MongoDB Atlas |

---

## Entry Point

```
index.html → src/main.jsx → src/App.jsx
```

`App.jsx` coordinates the full page:
1. Mounts global background layers (`.grain-overlay`, `<CursorAtmosphere />` driving `#cursor-glow`, and `<Starfield />` canvas).
2. Composes `Navbar`, all six main page sections, and `Footer`.
3. Runs `useScrollReveal()`, attaching a single `IntersectionObserver` to every `.reveal` element (threshold `0.12`), adding `.visible` on entry, and unobserving afterward.

> **Note on icons:** This project uses `lucide-react v1`. Some icons available in older versions (`Github`, `Twitter`) have been removed. Use `ExternalLink` and `XIcon` for social links.

---

## Component Tree

```text
App.jsx (History API routing via src/lib/router.js + vercel.json SPA rewrites)
├── <div class="grain-overlay" />        Fixed subtle noise texture (opacity 0.025, pointer-events: none)
├── CursorAtmosphere                     Smooth rAF cursor radial light (respects prefers-reduced-motion)
├── Starfield                            HTML5 Canvas twinkling star backdrop
├── Navbar                               Sticky scroll-aware glassmorphism top bar with /logo.png
├── main
│   ├── /                                Landing page (Hero, Stats, Features, Philosophy, Showcase, Download)
│   ├── /docs & /docs/:topic             DocsPage + src/data/docsContent.js (6 verified v1.0.0 user guides)
│   ├── /roadmap                         RoadmapPage (post-1.0 stability, bug fixes, usability, feedback)
│   └── /feedback                        FeedbackPage (bug/suggestion/feedback links to FlowState-Releases Issues)
└── Footer                               Brand wordmark, accurate local-first tagline, navigation links
```

---

> Note: `Hero` and `Showcase` render `<FlowStateWindow />` (`src/components/showcase/`), an interactive React recreation of `FlowState v1.0.0` backed purely by in-memory browser demo state (`useDemoWorkspace.js`), keeping the website decoupled from the desktop SQLite runtime.

---

## Design System (Starlight Monochrome)

All design tokens are CSS custom properties in `src/index.css`:

### Colour Palette
```css
/* Sky / Backgrounds */
--bg-void:   #000000;
--bg-black:  #020202;
--bg-deep:   #050505;
--bg-panel:  #080808;
--bg-raised: #0C0C0C;

/* Borders */
--border-ghost:   #15181C;
--border-subtle:  #20242A;
--border-visible: #2B3037;

/* Text & Starlight */
--star-white:     #FFFFFF;
--text-primary:   #F4F4F1;
--text-secondary: #B8BAB8;
--text-muted:     #8B9098;
--silver:         #D4D6D3;
--silver-dim:     #979B9A;
--starlight-warm: #ECEAE3;

/* Semantic Accents */
--success: #8EA997;
--warning: #C8A56B;
--danger:  #C96F78;
```

*(Legacy token aliases like `--bg-dark`, `--accent-green`, `--accent-blue`, and `--moonlight` map onto the Starlight monochrome scale for backwards compatibility across components.)*

### Typography
```css
--font-serif: 'Playfair Display', Georgia, serif;   /* Section headings, hero, logo */
--font-sans:  'Inter', sans-serif;                  /* Body text, buttons */
--font-mono:  'JetBrains Mono', monospace;          /* Labels, badges, code, window titles */
```

### Scroll-Reveal & Motion
- Elements tagged `.reveal` start at `opacity: 0; transform: translateY(24px)` and transition to `.visible` via `IntersectionObserver`.
- Stagger delays via `.reveal-delay-1` → `.reveal-delay-5` (`100ms` increments).
- `@media (prefers-reduced-motion: reduce)` collapses transition durations, forces `.reveal` visible, and disables cursor parallax/glow animations.

### Button Variants
- `.btn-primary` — high-contrast `--text-primary` / `--star-white` fill with `--bg-black` text and subtle white glow on hover
- `.btn-ghost` — transparent with `--border-color` border that brightens on hover

---

## State Management & Sizing

- No global state library; all state uses local React `useState` / `useEffect`.
- **`App.jsx`:** Syncs History API pathname state (`src/lib/router.js`), lazy-loads `/docs`, `/roadmap`, and `/feedback` via `React.lazy`/`Suspense` to keep the initial landing bundle lean, and re-runs `useScrollReveal(pathname)` cleanly on route navigation.
- **`Hero.jsx` & `Showcase.jsx`:** Each embeds `<FlowStateWindow />` powered by `useDemoWorkspace()`, keeping Dashboard Urgency Triage, Daily Launchpad, Tasks Kanban, Habits checklists, Markdown Notes, and Focus synchronized in local component state with desktop/mobile responsiveness. The top bar displays only the clickable top-left Dashboard logo (no amber accent, urgency dot, wordmark, breadcrumb, or bottom tab caption). Focus starts idle; opening `Focus` leaves the top-bar center empty, starting a session shows a live countdown across tabs, pausing freezes it, and cancelling, completing, or resetting clears it.
- **Website Analytics & Click Tracking (`src/lib/analytics.js`):** Fires non-blocking cookieless telemetry pings (`POST /api/telemetry/ping`) using an ephemeral per-tab `sessionStorage` ID, `appVersion: "website-1.0.0"`, `platform: "web"`, and strict allowlisted events (`web_page_view:<route>`, `web_showcase_tab:<tab>`, and `web_installer_click:<format>:<placement>` via `navigator.sendBeacon` / `keepalive` fetch with duplicate-click coalescing). Installer click handlers never cancel default anchor navigation so `.exe` and `.msi` downloads always proceed even when analytics is blocked. Honors browser `doNotTrack` / `globalPrivacyControl` signals and `localStorage` opt-out (`Footer.jsx`).
- **`useDownloadCount`:** Reads `GET /api/stats` and fails silently when the API is unavailable.

---

## API Communication

`src/lib/api.js` centralises all endpoint URLs:

```js
const env = import.meta.env || {};

export const API_BASE =
  (env.VITE_API_URL || '').trim() ||
  (env.PROD
    ? 'https://flowstate-api-x8bf.onrender.com'
    : 'http://localhost:5000');

export const endpoints = {
  downloadWindows: `${API_BASE}/api/downloads/windows`,
  downloadMac:     `${API_BASE}/api/downloads/mac`,
  downloadLinux:   `${API_BASE}/api/downloads/linux`,
  telemetryPing:   `${API_BASE}/api/telemetry/ping`,
  stats:           `${API_BASE}/api/stats`,
};
```

- Local development clones default safely to `http://localhost:5000` unless overridden in `.env`.
- Production builds default to `https://flowstate-api-x8bf.onrender.com` unless `VITE_API_URL` is set in Vercel Environment Variables.

---

## Deployment

| Setting | Value |
|---|---|
| Platform | Vercel |
| Domain | `flowstate.xevesk.com` |
| DNS | `CNAME flowstate → cname.vercel-dns.com` |
| Build command | `vite build` (via `npm run build`) |
| Output directory | `dist/` |
| Env var | `VITE_API_URL` → deployed `flowstate-api` URL |

## Current Known Limitations

* **Testing & Linting:** `npm test` runs Node (`node --test`) unit and SSR regression tests (`tests/analytics.test.js`, `tests/websiteRegression.test.js`), and `npm run lint` runs syntax, JSON, asset, and public-disclosure policy checks (`scripts/lint.mjs`). Full interactive pointer checks on desktop and mobile rely on browser verification alongside SSR assertions.
* **Demo Behavior & Persistence:** The shared `<FlowStateWindow />` uses an icon-only Dashboard shortcut, keeps Focus idle on initial load and reset, and renders the center titlebar countdown only while a session is running or paused. Interactive edits live in browser memory (`useDemoWorkspace`) and reset when reloaded or when clicking `Reset`.

*Rule: Never commit `.env`. Always use `.env.example` as the committed template.*
