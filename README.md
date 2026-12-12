<p align="center">
  <img src="frontend/public/social/og-image.png" alt="AM ArtAcademia — The Paper and Ink Studio" width="100%" />
</p>

<h1 align="center">AM ArtAcademia</h1>

<p align="center">
  <strong>Draw · Colour · Learn · Play · Create</strong><br />
  A creative digital studio for drawing, colouring, learning art, playing creative games and exploring 3D.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-15-black?logo=nextdotjs" alt="Next.js 15" />
  <img src="https://img.shields.io/badge/React-19-149ECA?logo=react" alt="React 19" />
  <img src="https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3.4-06B6D4?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/Node.js-22+-339933?logo=nodedotjs" alt="Node.js 22+" />
  <img src="https://img.shields.io/badge/MongoDB-8-47A248?logo=mongodb" alt="MongoDB" />
</p>

<p align="center">
  <a href="#website-screenshots">Screenshots</a> ·
  <a href="#features">Features</a> ·
  <a href="#run-locally">Run locally</a> ·
  <a href="#project-structure">Project structure</a> ·
  <a href="docs/TECHNICAL-README.md">Technical documentation</a>
</p>

---

## About the project

**AM ArtAcademia** is designed around the **Paper-and-Ink Studio** concept: warm paper colours, pigment-inspired accents, expressive typography and a matching Night Studio theme.

The project is organised as a TypeScript monorepo:

- **Frontend:** Next.js App Router, React, Tailwind CSS and React Three Fiber.
- **Backend:** Node.js, Express, REST API and Socket.IO.
- **Data:** MongoDB/Mongoose, with optional Redis and Cloudinary integrations.
- **Shared:** Common TypeScript types and Zod schemas.

> **Screenshot gallery:** The images below are screenshot slots so the GitHub page is ready for your real website captures. Replace each PNG in `docs/screenshots/` with your own screenshot using the same filename. The README gallery will update automatically.

# Website screenshots

## 1. Homepage

<p align="center"><img src="docs/screenshots/01-home-hero.png" alt="Homepage hero screenshot slot" width="100%" /></p>
<p align="center"><img src="docs/screenshots/02-home-full-page.png" alt="Full homepage screenshot slot" width="100%" /></p>

## 2. Navigation and responsive layout

| Desktop navigation | Mobile navigation |
|---|---|
| <img src="docs/screenshots/03-navigation-desktop.png" alt="Desktop navigation screenshot slot" width="100%" /> | <img src="docs/screenshots/04-navigation-mobile.png" alt="Mobile navigation screenshot slot" width="100%" /> |

## 3. Drawing Studio

<p align="center"><img src="docs/screenshots/05-drawing-studio.png" alt="Drawing Studio screenshot slot" width="100%" /></p>

## 4. Coloring Book

| Coloring Book workspace | Pigment palette and custom colour |
|---|---|
| <img src="docs/screenshots/06-coloring-book.png" alt="Coloring Book screenshot slot" width="100%" /> | <img src="docs/screenshots/07-coloring-palette.png" alt="Coloring palette screenshot slot" width="100%" /> |

## 5. Gaming Zone and Creative Arcade

| Gaming Zone | Creative Arcade |
|---|---|
| <img src="docs/screenshots/08-gaming-zone.png" alt="Gaming Zone screenshot slot" width="100%" /> | <img src="docs/screenshots/09-creative-arcade.png" alt="Creative Arcade screenshot slot" width="100%" /> |

## 6. Art Academy

<p align="center"><img src="docs/screenshots/10-art-academy.png" alt="Art Academy screenshot slot" width="100%" /></p>

## 7. 3D Mini Studios

| 3D Mini Studios | 3D Sculpt Studio |
|---|---|
| <img src="docs/screenshots/11-mini-studios.png" alt="3D Mini Studios screenshot slot" width="100%" /> | <img src="docs/screenshots/12-3d-sculpt.png" alt="3D Sculpt Studio screenshot slot" width="100%" /> |

## 8. Community Gallery

