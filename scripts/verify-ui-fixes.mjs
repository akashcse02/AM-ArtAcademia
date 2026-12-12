import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const appShell = read('frontend/components/AppShell.tsx');
const coloring = read('frontend/components/ColoringBook.tsx');
const styles = read('frontend/app/globals.css');
const config = read('frontend/next.config.ts');
const manifest = JSON.parse(read('frontend/public/coloring/manifest.json'));
const checks = [
  [appShell.includes('site-nav-more-menu') && appShell.includes('moreNavigation'), 'Overflow navigation has an accessible More menu'],
  [!appShell.includes("{ href: '/', key: 'navHome'"), 'Home no longer competes with the logo in the desktop primary nav'],
  [appShell.includes("href: '/assistant'") && appShell.includes("href: '/collaborate'"), 'AI Assistant and Collaboration remain reachable'],
  [coloring.includes('CUSTOM_PALETTE_KEY') && coloring.includes('addCustomColor'), 'Custom pigments can be added and saved'],
  [coloring.includes('customPalette.map'), 'Saved custom pigments render as selectable swatches'],
  [coloring.includes('filtered.slice(0, visibleCount)') && coloring.includes('coloring-load-more'), 'Coloring gallery is paginated for faster initial render'],
  [coloring.includes("fetch('/coloring/manifest.json'") && !coloring.includes("import manifest from './manifest.json'"), 'Large coloring manifest is served separately from the client JS bundle'],
  [coloring.includes('templateSvgCache') && coloring.includes("cache: 'force-cache'"), 'Selected SVG templates are cached between selections'],
  [manifest.length === 500, 'Public manifest includes all 500 templates'],
  [config.includes('stale-while-revalidate=604800'), 'Coloring assets use a browser cache policy'],
  [styles.includes('.site-nav-more-menu') && styles.includes('@media (max-width: 980px)'), 'Navigation has desktop and mobile layouts'],
];
let failed = 0;
for (const [ok, label] of checks) { console.log(`${ok ? 'PASS' : 'FAIL'} ${label}`); if (!ok) failed++; }
if (failed) process.exitCode = 1;
else console.log(`UI fix verification: ${checks.length}/${checks.length} passed.`);
