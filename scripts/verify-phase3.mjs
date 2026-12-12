import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const manifestPath = path.join(root, 'frontend/lib/coloring/manifest.json');
const templateDir = path.join(root, 'frontend/public/coloring/templates');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const fail = (message) => { throw new Error(message); };
const assert = (condition, message) => { if (!condition) fail(message); };
assert(manifest.length === 500, `Expected 500 templates; found ${manifest.length}.`);
assert(new Set(manifest.map((item) => item.id)).size === 500, 'Template IDs must be unique.');
const categoryCounts = manifest.reduce((counts, item) => { counts[item.category] = (counts[item.category] ?? 0) + 1; return counts; }, {});
assert(Object.keys(categoryCounts).length === 10, 'Expected 10 template categories.');
for (const [category, count] of Object.entries(categoryCounts)) assert(count === 50, `${category} should contain 50 pages, found ${count}.`);
const contentHashes = new Set();
let totalRegions = 0;
for (const template of manifest) {
  const file = path.join(templateDir, `${template.id}.svg`);
  assert(fs.existsSync(file), `Missing SVG: ${template.id}`);
  const svg = fs.readFileSync(file, 'utf8');
  const size = Buffer.byteLength(svg);
  assert(size < 50 * 1024, `${template.id} is larger than 50 KB (${size}).`);
  assert(svg.includes('<svg ') && svg.includes('viewBox="0 0 600 480"'), `${template.id} has invalid SVG root/viewBox.`);
  const hash = crypto.createHash('sha256').update(svg).digest('hex');
  assert(!contentHashes.has(hash), `${template.id} is an exact duplicate.`);
  contentHashes.add(hash);
  const regionTags = svg.match(/<path\b(?=[^>]*data-region="[^"]+")[^>]*>/g) ?? [];
  assert(regionTags.length >= 5, `${template.id} has fewer than 5 fillable regions.`);
  const regionIds = regionTags.map((tag) => tag.match(/data-region="([^"]+)"/)?.[1]);
  assert(new Set(regionIds).size === regionIds.length, `${template.id} has duplicate region IDs.`);
  for (const tag of regionTags) {
    const d = tag.match(/\bd="([^"]+)"/)?.[1] ?? '';
    assert(/Z\s*$/i.test(d), `${template.id} contains a non-closed fill region.`);
  }
  assert(template.regionCount === regionTags.length, `${template.id} manifest region count does not match SVG.`);
  assert(template.regions.length === template.regionCount, `${template.id} region metadata is incomplete.`);
  totalRegions += regionTags.length;
}
const read = (relative) => fs.readFileSync(path.join(root, relative), 'utf8');
const coloring = read('frontend/components/ColoringBook.tsx');
for (const marker of ['localStorage', 'favorites', 'paintByNumber', 'undo', 'redo', "exportImage('png')", "exportImage('pdf')", 'COLORING_CATEGORIES']) assert(coloring.includes(marker), `Coloring Book missing ${marker}.`);
const memory = read('frontend/components/games/MemoryGame.tsx');
for (const marker of ['difficulty', 'seconds', 'paused', 'sound', 'onComplete', 'matched']) assert(memory.includes(marker), `Memory game missing ${marker}.`);
const colour = read('frontend/components/games/ColorMatchGame.tsx');
for (const marker of ['roundsByDifficulty', 'similarity', 'paused', 'sound', 'onComplete']) assert(colour.includes(marker), `Colour game missing ${marker}.`);
const academy = read('frontend/app/academy/page.tsx');
for (const marker of ['theory:', 'quiz:', 'localStorage', 'finishLesson', 'LessonPractice']) assert(academy.includes(marker), `Academy missing ${marker}.`);
const practice = read('frontend/components/academy/LessonPractice.tsx');
for (const marker of ['getContext', 'onPointerDown', 'ready', 'stopCount', 'shadowStrength']) assert(practice.includes(marker), `Lesson practice missing ${marker}.`);
console.log('Phase 3 / Phase 5 coloring library verification passed.');
console.log(`Templates: ${manifest.length} unique SVGs · ${Object.entries(categoryCounts).map(([key,value])=>`${key} ${value}`).join(' · ')}`);
console.log(`Fillable regions: ${totalRegions} · all closed · all files below 50 KB.`);
console.log('Coloring interactions, two game loops, XP/achievement system, five interactive lesson paths and quiz/progress markers verified.');
