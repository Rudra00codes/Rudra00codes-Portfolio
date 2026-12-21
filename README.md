<div align="center">

# Rudra Pratap Singh — Portfolio

**Interactive, CMS-driven personal portfolio built with React 18, Vite 5, Tailwind CSS, Sanity CMS, and Sentry.**

[![React 18](https://img.shields.io/badge/React-18.3-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![Vite 5](https://img.shields.io/badge/Vite-5.4-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS 3](https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Sanity CMS](https://img.shields.io/badge/Sanity_CMS-Headless-F03E2F?style=flat-square&logo=sanity&logoColor=white)](https://www.sanity.io/)
[![Sentry](https://img.shields.io/badge/Sentry-Monitoring-362D59?style=flat-square&logo=sentry&logoColor=white)](https://sentry.io/)
[![Playwright](https://img.shields.io/badge/Playwright-E2E_%26_Axe-2EAD33?style=flat-square&logo=playwright&logoColor=white)](https://playwright.dev/)
[![Node.js LTS](https://img.shields.io/badge/Node.js-%E2%89%A520_LTS-339933?style=flat-square&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow?style=flat-square)](./LICENSE)

<br />

<img src="./public/og-image.png" alt="Rudra Pratap Singh — Frontend Developer Portfolio preview" width="840" />

<br />

[Overview](#-overview) · [Highlights](#-engineering-highlights) · [Tech Stack](#-tech-stack) · [Architecture](#-project-structure) · [Security](#-security--hardening) · [Getting Started](#-getting-started) · [Testing & CI](#-testing--ci-pipeline) · [Contact](#-contact)

</div>

---

## ✨ Overview

A responsive, bento-grid portfolio engineered to feel tactile and playful without sacrificing **security**, **accessibility**, or **production observability**. Content (projects, tech stack skills/logos, and resume PDF) is managed through a **standalone Sanity Studio** so updates ship instantly without touching code or redeploying.

---

## 🚀 Engineering Highlights

- **🧩 Drag-and-Drop Bento Layout** — Powered by `@dnd-kit` with column compatibility rules, viewport boundary clamping, smooth `DragOverlay` sizing, and a one-click reset control.
- **📦 Headless CMS Integration (Sanity)** — Separate standalone Sanity Studio (`studio-portfolio`) drives:
  - **Projects Gallery** with category filtering (`All`, `Freelance`, `Academic`), Framer Motion shared-element (`layoutId`) transitions, and support for **images, animated GIFs, and looping MP4 previews**.
  - **Tech Stack Panel** with dynamic categories, optional SVG/PNG logos, hex brand accents, and snappy spring-physics hover tooltips.
  - **Resume Singleton** (`RESUME.PDF`) supporting direct PDF uploads in Sanity Studio with safe external fallback.
- **🎨 Theme-Aware Motion & Playful Details** — Light/dark modes with persistent preference, custom `Space Grotesk` typography, `FaultyTerminal` WebGL shader card, interactive `Turntable`, `PixelTrail` background, and an offline HTML5 Canvas Dino Easter egg.
- **📡 Production Monitoring (Sentry)** — `@sentry/react` initialized prior to React mount with custom `ErrorBoundary` reporting, performance tracing (`1.0` local / `0.1` production), and privacy-safe Session Replay (`maskAllText`, `blockAllMedia`, `sendDefaultPii: false`).
- **♿ Accessibility & SEO Ready** — Semantic `<main>` landmark, global `prefers-reduced-motion` handling, WCAG 2.0/2.1 A/AA automated `@axe-core/playwright` checks, Open Graph / Twitter cards with a real `1200×630` preview image, JSON-LD `Person` schema, `robots.txt`, `sitemap.xml`, web manifest, and custom `404.html`.

---

## 🛠 Tech Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, styled-components |
| **Animation & Interaction** | Framer Motion, GSAP, `@dnd-kit`, `rough-notation`, Three.js / React Three Fiber |
| **CMS** | Sanity (`@sanity/client`, `@sanity/image-url`, GROQ) — standalone Studio |
| **Observability** | Sentry (`@sentry/react` — Errors, Tracing, Session Replay) |
| **Quality & Testing** | ESLint 9, Playwright, `@axe-core/playwright` |
| **Security & CI/CD** | Vercel headers/CSP, GitHub Actions (SHA-pinned), CodeQL, Gitleaks, Dependabot |

---

## 📁 Project Structure

```text
ASYNTH/
├── .github/
│   ├── dependabot.yml          # Weekly npm & GitHub Actions updates
│   └── workflows/
│       ├── ci.yml              # Lint, build, Playwright, audit, CodeQL, Gitleaks
│       ├── greetings.yml       # First-time contributor greeting (SHA-pinned)
│       └── label.yml           # PR labeling workflow (SHA-pinned)
├── public/
│   ├── 404.html                # Custom CSP-safe 404 page
│   ├── og-image.png            # 1200×630 Open Graph / Twitter preview
│   ├── robots.txt              # Crawler directives
│   ├── sitemap.xml             # XML sitemap
│   └── site.webmanifest        # PWA / web app manifest
├── src/
│   ├── components/
│   │   ├── daily/              # Daily tools, Resume folder, CoolStuff modal & mini-apps
│   │   ├── layout/             # AppShell, Panel, WidgetColumn, DraggableWidget, dndUtils
│   │   ├── links/              # LinksPanel with obfuscated email trigger
│   │   ├── profile/            # ProfileCard & theme toggle transition
│   │   ├── project/            # ProjectHighlightCard & Sanity-powered ProjectsGallery
│   │   ├── tech/               # TechStackPanel with hover icon tooltips
│   │   └── ui/                 # ErrorBoundary, Folder, FaultyTerminal, PixelTrail, etc.
│   ├── hooks/
│   │   └── useIsDark.js        # Reactive theme class hook
│   ├── lib/
│   │   ├── contact.js          # Char-code obfuscated mailto helper
│   │   ├── sanity.js           # Read-only Sanity client, GROQ queries & URL/color sanitizers
│   │   └── utils.js            # Class name utility
│   ├── styles/                 # Tailwind directives, Space Grotesk font faces, theme CSS
│   ├── instrument.js           # Sentry SDK initialization
│   ├── index.html              # SEO, OG/Twitter tags, favicons, JSON-LD Person schema
│   └── main.jsx                # App entry point wrapped in ErrorBoundary
├── tests/
│   ├── a11y.spec.ts            # Automated axe-core WCAG scans (dark desktop & light mobile)
│   └── example.spec.ts         # Smoke tests (title, grid load, no plain-text mailto)
├── eslint.config.js            # ESLint 9 flat config with security rules
├── playwright.config.ts        # Playwright preview-server test config
├── vercel.json                 # Strict CSP & HTTP security headers
└── vite.config.js              # Vite config (root: src, envDir: .., gated allowedHosts)
```

---

## 🔒 Security & Hardening

Security is configured across runtime code, HTTP headers, dependencies, and CI:

- **Strict CSP & Security Headers ([`vercel.json`](./vercel.json))**:
  - `Content-Security-Policy` with `script-src 'self'`, `script-src-attr 'none'`, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`, `upgrade-insecure-requests`, and tightly scoped allowlists for Sanity CDN, Holopin badges, and Sentry ingest.
  - `Strict-Transport-Security` (2-year HSTS with `includeSubDomains; preload`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `COOP`, and `CORP`.
- **Sanity Client Safety ([`src/lib/sanity.js`](./src/lib/sanity.js))**:
  - Public read-only CDN client (`useCdn: true`, `perspective: 'published'`); **no API tokens** in `VITE_*` client variables.
  - Strict validation: `sanitizeSanityAssetUrl` restricts CMS media/PDFs to `https://cdn.sanity.io`, `sanitizeExternalUrl` permits only `http:`/`https:`, and `sanitizeHexColor` validates hex accent strings.
- **Email Harvesting Protection ([`src/lib/contact.js`](./src/lib/contact.js))**:
  - No plain-text email or `mailto:` address is emitted in the compiled JS bundle or initial DOM (verified by Playwright).
  - Includes a hidden honeypot field and input length caps on the inline pitch composer.
- **Supply Chain & CI Controls**:
  - `npm audit --omit=dev`: **0 vulnerabilities** (`engines.node: ">=20.0.0"`).
  - All GitHub Actions are **pinned to immutable commit SHAs** with top-level `permissions: contents: read`.
  - Automated **CodeQL**, **Gitleaks** secret scanning, and weekly **Dependabot** PRs.
  - `server.allowedHosts` is disabled by default and only enabled when `VITE_ALLOW_TUNNEL=true` is explicitly set.

---

## ⚙️ Getting Started

### Prerequisites

- **Node.js 20 LTS or 22 LTS** (`>=20.0.0`)
- **npm** (uses `npm ci` for reproducible installs)

### Local Setup

```powershell
# 1. Clone the repository
git clone https://github.com/Rudra00codes/ASYNTH.git
cd ASYNTH

# 2. Install dependencies cleanly
npm ci

# 3. Copy the public environment template
Copy-Item .env.example .env

# 4. Start the development server
npm run dev
```

*(For LAN or tunnel testing, run `npm run dev:host` with `VITE_ALLOW_TUNNEL=true`.)*

### Environment Variables

All `VITE_*` variables are bundled into client-side code — **never** place private tokens or secrets in them.

| Variable | Required | Description |
| --- | --- | --- |
| `VITE_SANITY_PROJECT_ID` | Yes | Sanity project ID (e.g. `t0f425f1`) |
| `VITE_SANITY_DATASET` | Yes | Sanity dataset name (`production`) |
| `VITE_SANITY_API_VERSION` | Yes | Sanity API version date (`2025-01-01`) |
| `VITE_SENTRY_DSN` | Optional | Public Sentry DSN for browser error & trace reporting |
| `VITE_SENTRY_RELEASE` | Optional | Release identifier attached to Sentry events |

### Scripts

| Command | Action |
| --- | --- |
| `npm run dev` | Start local Vite dev server on `http://localhost:3000` |
| `npm run dev:host` | Expose dev server on local network |
| `npm run build` | Build production bundle into `dist/` |
| `npm run preview` | Preview the built production app locally |
| `npm run lint` | Run ESLint 9 across `src/` (incl. security rules) |
| `npx playwright test` | Run E2E smoke & `@axe-core/playwright` accessibility scans |

---

## 🧪 Testing & CI Pipeline

Every push and pull request targeting `main` runs [`.github/workflows/ci.yml`](./.github/workflows/ci.yml):

1. **Lint, Build & Audit** — `npm ci`, `npm run lint`, `npm run build`, `npm audit --omit=dev --audit-level=high` (plus advisory full-tree audit for dev-only Vite 5 `esbuild`).
2. **Playwright E2E & Accessibility** — Installs Chromium, builds `dist/`, and runs smoke + WCAG 2.0/2.1 A/AA axe scans against `vite preview`.
3. **CodeQL Analysis** — Static security analysis for JavaScript & TypeScript.
4. **Secret Scan (Gitleaks)** — Scans full Git history for accidental credential leaks.

---

## 📬 Contact

- **GitHub:** [@Rudra00codes](https://github.com/Rudra00codes)
- **LinkedIn:** [rudra-pratap-singh1712](https://www.linkedin.com/in/rudra-pratap-singh1712/)
- **X / Twitter:** [@Rudra00codes](https://x.com/Rudra00codes)

---

## 📄 License

Distributed under the [MIT License](./LICENSE).