| Public gallery | Artwork details |
|---|---|
| <img src="docs/screenshots/13-community-gallery.png" alt="Community Gallery screenshot slot" width="100%" /> | <img src="docs/screenshots/14-artwork-detail.png" alt="Artwork detail screenshot slot" width="100%" /> |

## 9. AI Art Assistant

<p align="center"><img src="docs/screenshots/15-ai-assistant.png" alt="AI Art Assistant screenshot slot" width="100%" /></p>

## 10. User account

<p align="center"><img src="docs/screenshots/16-account-profile.png" alt="User account screenshot slot" width="100%" /></p>

## 11. Admin Dashboard and CMS

| Admin Dashboard | Admin CMS |
|---|---|
| <img src="docs/screenshots/17-admin-dashboard.png" alt="Admin Dashboard screenshot slot" width="100%" /> | <img src="docs/screenshots/18-admin-cms.png" alt="Admin CMS screenshot slot" width="100%" /> |

## 12. Cloud Sync and Collaboration

| Cloud Sync / Offline | Collaboration |
|---|---|
| <img src="docs/screenshots/19-cloud-sync.png" alt="Cloud Sync screenshot slot" width="100%" /> | <img src="docs/screenshots/20-collaboration.png" alt="Collaboration screenshot slot" width="100%" /> |

## 13. Themes and mobile experience

| Night Studio theme | Mobile responsive experience |
|---|---|
| <img src="docs/screenshots/21-night-studio.png" alt="Night Studio theme screenshot slot" width="100%" /> | <img src="docs/screenshots/22-mobile-responsive.png" alt="Mobile responsive screenshot slot" width="100%" /> |

---

## Features

### Drawing Studio
- Layer-aware drawing workspace.
- 10 pencil tools, 20 brushes, 12 markers and 32 watercolor presets.
- 30 vector shapes and five gradient modes.
- Eraser, flood fill, eyedropper, text and colour tools.
- Undo/redo, autosave, recovery and export options.
- Desktop and touch-oriented controls.

### Coloring Book
- 500 SVG colouring templates across 10 categories.
- Custom pigment colours, tap-to-fill, zoom and pan.
- Hints, paint-by-number, favourites and search.
- Browser progress saving and export/print options.

### Gaming Zone
- Memory Card Match and Color Match Challenge.
- Creative Arcade with additional challenge experiences.
- Scoring, difficulty options and local progression features.

### Art Academy
- Five guided art lessons.
- Theory, step-by-step practice and quizzes.
- Local lesson progress and completion feedback.

### 3D Mini Studios
- 3D primitive objects and scene controls.
- Object transforms, materials, lighting and background controls.
- Model import/export and sculpting workspace.

### Community
- Public artwork gallery and artwork detail pages.
- Likes, comments, follows and sharing.
- Weekly contests, voting and report/moderation flows.

### AI Art Assistant
- Art guidance and colour-palette assistance.
- Optional provider integration through environment variables.
- Local fallback guidance when an external AI key is not configured.

### Accounts and Admin
- Registration, sign-in and profile area.
- Admin overview and content-management workspace.
- Role-aware moderation and content tools.

### Cloud, offline and collaboration
- Cloud-sync and offline-support interfaces.
- Shared-canvas collaboration features.
- Optional Redis and other integrations where configured.

## Application routes

| Section | Local route |
|---|---|
| Homepage | `/` |
| Drawing Studio | `/studio` |
| Coloring Book | `/coloring` |
| Gaming Zone | `/games` |
| Creative Arcade | `/games/arcade` |
| Art Academy | `/academy` |
| 3D Mini Studios | `/mini-studios` |
| 3D Sculpt Studio | `/mini-studios/sculpt` |
| Community Gallery | `/gallery` |
| Artwork details | `/gallery/[slug]` |
| AI Art Assistant | `/assistant` |
| User Account | `/account` |
| Admin Dashboard | `/admin` |
| Admin CMS | `/admin/cms` |
| Cloud Sync | `/sync` |
| Collaboration | `/collaborate` |

