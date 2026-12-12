# AM ArtAcademia — Final Release (Phase 6)

A hand-crafted creative playground built around **The Paper-and-Ink Studio** design direction. This final release retains the Phase 1–5 modules and adds release engineering, security hardening, automated quality checks, browser tests, accessibility smoke checks, performance budgets and Docker deployment.

## Phase 1 foundation (retained)

- npm workspaces monorepo: `frontend`, `backend`, and `shared`
- Next.js App Router + TypeScript frontend
- Express REST API under `/api/v1`
- Shared Zod schemas and account types
- Hand-built AM brushstroke logo lockups, seven illustrated module emblems, and favicon/PWA/social assets
- 200+ consistent, rounded-terminal SVG icons generated from the Lucide icon family
- Paper / Night Studio CSS and Tailwind design tokens, self-hosted Fraunces, DM Sans, and Hind Siliguri fonts
- Responsive navigation, redesigned landing page, and lazy 3D palette showcase
- Bengali-first / English language switch for the Phase 1 shell, landing page, and account area
- Paper / Night theme switch, persisted locally and in the signed-in profile
- Register, login, refresh, logout, current-user profile, and profile preference updates
- MongoDB/Mongoose user storage, bcrypt password hashing, httpOnly access/refresh cookies, refresh-token rotation, Zod validation, origin checks, Helmet, and auth rate limiting

Existing V6 routes for Drawing Studio, Coloring Book, Gaming Zone, Art Academy, 3D Mini Studios, Admin, saved projects, and image upload are retained. The original two games remain available, and Phase 5 adds a separate 25-challenge Creative Arcade with interactive rounds.

## Phase 2 scope — Drawing Studio core

The Drawing Studio is now upgraded from the original single-brush canvas into a layer-aware art workspace:

- Exactly 10 pencil tools, 20 brush tools, 12 marker tools, 32 watercolor tools, 30 vector shapes, and 5 gradient types; every tool has its own preview thumbnail
- Each tool has a distinct renderer algorithm or a distinct parameter configuration in `frontend/lib/drawing/tool-registry.ts`
- Canvas rendering with pointer coalescing, pressure input, smoothing/stabilizer, and touch-friendly controls
- Layer stack with add, select, hide/show, rename, delete, and per-layer vector shapes
- Eraser modes (soft, hard, pixel), tolerance-based flood fill, eyedropper, and gradient drag
- Text placement with Bangla/English fonts, weight and alignment; recolorable SVG icon stamps and emoji stamps
- Color picker with HEX/RGB/HSL readouts, saved swatches, and a five-color image palette sampler
- 3D brush emboss/shadow/highlight and 3D lit/shaded color mode
- Undo/redo history, IndexedDB autosave, and previous-session recovery
- Five gradient modes with a visual middle-stop editor; PNG, JPG, WebP, SVG and A4 PDF export; SVG keeps vector shape objects as SVG paths and embeds raster paint layers
- Fullscreen mode, keyboard shortcuts, and a Ctrl+K command palette
- Responsive Paper-and-Ink styling for desktop and mobile layouts

## Requirements

- Node.js 22 LTS or newer
- npm 10 or newer
- MongoDB Community Server running locally, or a MongoDB Atlas connection string

Docker is not required for this phase.

## Windows setup

1. Extract the ZIP.
2. Open the project root folder (the folder containing this `README.md`) in VS Code.
3. Copy `.env.example` to `.env` in the project root. The included values are development-only; replace both JWT secrets with separate random values before deployment.
4. Make sure MongoDB is running and that `MONGODB_URI` points to it.
5. Open PowerShell in the project root and run:

   ```powershell
   npm install
   npm run icons:build
   npm run build --workspace @am/shared
   npm run dev
   ```

6. Open `http://localhost:3000`.

The frontend runs on port `3000`; the Express API runs on port `4000`. The frontend proxies `/api/v1/*` to Express so browser requests and httpOnly cookies remain same-origin.

### Quick start scripts

- `SETUP-WINDOWS.bat` — copies `.env.example` if needed, installs packages, generates the icon sprite, and builds the shared package.
- `START-DEV-WINDOWS.bat` — starts the frontend and backend together.

## Useful commands

```powershell
npm run dev
npm run typecheck
npm run test
npm run build
npm run icons:build
npm run test:phase2
npm run test:phase3
npm run test:phase4
npm run coloring:verify
```

