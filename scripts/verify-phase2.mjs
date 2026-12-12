import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(import.meta.url);
const ts = require('typescript');
const Module = require('node:module');

function loadTypeScript(relativePath) {
  const absolutePath = path.join(root, relativePath);
  const source = fs.readFileSync(absolutePath, 'utf8');
  const compiled = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const compiledModule = new Module(absolutePath);
  compiledModule.filename = absolutePath;
  compiledModule.paths = Module._nodeModulePaths(path.dirname(absolutePath));
  compiledModule._compile(compiled, absolutePath);
  return compiledModule.exports;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

const registry = loadTypeScript('frontend/lib/drawing/tool-registry.ts');
const engine = loadTypeScript('frontend/lib/drawing/engine.ts');

assert(registry.validateToolRegistry(), 'The drawing tool registry has incorrect counts or duplicate IDs.');
assert(registry.TOOL_COUNTS.pencil === 10, 'Expected exactly 10 pencil tools.');
assert(registry.TOOL_COUNTS.brush === 20, 'Expected exactly 20 brush tools.');
assert(registry.TOOL_COUNTS.marker === 12, 'Expected exactly 12 marker tools.');
assert(registry.TOOL_COUNTS.watercolor === 32, 'Expected exactly 32 watercolor tools.');
assert(registry.TOOL_COUNTS.shape === 30, 'Expected exactly 30 shape tools.');
assert(registry.TOOL_COUNTS.gradient === 5, 'Expected exactly 5 gradient types.');

for (const [name, tools] of Object.entries({
  pencil: registry.PENCIL_TOOLS,
  brush: registry.BRUSH_TOOLS,
  marker: registry.MARKER_TOOLS,
  watercolor: registry.WATERCOLOR_TOOLS,
})) {
  const configurations = tools.map((tool) => [tool.algorithm, tool.sizeScale, tool.opacityScale, tool.spacing, tool.texture, tool.wetness, tool.angle, tool.spread].join('|'));
  assert(new Set(configurations).size === tools.length, `${name} contains cloned tool configurations.`);
}

for (const shape of registry.SHAPE_TOOLS) {
  const svg = engine.shapeToSvg({
    id: shape.id, toolId: shape.id, x: 10, y: 10, width: 80, height: 60,
    color: '#344d74', strokeWidth: 3, opacity: 1, fill: true,
  });
  assert(svg.startsWith('<') && !svg.startsWith('<rect') || ['rectangle', 'rounded-rectangle'].includes(shape.id), `Shape ${shape.id} is missing its SVG vector export.`);
}

for (const requiredExport of ['floodFill', 'paintSegment', 'drawVectorShape', 'applyGradient', 'buildSvgExport', 'createPdfFromJpeg']) {
  assert(typeof engine[requiredExport] === 'function', `Drawing engine export ${requiredExport} is missing.`);
}

const component = fs.readFileSync(path.join(root, 'frontend/components/DrawingStudio.tsx'), 'utf8');
for (const feature of ['indexedDB', 'getCoalescedEvents', 'createPdfFromJpeg', 'buildSvgExport', 'threeDColor', 'eraserMode', 'SVG_ICONS', 'Ctrl+K']) {
  assert(component.includes(feature), `Drawing Studio feature marker ${feature} is missing.`);
}

console.log('Phase 2 verification passed.');
console.log(`Pencil ${registry.TOOL_COUNTS.pencil} · Brush ${registry.TOOL_COUNTS.brush} · Marker ${registry.TOOL_COUNTS.marker} · Watercolor ${registry.TOOL_COUNTS.watercolor} · Shapes ${registry.TOOL_COUNTS.shape} · Gradients ${registry.TOOL_COUNTS.gradient}`);
console.log('Unique parameter configurations, vector shape exports, engine exports and studio feature markers verified.');