## Tech stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 15, React 19, TypeScript |
| Styling | Tailwind CSS, custom CSS design tokens |
| 3D | Three.js, React Three Fiber, Drei |
| Backend | Node.js, Express, Socket.IO |
| Database | MongoDB, Mongoose |
| Validation | Zod |
| State / browser storage | Local browser storage, IndexedDB features |
| Quality | Vitest, Playwright, axe-core |
| Deployment | Docker, Docker Compose, GitHub Actions |

## Run locally

### Requirements

- Node.js **22 or newer**
- npm **10 or newer**
- MongoDB local service or MongoDB Atlas URI
- Git and Visual Studio Code (recommended)

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd AM-ArtAcademia
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create your environment file

**Windows PowerShell:**

```powershell
Copy-Item .env.example .env
```

**macOS / Linux:**

```bash
cp .env.example .env
```

Open `.env` and check the MongoDB connection:

```env
NODE_ENV=development
PORT=4000
FRONTEND_ORIGIN=http://localhost:3000
API_INTERNAL_URL=http://localhost:4000
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SOCKET_URL=http://localhost:4000
MONGODB_URI=mongodb://127.0.0.1:27017/artverse
```

Keep your real API keys and production secrets private. Never commit `.env`.

### 4. Generate the icon sprite

```bash
npm run icons:build
```

### 5. Start the full application

```bash
npm run dev
```

Open the web application at [http://localhost:3000](http://localhost:3000). The Express API runs on port `4000`.

## Useful development commands

```bash
npm run dev
npm run dev:web
npm run dev:api
npm run build
npm run typecheck
npm run test
npm run test:structural
npm run test:phase2
npm run test:phase3
npm run test:phase4
npm run test:phase5
npm run test:phase6
npm run test:ui-fixes
npm run coloring:verify
npm run test:e2e
npm run test:a11y
npm run test:ci
```

## Project structure

```text
AM-ArtAcademia/
├── frontend/
│   ├── app/                 # Next.js routes and API handlers
│   ├── components/          # UI, drawing and 3D components
│   ├── lib/                 # Drawing, games, auth and data helpers
│   └── public/              # Brand, icons, PWA and colouring assets
├── backend/                 # Express API, auth and Socket.IO
├── shared/                  # Shared TypeScript types and Zod schemas
├── scripts/                 # Build and verification scripts
├── docs/
│   ├── screenshots/         # GitHub README screenshot gallery
│   └── TECHNICAL-README.md  # Detailed technical notes
├── .env.example
├── docker-compose.yml
├── package.json
└── README.md
```

## Add your own website screenshots to GitHub

The gallery already has named screenshot files in `docs/screenshots/`. These are labelled placeholders, not screenshots of the running website.

1. Run the website locally and open the page you want to capture.
2. Take a clean screenshot (desktop screenshots are best at **1280 × 720** or wider).
3. Save it using the exact filename shown in the gallery, for example `01-home-hero.png`.
4. Replace the matching placeholder image in `docs/screenshots/`.
5. Commit and push the updated image to GitHub.

```bash
git add README.md docs/screenshots
git commit -m "docs: add AM ArtAcademia website screenshots"
git push
```

See [`docs/SCREENSHOT-GUIDE-BN.md`](docs/SCREENSHOT-GUIDE-BN.md) for the Bengali step-by-step guide and complete screenshot filename list.

## Verification status

The project includes structural regression scripts, TypeScript checks, production build scripts, Playwright tests, accessibility smoke checks and a GitHub Actions workflow.

**Important:** Source-level and structural checks have passed in the packaging environment, but a complete production certification has not been claimed. Dependency installation, full semantic type-checking, Next.js production build, browser E2E, Lighthouse and live MongoDB/Redis integration still need to be run in an environment with working npm access and the required services.

See [`PHASE-6-REPORT.md`](PHASE-6-REPORT.md), [`DEPLOYMENT.md`](DEPLOYMENT.md) and [`docs/TECHNICAL-README.md`](docs/TECHNICAL-README.md).

---

<p align="center">Made with creativity, code and a little pigment dust.<br /><strong>AM ArtAcademia — The Paper & Ink Studio</strong></p>