## Environment variables

See `.env.example` in the project root. At minimum, configure `MONGODB_URI`. In production, set unique random `JWT_ACCESS_SECRET` and `JWT_REFRESH_SECRET` values (32+ characters), `FRONTEND_ORIGIN`, and `NEXT_PUBLIC_APP_URL`, and serve over HTTPS.

## Authentication notes

- Passwords are hashed with bcrypt (12 rounds).
- Access tokens expire after 15 minutes; refresh tokens expire after 30 days and rotate on refresh.
- Both tokens are stored in httpOnly, SameSite=Lax cookies; JavaScript cannot read them.
- Refresh tokens are hashed in MongoDB and invalidated on logout.
- Existing MongoDB user records in the `artverse.users` collection are retained; sign in once again after upgrading because the old V6 session cookie is replaced.
- Auth endpoints are rate-limited; mutating requests are checked against the configured frontend origin.
- Registration is open by default. Admin role assignment remains a database/admin operation; public self-registration cannot grant elevated roles.

## Existing platform and Phase 2 boundaries

- Email verification, password reset email delivery, Google/Facebook OAuth, parent/teacher controls, push notifications, and cloud profile avatars are not included yet.
- Phase 1 language switching covers the global shell, landing page, account and profile screens. Legacy module content remains in its existing language until those modules are upgraded in their respective phases.
- The original Phase 1 3D hero palette was only a showcase; Phase 4 adds the interactive 3D Mini Studio workbench.
- Performance budgets and the complete WCAG/browser/device audit are reserved for the final quality phase. Do not treat this phase as production-certified.
- IndexedDB autosave is local to the current browser profile/device; it is not cloud sync.
- The account-save action uses the existing project API and requires a valid signed-in session plus a working database.
- SVG exports keep vector shape objects editable as SVG elements; brush/text/sticker paint is embedded as a raster image layer.
- Fill operates on the selected raster layer. The Phase 5 symmetry workbench and browser session recorder are available alongside the main layered Drawing Studio; advanced selection/transform/crop and a full accelerated time-lapse editor remain outside this delivery.
- Full Next.js production build, real-browser E2E, Lighthouse and desktop/mobile screenshots could not be completed in this environment because npm registry DNS requests failed (`EAI_AGAIN`). Run the commands above after dependencies install successfully; see `PHASE-2-REPORT.md` for the exact verification record.


## Phase 3 — Coloring Book, Gaming Zone and Art Academy

- Coloring Book originally shipped with 50 generated SVG pages; Phase 5 expands the library to 500 unique pages across 10 categories. Each template has individually addressable closed fill regions, searchable categories, favourites, daily page selection, paint-by-number, hints, zoom/pan, undo/redo, browser autosave, PNG/SVG/PDF export and print styling.
- Template pipeline: `npm run coloring:generate` regenerates the SVG assets and JSON manifest; `npm run coloring:verify` checks uniqueness, category distribution, closed fill regions, metadata consistency and file-size limits.
- Gaming Zone includes Memory Card Match and Colour Match Challenge with three difficulty settings, timer, pause, optional sound, scoring, local XP/levels/coins, daily challenge marker, streaks and achievement badges.
- Art Academy includes five guided lessons with theory, steps, interactive canvas practice, automatic practice criteria, three-question quizzes, completion badges and local progress saving.
- Game and lesson progress, favourites and colouring progress are stored locally in the current browser profile. This phase does not add cloud leaderboards, friend rankings, multiplayer, AI assistance or upload-to-colouring edge conversion; those remain later-phase work.

### Phase 3 verification

```powershell
npm run test:phase2
npm run test:phase3
```

`test:phase3` now validates 500 unique SVG files, 10 categories with 50 templates each, closed fill regions, region metadata and the presence of the interactive module flows. It is a project-level structural verification, not a substitute for browser/device E2E testing.


### Phase 4 additions

