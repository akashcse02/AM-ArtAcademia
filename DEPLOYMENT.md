# AM ArtAcademia — Final Setup & Deployment Guide

## Requirements

- Node.js 22 LTS or newer and npm 10+ for local development.
- MongoDB 7 (local or Atlas).
- Redis 7 is recommended for shared leaderboard/cache workloads; the app keeps documented fallback behaviour when optional Redis is not configured.
- Docker Engine + Docker Compose v2 for container deployment.

## Windows local development (no Docker)

1. Extract the project ZIP and open the `AM-ArtAcademia` folder in PowerShell.
2. Copy environment defaults:

   ```powershell
   Copy-Item .env.example .env
   ```

3. Start MongoDB locally or set `MONGODB_URI` in `.env` to your Atlas URI.
4. Install and prepare:

   ```powershell
   npm install
   npm run icons:build
   ```

5. Run checks and start both services:

   ```powershell
   npm run test:all
   npm run typecheck
   npm run dev
   ```

6. Open `http://localhost:3000`. The API listens on `http://localhost:4000`.

`START-DEV-WINDOWS.bat` starts the development servers after the dependencies and shared workspace have been installed. `SETUP-WINDOWS.bat` performs the initial dependency installation. `VERIFY-FINAL-WINDOWS.bat` runs the complete regression, typecheck, production build, performance budget and Playwright browser suite.

## Production Docker Compose

1. Copy `.env.example` to `.env`.
2. Generate two different strong secrets in PowerShell and place them in `.env`:

   ```powershell
   [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
   [Convert]::ToBase64String([Security.Cryptography.RandomNumberGenerator]::GetBytes(48))
   ```

   Use the first output for `JWT_ACCESS_SECRET` and the second for `JWT_REFRESH_SECRET`. Generate a third independent 32-byte value as hex for `MONGO_ROOT_PASSWORD` (for example `[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))`). Never commit `.env`.

3. Set the public site URL and socket URL in `.env`. For a local test these are `http://localhost:3000` and `http://localhost:4000`. For a public deployment, use the public HTTPS origin and the publicly reachable API/socket endpoint.
4. Build and start:

   ```powershell
   docker compose up -d --build
   docker compose ps
   docker compose logs -f frontend backend
   ```

5. Open `http://localhost:3000`. API health: `http://localhost:4000/api/v1/health`.
6. Stop without deleting database volumes:

   ```powershell
   docker compose down
   ```

   To intentionally remove persistent MongoDB/Redis data as well, use `docker compose down -v` (destructive).

The Compose stack runs Next.js, Express/Socket.IO, MongoDB with root authentication enabled, and Redis. The frontend and API use the same built application image but run separate processes. The public Socket.IO URL is embedded into the browser bundle at build time; rebuild the frontend image after changing `NEXT_PUBLIC_SOCKET_URL`.

## Create the first administrator

1. Start the app and register the owner account through `/account`.
2. For Docker Compose, open the authenticated Mongo shell (it prompts for the Mongo root password):

   ```powershell
   docker compose exec mongo mongosh --username amadmin --password --authenticationDatabase admin artverse
   ```

3. Promote only the intended owner email (replace the example):

   ```javascript
   db.users.updateOne({ email: 'owner@example.com' }, { $set: { role: 'admin' } })
   ```

4. Exit the shell and sign out/in again. Never promote an account using an email supplied by an untrusted person.

For a local MongoDB instance without authentication, use `mongosh artverse` and run the same update.

## Public production deployment checklist

- Put a TLS reverse proxy (Caddy, Nginx, Traefik or a managed load balancer) in front of the web app and API.
- Set `NEXT_PUBLIC_APP_URL` to the canonical HTTPS website URL.
- Set `FRONTEND_ORIGIN` to the exact frontend origin(s), comma-separated only when multiple trusted origins are required.
- Set `NEXT_PUBLIC_SOCKET_URL` to the public HTTPS/WSS-compatible Socket.IO endpoint reachable by browsers.
- Use unique random JWT secrets of at least 32 characters. Production startup rejects missing, short or development-only secrets.
- Use a unique MongoDB root password, network allow-lists, backups and TLS for remote database connections. The Compose stack enables MongoDB authentication; keep the database ports private.
- Keep Redis and MongoDB private; do not publish their ports to the public internet.
- Configure Cloudinary and OpenAI only when those integrations are needed. Keep API keys server-side; never prefix secrets with `NEXT_PUBLIC_`.
- Configure the host firewall so only the reverse proxy is public. Restrict or remove direct public access to ports 3000 and 4000 in production.
- Enable monitoring, log retention, database backups and a tested restore procedure.
- Run `npm run test:ci` on the release commit and verify the live health endpoints before announcing launch.

## CI and quality commands

```powershell
npm run test:structural
npm run test:all
npm run typecheck
npm run build
npm run test:performance
npx playwright install chromium
npm run test:e2e
```

GitHub Actions runs the regression suites, TypeScript checks, production build, JavaScript budget and Chromium desktop/mobile E2E/accessibility smoke tests on pushes and pull requests to `main`/`master`.

## Troubleshooting

- `EAI_AGAIN` / `ENOTFOUND` during `npm install`: DNS or network access to the npm registry is unavailable. Check DNS/proxy/firewall, then rerun `npm install --no-audit --no-fund`.
- MongoDB connection refused: start MongoDB or correct `MONGODB_URI`; in Compose inspect `docker compose logs mongo backend`.
- Production secret error: replace both JWT values with separate random 48-byte values; never use the development examples.
- 3D viewport is blank: update GPU drivers and test WebGL in a supported Chromium/Firefox browser; the 3D modules require WebGL.
- Collaboration cannot connect: verify `NEXT_PUBLIC_SOCKET_URL`, the public Socket.IO proxy's WebSocket upgrade support, and `FRONTEND_ORIGIN`.
- AI shows local fallback: this is expected when `OPENAI_API_KEY` is empty or the provider is unavailable.
- Redis fallback: leaderboard endpoints can use MongoDB fallback where implemented; Redis-backed shared behaviour requires a reachable Redis service.

## Release boundaries

A source ZIP and structural regression checks do not prove a live production deployment. Before public launch, run the dependency-backed CI pipeline, configure production secrets/services, complete the browser/a11y/performance audits and verify the actual deployment domain. Features explicitly described as local fallback, optional integrations or browser-local storage retain those boundaries.
