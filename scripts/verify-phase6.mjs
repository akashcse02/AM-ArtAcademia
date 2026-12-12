import fs from 'node:fs';
import path from 'node:path';

const checks = [];
const root = process.cwd();
const read = (file) => fs.existsSync(path.join(root, file)) ? fs.readFileSync(path.join(root, file), 'utf8') : '';
const check = (label, condition) => { checks.push({ label, ok: Boolean(condition) }); console.log(`${condition ? 'PASS' : 'FAIL'}  ${label}`); };

const pkg = JSON.parse(read('package.json') || '{}');
const shell = read('frontend/components/AppShell.tsx');
const next = read('frontend/next.config.ts');
const backend = read('backend/src/index.ts');
const compose = read('docker-compose.yml');
const workflow = read('.github/workflows/ci.yml');
const e2e = read('e2e/platform.spec.ts');
const report = read('PHASE-6-REPORT.md');
const deploy = read('DEPLOYMENT.md');
const css = read('frontend/app/globals.css');
const sitemap = read('frontend/app/sitemap.ts');

check('Docker production image exists', read('Dockerfile').includes('FROM node:22-bookworm-slim'));
check('Docker Compose includes web, API, MongoDB and Redis', ['frontend:', 'backend:', 'mongo:', 'redis:'].every((key) => compose.includes(key)));
check('Docker health checks are configured', (compose.match(/healthcheck:/g) || []).length >= 3);
check('Compose MongoDB root authentication is enabled', compose.includes('MONGO_INITDB_ROOT_USERNAME') && compose.includes('MONGO_INITDB_ROOT_PASSWORD') && compose.includes('authSource=admin'));
check('Docker build excludes local secrets and dependencies', read('.dockerignore').includes('.env') && read('.dockerignore').includes('node_modules'));
check('GitHub Actions CI workflow exists', workflow.includes('npm run test:ci') || workflow.includes('npm run test:all'));
check('Playwright desktop and mobile projects exist', read('playwright.config.ts').includes('chromium-desktop') && read('playwright.config.ts').includes('chromium-mobile'));
check('Browser E2E covers primary module routes', publicRouteCoverage(e2e));
check('Axe accessibility smoke test exists', e2e.includes('@a11y') && e2e.includes('AxeBuilder'));
check('Keyboard skip navigation is present', shell.includes('skip-link') && shell.includes('main-content'));
check('Only one main landmark is authored in app shell/components', countMainLandmarks() === 1);
check('Reduced-motion preference is respected', css.includes('prefers-reduced-motion: reduce'));
check('Focus-visible styling exists', css.includes(':focus-visible'));
check('Security response headers are configured', ['X-Content-Type-Options', 'Referrer-Policy', 'X-Frame-Options', 'Permissions-Policy'].every((key) => next.includes(key)));
check('Next.js package import optimization is enabled', next.includes('optimizePackageImports'));
check('API rate limiting is enabled', backend.includes('apiLimiter') && backend.includes('limit: 180'));
check('Collaboration events require room membership', backend.includes("socket.rooms.has(`canvas:${payload.roomId}`)") && backend.includes("socket.rooms.has(`game:${payload.roomId}`)"));
check('Socket event rate limit is enabled', backend.includes('eventCount <= 120'));
check('Backend graceful shutdown is configured', backend.includes('SIGTERM') && backend.includes('mongoose.disconnect'));
check('Landing sitemap excludes private account routes', sitemap.includes("'/gallery'") && !sitemap.includes("'/account'"));
check('Production performance budget script exists', read('scripts/check-performance-budget.mjs').includes('INITIAL_JS_BUDGET_KB'));
check('Phase 6 scripts are registered', ['test:phase6', 'test:structural', 'test:e2e', 'test:a11y', 'test:performance'].every((key) => Boolean(pkg.scripts?.[key])));
check('Deployment guide covers production setup', deploy.includes('docker compose up') && deploy.includes('JWT_ACCESS_SECRET'));
check('Final phase report exists', report.includes('Phase 6') && report.includes('Not verified'));
check('All six phase reports are retained', [1,2,3,4,5,6].every((n) => fs.existsSync(path.join(root, `PHASE-${n}-REPORT.md`))));

const failed = checks.filter((item) => !item.ok);
console.log(`\nPhase 6 structural verification: ${checks.length - failed.length}/${checks.length} passed.`);
if (failed.length) process.exit(1);

function publicRouteCoverage(source) {
  return ['/studio','/coloring','/games','/games/arcade','/academy','/mini-studios','/gallery','/assistant','/collaborate','/sync','/account'].every((route) => source.includes(route));
}
function countMainLandmarks() {
  let count = 0;
  const dirs = ['frontend/app', 'frontend/components'];
  const visit = (dir) => {
    for (const item of fs.readdirSync(path.join(root, dir), { withFileTypes: true })) {
      const rel = path.join(dir, item.name);
      if (item.isDirectory()) visit(rel);
      else if (/\.(tsx|jsx)$/.test(item.name)) count += (fs.readFileSync(path.join(root, rel), 'utf8').match(/<main\b/g) || []).length;
    }
  };
  dirs.forEach(visit);
  return count;
}