- **3D Mini Studios:** client-only React Three Fiber workbench with box, sphere, cylinder, cone and torus primitives; selectable objects; move/rotate/scale gizmos; orbit camera controls; lighting and background controls; roughness/metalness/colour editing; three starter model presets; GLB/OBJ import; GLB/OBJ export; turntable preview; PNG viewport snapshot. The 3D engine is dynamically loaded so it does not block the landing page.
- **Community Gallery:** signed-in artists can publish saved Drawing Studio projects; public masonry-style gallery with search and recent/popular sorting; shareable artwork detail pages; dynamic Open Graph artwork cards; likes, comments, artist follows and reports.
- **Weekly contests:** admin-created contest windows, public entries, owner-only entry submission and one vote per signed-in user per contest.
- **Basic admin workspace:** database-role protected overview, recent user management, admin-only role changes, artwork moderation (active/hidden/removed), and content visibility controls for colouring templates and Art Academy lessons. Moderators can moderate content but cannot change account roles.
- New MongoDB collections: `artworks`, `follows`, `contests`, and `content_overrides`. Existing user and project collections are retained.

### Phase 4 verification and boundaries

Run:

```powershell
npm run test:phase2
npm run test:phase3
npm run test:phase4
npm run typecheck
npm run build
```

The Phase 4 structural verifier checks route/module presence, security guards, content controls and the Phase 2/3 regression scripts. Full Next.js typecheck, production build, MongoDB-backed API tests, real-browser E2E, GLB/OBJ round-trip checks, Lighthouse and mobile screenshots still require dependency installation and a running MongoDB/browser environment. In this build environment, npm registry access failed with `EAI_AGAIN`, so those runtime checks have not been claimed as passed.

### Phase 4 notes

- Gallery publishing uses a saved project from the signed-in account. Drawing Studio's existing Account save action must be used first. Projects with a Cloudinary image URL or a stored canvas data URL can be published.
- Cloudinary image URLs are restricted to `res.cloudinary.com` when publishing to avoid arbitrary remote image embedding.
- Gallery likes, follows, comments, reports, contests and content overrides are database-backed and require MongoDB.
- The 3D editor stores its working scene in the current browser session. Export GLB/OBJ or a PNG snapshot to keep a copy; cloud scene saving is not included in Phase 4.
- GLB and OBJ import/export are supported. GLTF files with external asset references are not accepted by the import control; use a self-contained GLB instead.
- Phase 5 adds the Digital Clay sculpt/texture workbench, 25-game arcade, 500 coloring templates, AI assistant, CMS, cloud sync/conflict controls, offline queue and Socket.IO collaborative rooms.


## Phase 5 — Advanced studio, AI, arcade, collaboration and cloud

- **500 Coloring Book templates:** 10 categories with 50 unique SVG pages each. Each generated page contains independently fillable closed regions and metadata. Run `npm run coloring:generate` (or `npm run coloring:generate:phase5`) to regenerate the expanded library.
- **25 Creative Arcade challenges:** hue and shade matching, pigment outlier, shape counting, pattern completion, mirror and symmetry recognition, temperature and harmony, contrast, grid recall, composition, gradient, colour mixing, value, saturation, rotation, brush choice, negative space, visual difference, pigment knowledge and shadow study. Each game has 10 interactive rounds, scoring, pause/sound controls, local XP/level/coin/streak progression and best-score storage. Signed-in scores can be submitted to daily, weekly and all-time leaderboards; Redis sorted sets are used when configured, with MongoDB aggregation fallback.
- **Advanced Drawing workbench:** 2-way, 4-fold, 8-fold and 12-way radial symmetry guides, brush controls, PNG export and browser MediaRecorder session capture. The recorder exports the format supported by the browser (normally WebM; MP4 only where supported). It is a real-time canvas session recording, not an accelerated time-lapse renderer. The original multilayer Drawing Studio remains intact.
- **3D Digital Clay Studio:** high-resolution sphere sculpting with grab, smooth, inflate, pinch, flatten and mask brushes, plus UV texture painting and viewport PNG export. The sculpt workbench is browser-session based; persistent sculpt project storage and a full undo stack are not included yet.
- **AI Art Assistant:** palette generation, lesson help, drawing feedback and prompt-to-coloring-page tasks. It requires a signed-in account and is limited to 20 requests per user per UTC day. If `OPENAI_API_KEY` is not configured, the assistant uses explicit local fallback guidance/palettes and a generic printable line-art page. AI SVG output is sanitized before it is returned.
- **Studio CMS:** protected CRUD workspace for lesson, template, game and badge records with draft/published/archived states, tags and JSON content bodies. Admins can delete; instructors are restricted to lesson entries. These CMS records are stored in MongoDB; the existing built-in lesson/template catalogues are not automatically replaced by CMS records in this delivery.
- **Cloud sync and offline:** authenticated cloud project listing, local Drawing Studio upload, version-based conflict detection, overwrite/use-cloud/keep-both resolution, an IndexedDB offline upload queue, service-worker shell caching and an offline fallback page. Offline support depends on pages/assets having been visited and cached once.
- **Live collaboration:** authenticated Socket.IO rooms for shared canvas strokes, room presence, clear events and a simple multiplayer pigment duel. Set `NEXT_PUBLIC_SOCKET_URL` to the backend URL.

