import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'frontend/public/coloring/templates');
const manifestPath = path.join(root, 'frontend/lib/coloring/manifest.json');
const publicManifestPath = path.join(root, 'frontend/public/coloring/manifest.json');
fs.mkdirSync(outDir, { recursive: true });
const existing = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
const categories = [
  { id: 'animals', label: 'Woodland', nouns: ['foxglove fox','sleepy bear','river otter','red panda','forest deer','hedgehog','squirrel','badger','rabbit','raccoon'], icon: 'paw-print' },
  { id: 'birds', label: 'Birdsong', nouns: ['kingfisher','hummingbird','crane','woodpecker','robin','heron','finch','nightingale','egret','golden oriole'], icon: 'bird' },
  { id: 'ocean', label: 'Ocean', nouns: ['coral garden','nautilus','dolphin','octopus','seashell','manta ray','starfish','sea anemone','reef garden','underwater cave'], icon: 'waves' },
  { id: 'nature', label: 'Nature', nouns: ['fern valley','moonlit garden','orchid','cactus bloom','autumn leaves','rain garden','acorn grove','wild herbs','spring branch','mossy stones'], icon: 'flower-2' },
  { id: 'mandala', label: 'Mandala', nouns: ['petal wheel','sun spiral','lotus ring','star lattice','woven bloom','eightfold flower','leaf geometry','moon mandala','radial garden','ornamental wheel'], icon: 'flower' },
  { id: 'vehicles', label: 'Journey', nouns: ['biplane','scooter','tram','canoe','delivery van','hot-air craft','sailing ship','cable car','tractor','moon rover'], icon: 'car' },
  { id: 'fantasy', label: 'Storybook', nouns: ['cloud dragon','crystal tower','griffin','mermaid','magic mushroom','moon palace','tiny wizard','phoenix nest','star creature','enchanted gate'], icon: 'sparkles' },
  { id: 'food', label: 'Kitchen', nouns: ['citrus bowl','bread basket','mango lassi','noodle bowl','berry tart','spice jars','dumpling plate','garden salad','pancake stack','sweet shop'], icon: 'apple' },
  { id: 'festivals', label: 'Festival', nouns: ['paper lantern','flower garland','drum parade','festival mask','rangoli wheel','celebration boat','light strings','harvest wreath','kite festival','music stage'], icon: 'sparkles' },
  { id: 'bangladesh-heritage', label: 'Bengal', nouns: ['paddy field','terracotta temple','village courtyard','river ferry','nakshi kantha','baul instrument','tea garden','fishing net','palm grove','woven basket'], icon: 'landmark' },
];
const adjectives = ['Quiet','Curious','Golden','Little','Dreaming','Gentle','Bright','Hidden','Playful'];
const esc = (value) => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
function rng(seed) { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
function pointPath(points) { return `M ${points.map(([x,y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join(' L ')} Z`; }
function polygon(cx, cy, rx, ry, n, rotate = 0, inner = 1) {
  const pts = [];
  for (let i=0;i<n;i++) { const a = rotate + i * Math.PI * 2 / n; pts.push([cx + Math.cos(a) * rx * (i%2 ? inner : 1), cy + Math.sin(a) * ry * (i%2 ? inner : 1)]); }
  return pointPath(pts);
}
function makeTemplate(category, localIndex, globalIndex) {
  const random = rng(globalIndex * 7919 + localIndex * 104729 + 17);
  const noun = category.nouns[localIndex % category.nouns.length];
  const adjective = adjectives[Math.floor(random() * adjectives.length)];
  const title = `${adjective} ${noun} · ${String(localIndex + 6).padStart(2,'0')}`;
  const slugBase = noun.toLowerCase().replaceAll(/[^a-z0-9]+/g,'-').replaceAll(/^-|-$/g,'');
  const id = `${category.id}-${String(localIndex + 6).padStart(2,'0')}-${slugBase}-${globalIndex}`;
  const regions = [];
  const regionPaths = [];
  const cx = 300 + (random() - .5) * 26;
  const cy = 235 + (random() - .5) * 24;
  const count = 9 + Math.floor(random() * 6);
  for (let i=0;i<count;i++) {
    const angle = (Math.PI * 2 * i / count) + random() * .18;
    const radius = i === 0 ? 0 : 75 + random() * 112;
    const x = Math.max(82, Math.min(518, cx + Math.cos(angle) * radius));
    const y = Math.max(90, Math.min(390, cy + Math.sin(angle) * radius * .78));
    const rx = 16 + random() * 25;
    const ry = 14 + random() * 29;
    let d;
    const kind = (globalIndex + i) % 5;
    if (kind === 0) d = `M ${x-rx} ${y} C ${x-rx*.9} ${y-ry} ${x+rx*.8} ${y-ry} ${x+rx} ${y} C ${x+rx*.75} ${y+ry} ${x-rx*.75} ${y+ry} ${x-rx} ${y} Z`;
    else if (kind === 1) d = polygon(x,y,rx,ry,6,random()*Math.PI,0.84);
    else if (kind === 2) d = polygon(x,y,rx,ry,8,random()*Math.PI,0.52);
    else if (kind === 3) d = `M ${x} ${y-ry} C ${x+rx*1.4} ${y-ry*.6} ${x+rx*1.2} ${y+ry*.5} ${x} ${y+ry} C ${x-rx*1.2} ${y+ry*.5} ${x-rx*1.4} ${y-ry*.6} ${x} ${y-ry} Z`;
    else d = `M ${x-rx} ${y-ry*.4} Q ${x} ${y-ry*1.5} ${x+rx} ${y-ry*.4} Q ${x+rx*.6} ${y+ry} ${x} ${y+ry} Q ${x-rx*.6} ${y+ry} ${x-rx} ${y-ry*.4} Z`;
    const number = (i % 5) + 1;
    regions.push({ id: `r${i+1}`, number, x: Math.round(x), y: Math.round(y) });
    regionPaths.push(`<path data-region="r${i+1}" data-number="${number}" d="${d}" fill="#fffdf8" stroke="#292720" stroke-width="4.5" stroke-linejoin="round"/>`);
  }
  const rays = Array.from({length: 6 + Math.floor(random()*5)}, (_,i) => {
    const x = 70 + random()*460, y = 70 + random()*340;
    const r = 4 + random()*7;
    return `<path d="M ${x-r} ${y} L ${x+r} ${y} M ${x} ${y-r} L ${x} ${y+r}" stroke="#b8ad9c" stroke-width="2" stroke-linecap="round"/>`;
  }).join('');
  const central = `<path data-region="r${count+1}" data-number="${((count)%5)+1}" d="${polygon(cx,cy,42+random()*12,34+random()*12,Math.floor(5+random()*4),random()*Math.PI,.72)}" fill="#fffdf8" stroke="#292720" stroke-width="5"/>`;
  regions.push({ id: `r${count+1}`, number: ((count)%5)+1, x: Math.round(cx), y: Math.round(cy) });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 480" role="img" aria-label="${esc(title)} coloring template"><rect x="28" y="28" width="544" height="424" rx="26" fill="#fffdf8" stroke="#292720" stroke-width="3"/><g>${rays}${regionPaths.join('')}${central}</g><path d="M 65 65 Q 300 ${38 + (globalIndex%13)} 535 65 M 65 415 Q 300 ${442 - (globalIndex%13)} 535 415" fill="none" stroke="#b8ad9c" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  fs.writeFileSync(path.join(outDir, `${id}.svg`), svg);
  return { id, title, category: category.id, kind: noun, icon: category.icon, description: `A unique ${noun} themed outline with independently fillable regions.`, path: `/coloring/templates/${id}.svg`, regionCount: regions.length, regions };
}

const next = [...existing];
let globalIndex = existing.length;
for (const category of categories) {
  const current = existing.filter((item) => item.category === category.id).length;
  for (let i=current;i<50;i++) {
    next.push(makeTemplate(category, i, globalIndex++));
  }
}
fs.writeFileSync(manifestPath, JSON.stringify(next, null, 2) + '\n');
fs.mkdirSync(path.dirname(publicManifestPath), { recursive: true });
fs.writeFileSync(publicManifestPath, JSON.stringify(next));
console.log(`Generated manifest with ${next.length} unique coloring templates.`);
