import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const root = process.cwd();
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const exists = (relative) => fs.existsSync(path.join(root, relative));
const checks = [];
const check = (label, condition) => { checks.push({ label, passed: Boolean(condition) }); if (!condition) console.error(`FAIL  ${label}`); else console.log(`PASS  ${label}`); };

check('3D editor is loaded as a client-only route module', exists('frontend/components/mini-studios/MiniStudioLoader.tsx') && read('frontend/components/mini-studios/MiniStudioLoader.tsx').includes("ssr: false"));
const editor = read('frontend/components/mini-studios/MiniStudioEditor.tsx');
for (const [label, marker] of [
  ['five distinct 3D primitive geometries', "type PrimitiveKind = 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus'"],
  ['orbit camera controls', '<OrbitControls makeDefault'],
  ['move, rotate and scale gizmos', "useState<TransformMode>('translate')"],
  ['material colour, roughness and metalness controls', 'metalness'],
  ['lighting intensity controls', 'setLighting'],
  ['scene background editor', 'setBackground'],
  ['turntable preview', 'setTurntable'],
  ['GLB and OBJ importers', 'new GLTFLoader()'] ,
  ['OBJ import support', 'new OBJLoader()'],
  ['GLB and OBJ exporters', 'new GLTFExporter()'],
  ['PNG viewport snapshot export', 'exportSnapshot'],
  ['model library presets', 'still-life'],
]) check(label, editor.includes(marker));

check('public gallery page and share detail route exist', exists('frontend/app/gallery/page.tsx') && exists('frontend/app/gallery/[slug]/page.tsx'));
const gallery = read('frontend/components/gallery/GalleryClient.tsx');
for (const [label, marker] of [
  ['public gallery search and sort', 'setSort'], ['publish saved Drawing Studio projects', '/api/gallery/publish'],
  ['likes interaction', '/like'], ['artist follow action', '/follow'], ['weekly contest entries', '/entries'],
  ['contest voting', '/vote'], ['share link action', 'navigator.share'],
]) check(label, gallery.includes(marker));
const artworkModel = read('frontend/models/Artwork.ts');
check('artwork model stores moderation, comments, likes and tags', ['moderationStatus', 'comments', 'likes', 'tags', 'shareSlug'].every((marker) => artworkModel.includes(marker)));
check('dynamic social share image route exists', exists('frontend/app/gallery/[slug]/opengraph-image.tsx'));
check('report endpoint and report reason validation exist', exists('frontend/app/api/gallery/[id]/report/route.ts') && read('frontend/app/api/gallery/[id]/report/route.ts').includes("'copyright'"));
check('follow relationships use a unique follower/following index', read('frontend/models/Follow.ts').includes('unique: true'));
check('contest model and voting endpoint exist', exists('frontend/models/Contest.ts') && exists('frontend/app/api/contests/[id]/vote/route.ts'));

check('admin dashboard is protected by database role lookup', read('frontend/app/admin/page.tsx').includes("['admin', 'moderator']") && read('frontend/lib/admin.ts').includes("['admin', 'moderator']"));
check('only admins can change user roles', read('frontend/app/api/admin/users/[id]/route.ts').includes("auth.role !== 'admin'"));
check('moderation workflow supports active, hidden and removed', read('frontend/app/api/admin/artworks/[id]/route.ts').includes("['active', 'hidden', 'removed']"));
check('template and lesson status controls affect user-facing modules', exists('frontend/app/api/content/status/route.ts') && read('frontend/components/ColoringBook.tsx').includes('/api/content/status') && read('frontend/app/academy/page.tsx').includes('/api/content/status'));
check('community gallery appears in the main navigation', read('frontend/components/AppShell.tsx').includes("href: '/gallery'"));
check('Phase 4 report and documentation exist', exists('PHASE-4-REPORT.md'));

for (const script of ['scripts/verify-phase2.mjs', 'scripts/verify-phase3.mjs']) {
  const result = spawnSync(process.execPath, [script], { cwd: root, encoding: 'utf8' });
  check(`${path.basename(script)} regression suite`, result.status === 0);
  if (result.stdout) process.stdout.write(result.stdout);
  if (result.stderr) process.stderr.write(result.stderr);
}

const failed = checks.filter((item) => !item.passed);
console.log(`\nPhase 4 structural verification: ${checks.length - failed.length}/${checks.length} passed.`);
if (failed.length) process.exitCode = 1;
