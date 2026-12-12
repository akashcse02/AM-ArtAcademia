import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const root = path.resolve('frontend/.next');
const budgetKb = Number(process.env.INITIAL_JS_BUDGET_KB || 150);
const manifests = ['app-build-manifest.json', 'build-manifest.json'];
let manifest;
let manifestName;
for (const name of manifests) {
  const file = path.join(root, name);
  if (fs.existsSync(file)) {
    manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
    manifestName = name;
    break;
  }
}
if (!manifest) {
  console.error('Performance budget cannot run: frontend/.next build manifest is missing. Run npm run build first.');
  process.exit(2);
}

const pages = manifest.pages || {};
const entry = pages['/page'] || pages['/'] || pages['/_app'] || Object.entries(pages).find(([key]) => key.endsWith('/page'))?.[1];
if (!Array.isArray(entry)) {
  console.error(`Could not locate the landing-page JS entry in ${manifestName}.`);
  process.exit(2);
}
const assets = [...new Set(entry.filter((item) => typeof item === 'string' && item.endsWith('.js')))];
let total = 0;
const rows = [];
for (const asset of assets) {
  const file = path.join(root, asset.replace(/^\/+/, ''));
  if (!fs.existsSync(file)) continue;
  const bytes = gzipSync(fs.readFileSync(file)).byteLength;
  total += bytes;
  rows.push({ asset, bytes });
}
if (!rows.length) {
  console.error('No landing-page JavaScript assets were found in the build manifest.');
  process.exit(2);
}
console.log(`Landing page initial JavaScript: ${(total / 1024).toFixed(1)} KB gzip (budget ${budgetKb} KB).`);
for (const row of rows.sort((a, b) => b.bytes - a.bytes)) console.log(`  ${(row.bytes / 1024).toFixed(1).padStart(6)} KB  ${row.asset}`);
if (total > budgetKb * 1024) {
  console.error('FAIL: initial JavaScript exceeds the configured performance budget.');
  process.exit(1);
}
console.log('PASS: initial JavaScript is within budget.');
