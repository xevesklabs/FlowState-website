# FlowState Website

The official marketing site for **FlowState** — an offline-first, local-first productivity suite for developers.

**Live:** [flowstate.xevesk.com](https://flowstate.xevesk.com)  
**Releases:** [github.com/xevesklabs/FlowState-Releases](https://github.com/xevesklabs/FlowState-Releases)

---

## What is FlowState?

FlowState is a zero-latency desktop productivity app. All your tasks, habits, notes, and Focus sessions live entirely on your device using SQLite. No cloud. No subscriptions. No privacy trade-offs.

This repository is the **marketing website** — a React + Vite single-page app styled in the Starlight monochrome aesthetic that showcases pure-CSS visual replicas of the desktop screens and links to installer downloads via `flowstate-api`. *(Interactive mockups are visual website showcases and do not execute live desktop database operations.)*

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
│   ├── logo.png                      # FlowState navbar & favicon icon
│   ├── favicon.jpg                   # Legacy favicon asset
│   ├── icons.svg
│   ├── robots.txt
│   └── sitemap.xml
└── src/
    ├── main.jsx                      # React root
    ├── App.jsx                       # Layout, Starfield, cursor atmosphere, scroll-reveal
    ├── index.css                     # Starlight design tokens + global styles
    ├── lib/
    │   └── api.js                    # API base URL + endpoint map
    ├── hooks/
    │   └── useDownloadCount.js       # Live download count from flowstate-api
    ├── components/
    │   ├── Navbar.jsx / .css         # Sticky glassmorphism top navbar
    │   ├── Footer.jsx / .css         # Brand column, nav links
    │   ├── Starfield.jsx             # Animated HTML5 Canvas starfield backdrop
    │   ├── DashboardMockup.jsx / .css# Interactive multi-tab Dashboard screen replica
    │   ├── KanbanMockup.jsx / .css   # CSS Kanban board replica (supports hideChrome)
    │   ├── NotesMockup.jsx / .css    # CSS Notes screen replica
    │   └── FocusMockup.jsx / .css    # CSS Focus timer replica
    └── sections/
        ├── Hero.jsx / .css           # Above-the-fold hero with interactive DashboardMockup
        ├── Stats.jsx / .css          # 4-item horizontal trust bar
        ├── Features.jsx / .css       # Asymmetric bento feature grid
        ├── Philosophy.jsx / .css     # Local-first architecture manifesto
        ├── Showcase.jsx / .css       # Tab switcher + consistent-height app frame
        └── Download.jsx / .css       # FLOWSTATE.EXE card, download CTA & OS list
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

**4. Production build:**
```bash
npm run build
# Output: dist/ — ~224kB JS (~70kB gzipped), ~30kB CSS (~6.4kB gzipped)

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

## Page Sections

| Section | Description |
|---|---|
| **Navbar** | Sticky top bar with FlowState icon + wordmark, nav links, and Download CTA |
| **Hero** | Editorial headline, dual CTA pair, trust strip, and interactive `DashboardMockup` window |
| **Stats** | 4-item trust bar: Offline · Zero Latency · Private · Free |
| **Features** | Asymmetric bento grid showcasing all 6 app modules |
| **Philosophy** | Local-first manifesto explaining zero-cloud on-device data flow |
| **Showcase** | Tab switcher (Dashboard / Tasks / Notes / Focus) with interactive sidebar & locked Dashboard height |
| **Download** | `FLOWSTATE.EXE` card, live download count, and OS availability list |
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

User productivity data (tasks, habits, notes) **never** touches this website or API — it stays entirely on the user's device inside the desktop app.

---

## Documentation

- [`docs/architecture.md`](docs/architecture.md) — component tree, Starlight design system, conventions
- [`docs/changelog.md`](docs/changelog.md) — full feature history
