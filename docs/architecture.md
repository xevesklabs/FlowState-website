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

```
App.jsx
├── <div class="grain-overlay" />        Fixed subtle noise texture (opacity 0.025, pointer-events: none)
├── CursorAtmosphere                     Smooth rAF cursor radial light (respects prefers-reduced-motion)
├── Starfield                            HTML5 Canvas twinkling star backdrop
├── Navbar                               Sticky scroll-aware glassmorphism top bar with /logo.png
├── main
│   ├── Hero                             Above-the-fold hero with interactive DashboardMockup + 3D tilt
│   ├── Stats                            4-item horizontal trust bar
│   ├── Features                         Asymmetric 3-column bento grid
│   ├── Philosophy                       Local-first, zero-cloud data flow manifesto
│   ├── Showcase                         Tab switcher + CSS Grid app screen mockup viewer
│   └── Download                         FLOWSTATE.EXE card, download CTA, live count & OS pills
└── Footer                               Brand wordmark, tagline, navigation links
```

---

> Note: On-screen mockup components (`DashboardMockup`, `KanbanMockup`, `NotesMockup`, `FocusMockup`) are **visual CSS replicas** built for marketing preview on the web and do not connect to SQLite or Tauri IPC commands.

---

## Pure-CSS Mockup Components

| Component | Renders | Key Details |
|---|---|---|
| `DashboardMockup` | Interactive app shell | Sidebar nav (`Dashboard`, `Tasks`, `Focus`, `Notes`), 30-day monochrome heatmap, urgent tasks with `OVR` badges, habit checklist, and CSS Grid `.dash-content-pane` layering that locks the window to Dashboard height across all sidebar tabs |
| `KanbanMockup` | 3-column Kanban board | Task columns (`TO DO`, `IN PROGRESS`, `DONE`), priority/deadline badges, and `hideChrome` prop when embedded inside `Hero` or `Showcase` |
| `NotesMockup` | Split-pane notes | Sidebar list with `PIN` badge, rich-text editor, blinking cursor |
| `FocusMockup` | Focus timer | SVG circular progress ring (72%), mode tabs, controls, daily stats row |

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
--text-muted:     #70747A;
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
- **`Hero.jsx`:** Holds `activeTab` (`'Dashboard'` by default) and passes `activeTab` + `onTabChange` to `DashboardMockup` so sidebar clicks update the centered window title (`FlowState - {activeTab}`).
- **`Showcase.jsx`:** Tracks both the top tab (`active`) and the embedded Dashboard sidebar tab (`dashTab`), updating the window chrome (`FlowState — {windowTitle}`) and resetting `dashTab` to `'Dashboard'` when re-selecting the Dashboard tab.
- **Consistent Window Height:** Both `.showcase__screens` (`Showcase.css`) and `.dash-content-pane` (`DashboardMockup.css`) use CSS Grid `grid-area: 1 / 1` layering instead of hardcoded pixel heights or scrollbars, keeping every tab matched to the full height of the Dashboard screen without clipping or trailing gaps.
- **`useDownloadCount`:** The sole network hook (`GET /api/stats`), failing silently when the API is unavailable.

---

## API Communication

`src/lib/api.js` centralises all endpoint URLs:

```js
export const API_BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000';

export const endpoints = {
  downloadWindows: `${API_BASE}/api/downloads/windows`,
  downloadMac:     `${API_BASE}/api/downloads/mac`,
  downloadLinux:   `${API_BASE}/api/downloads/linux`,
  telemetryPing:   `${API_BASE}/api/telemetry/ping`,
  stats:           `${API_BASE}/api/stats`,
};
```

- Local development clones default safely to `http://localhost:5000` unless overridden in `.env`.
- Production deployments on Vercel read `VITE_API_URL` from Vercel Environment Variables.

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

* **Testing & Linting:** `package.json` defines `dev`, `build`, and `preview`; automated DOM tests, ESLint, and Lighthouse CI checks are not configured in this repository yet.
* **Mockup Mobile Responsiveness (`WEB-05`):** Pure-CSS mockup components currently target desktop widths cleanly and have not yet undergone a mobile-width (`375px`) breakpoint adaptation pass.

*Rule: Never commit `.env`. Always use `.env.example` as the committed template.*