### Phase 5 setup and verification

Install dependencies from the project root (Socket.IO packages are new in this phase), configure MongoDB, then run:

```powershell
npm install
npm run coloring:generate:phase5
npm run test:phase5
npm run typecheck
npm run build
npm run dev
```

Optional AI configuration: set `OPENAI_API_KEY` and `OPENAI_MODEL` in the root `.env`. Live collaboration uses the authenticated `am_access` cookie and the Express Socket.IO server on port 4000. For browser testing from a different host, set `NEXT_PUBLIC_SOCKET_URL` to the reachable backend URL and add the frontend origin to `FRONTEND_ORIGIN`.

### Phase 5 verification boundaries

The Phase 5 verifier checks source structure, the 500-template catalogue, the 25-game definitions, CMS/API presence, offline queue/service worker, cloud conflict paths, sculpt controls and Socket.IO event validation, and it runs the Phase 2–4 structural regression scripts. Full dependency-backed TypeScript checking, production build, live MongoDB integration, AI-provider calls, two-browser Socket.IO tests, WebGL sculpt interaction, offline device tests, mobile screenshots and Lighthouse are not claimed as passed in this packaging environment. Run them on a Windows/macOS/Linux machine after `npm install` with MongoDB and optional Redis/OpenAI configuration.


## Phase 6 — Final quality, security and deployment

- Production Docker image and Docker Compose services for Next.js, Express/Socket.IO, MongoDB 7 with root authentication and Redis 7.
- GitHub Actions CI workflow for structural regressions, unit tests, TypeScript, production build, JavaScript budget and Chromium desktop/mobile browser tests.
- Playwright E2E coverage for primary module routes, keyboard skip navigation, mobile overflow and axe-core WCAG 2.1 A/AA smoke checks.
- Landing-page initial JavaScript gzip budget checker (150 KB target) using the Next.js build manifest.
- Security response headers, API rate limiting, Socket.IO event rate limits and room-membership validation, graceful backend shutdown.
- Accessibility skip link, single main landmark, focus-visible styling and reduced-motion support.
- Updated SEO sitemap/robots rules and production deployment/troubleshooting documentation.

### Final release commands

```powershell
npm install
npm run icons:build
npm run test:structural
npm run test:all
npm run typecheck
npm run build
npm run test:performance
npx playwright install chromium
npm run test:e2e
```

For the complete CI sequence use `npm run test:ci`. On Windows, `VERIFY-FINAL-WINDOWS.bat` runs the same release checks after Playwright Chromium has been installed. For container deployment see [`DEPLOYMENT.md`](./DEPLOYMENT.md) and run `docker compose up -d --build` after configuring a `.env` file with unique production JWT secrets.

### Phase 6 verification boundary

The source package includes all six phase reports and the final quality tooling. In the packaging environment the npm registry request timed out, so dependency-backed unit tests, full semantic typecheck, Next.js production build, Playwright/axe browser tests, measured production bundle budget, live MongoDB/Redis checks and Docker build were not executed. The earlier Phase 2–5 structural regression scripts did pass. Do not treat the package as production-certified until the included CI workflow completes successfully on a network-enabled machine. See [`PHASE-6-REPORT.md`](./PHASE-6-REPORT.md) for the exact test status.


## VS Code quick start (Bangla)

Open `AM-ArtAcademia.code-workspace` in Visual Studio Code. Follow [`VS-CODE-START-HERE-BN.md`](./VS-CODE-START-HERE-BN.md) for first-time setup, integrated tasks, MongoDB configuration and debugging.

## V6.1 UI fixes

The header uses a compact six-module navigation with a More menu for Home, AI Art Assistant, Collaboration and Cloud Sync. The Coloring Book supports saved custom pigments, lazy thumbnail pagination (24 initial cards), a separately cached 500-template manifest, and cached SVG loads. See `UI-FIXES.md` and run `npm run test:ui-fixes` to verify these changes.
