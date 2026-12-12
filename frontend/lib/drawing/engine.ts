import type { DrawingTool, StrokeAlgorithm } from './tool-registry';

export const CANVAS_WIDTH = 1200;
export const CANVAS_HEIGHT = 760;

export interface VectorShape {
  id: string;
  toolId: string;
  x: number;
  y: number;
  width: number;
  height: number;
  color: string;
  strokeWidth: number;
  opacity: number;
  fill: boolean;
}

export interface DrawingLayer {
  id: string;
  name: string;
  visible: boolean;
  opacity: number;
  canvas: HTMLCanvasElement;
  shapes: VectorShape[];
}

export function createLayer(id: string, name: string, fill = false): DrawingLayer {
  const canvas = document.createElement('canvas');
  canvas.width = CANVAS_WIDTH;
  canvas.height = CANVAS_HEIGHT;
  if (fill) {
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
  }
  return { id, name, visible: true, opacity: 1, canvas, shapes: [] };
}

export function renderLayers(target: HTMLCanvasElement, layers: DrawingLayer[], preview?: VectorShape | null): void {
  const ctx = target.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, target.width, target.height);
  for (const layer of layers) {
    if (!layer.visible) continue;
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    ctx.drawImage(layer.canvas, 0, 0);
    for (const shape of layer.shapes) drawVectorShape(ctx, shape);
    ctx.restore();
  }
  if (preview) {
    ctx.save();
    ctx.globalAlpha = 0.88;
    drawVectorShape(ctx, preview);
    ctx.restore();
  }
}

export function renderRasterLayers(target: HTMLCanvasElement, layers: DrawingLayer[]): void {
  const ctx = target.getContext('2d');
  if (!ctx) return;
  ctx.clearRect(0, 0, target.width, target.height);
  for (const layer of layers) {
    if (!layer.visible) continue;
    ctx.save();
    ctx.globalAlpha = layer.opacity;
    ctx.drawImage(layer.canvas, 0, 0);
    ctx.restore();
  }
}

function polygon(ctx: CanvasRenderingContext2D, points: Array<[number, number]>): void {
  if (!points.length) return;
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i += 1) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
}

function regularPolygon(x: number, y: number, w: number, h: number, sides: number, rotation = -Math.PI / 2): Array<[number, number]> {
  const cx = x + w / 2;
  const cy = y + h / 2;
  return Array.from({ length: sides }, (_, index) => {
    const angle = rotation + (index / sides) * Math.PI * 2;
    return [cx + Math.cos(angle) * w * 0.48, cy + Math.sin(angle) * h * 0.48] as [number, number];
  });
}

export function drawVectorShape(ctx: CanvasRenderingContext2D, shape: VectorShape): void {
  const x = Math.min(shape.x, shape.x + shape.width);
  const y = Math.min(shape.y, shape.y + shape.height);
  const w = Math.max(1, Math.abs(shape.width));
  const h = Math.max(1, Math.abs(shape.height));
  const type = shape.toolId;
  ctx.save();
  ctx.globalAlpha *= shape.opacity;
  ctx.strokeStyle = shape.color;
  ctx.fillStyle = shape.color;
  ctx.lineWidth = shape.strokeWidth;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  ctx.beginPath();

  switch (type) {
    case 'line':
      ctx.moveTo(shape.x, shape.y); ctx.lineTo(shape.x + shape.width, shape.y + shape.height); break;
    case 'rectangle': ctx.rect(x, y, w, h); break;
    case 'rounded-rectangle': {
      const r = Math.min(24, w * 0.16, h * 0.16);
      ctx.roundRect(x, y, w, h, r); break;
    }
    case 'ellipse': case 'circle': ctx.ellipse(x + w / 2, y + h / 2, type === 'circle' ? Math.min(w, h) / 2 : w / 2, type === 'circle' ? Math.min(w, h) / 2 : h / 2, 0, 0, Math.PI * 2); break;
    case 'triangle': polygon(ctx, [[x + w / 2, y], [x + w, y + h], [x, y + h]]); break;
    case 'right-triangle': polygon(ctx, [[x, y], [x, y + h], [x + w, y + h]]); break;
    case 'diamond': polygon(ctx, [[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]]); break;
    case 'pentagon': polygon(ctx, regularPolygon(x, y, w, h, 5)); break;
    case 'hexagon': polygon(ctx, regularPolygon(x, y, w, h, 6)); break;
    case 'heptagon': polygon(ctx, regularPolygon(x, y, w, h, 7)); break;
    case 'octagon': polygon(ctx, regularPolygon(x, y, w, h, 8)); break;
    case 'star': {
      const points: Array<[number, number]> = [];
      for (let i = 0; i < 10; i += 1) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const r = i % 2 === 0 ? 0.49 : 0.21;
        points.push([x + w / 2 + Math.cos(a) * w * r, y + h / 2 + Math.sin(a) * h * r]);
      }
      polygon(ctx, points); break;
    }
    case 'heart':
      ctx.moveTo(x + w / 2, y + h * 0.92);
      ctx.bezierCurveTo(x + w * 0.06, y + h * 0.58, x - w * 0.02, y + h * 0.12, x + w * 0.28, y + h * 0.1);
      ctx.bezierCurveTo(x + w * 0.43, y + h * 0.02, x + w * 0.5, y + h * 0.2, x + w * 0.5, y + h * 0.25);
      ctx.bezierCurveTo(x + w * 0.62, y - h * 0.02, x + w * 1.02, y + h * 0.05, x + w * 0.92, y + h * 0.42);
      ctx.bezierCurveTo(x + w * 0.88, y + h * 0.64, x + w * 0.66, y + h * 0.82, x + w / 2, y + h * 0.92); break;
    case 'arrow':
      polygon(ctx, [[x, y + h * 0.35], [x + w * 0.62, y + h * 0.35], [x + w * 0.62, y], [x + w, y + h / 2], [x + w * 0.62, y + h], [x + w * 0.62, y + h * 0.65], [x, y + h * 0.65]]); break;
    case 'double-arrow':
      polygon(ctx, [[x, y + h / 2], [x + w * 0.22, y], [x + w * 0.22, y + h * 0.3], [x + w * 0.78, y + h * 0.3], [x + w * 0.78, y], [x + w, y + h / 2], [x + w * 0.78, y + h], [x + w * 0.78, y + h * 0.7], [x + w * 0.22, y + h * 0.7], [x + w * 0.22, y + h]]); break;
    case 'speech-bubble':
      ctx.roundRect(x, y, w, h * 0.78, Math.min(18, w * 0.1, h * 0.1));
      ctx.moveTo(x + w * 0.2, y + h * 0.78); ctx.lineTo(x + w * 0.12, y + h); ctx.lineTo(x + w * 0.4, y + h * 0.78); break;
    case 'cloud':
      ctx.moveTo(x + w * 0.18, y + h * 0.76);
      ctx.bezierCurveTo(x - w * 0.02, y + h * 0.62, x + w * 0.04, y + h * 0.34, x + w * 0.28, y + h * 0.34);
      ctx.bezierCurveTo(x + w * 0.3, y + h * 0.04, x + w * 0.68, y + h * 0.02, x + w * 0.75, y + h * 0.3);
      ctx.bezierCurveTo(x + w * 1.08, y + h * 0.25, x + w * 1.06, y + h * 0.76, x + w * 0.82, y + h * 0.78);
      ctx.closePath(); break;
    case 'leaf':
      ctx.moveTo(x + w * 0.08, y + h * 0.82);
      ctx.bezierCurveTo(x + w * 0.18, y + h * 0.12, x + w * 0.78, y - h * 0.04, x + w * 0.94, y + h * 0.12);
      ctx.bezierCurveTo(x + w * 0.88, y + h * 0.84, x + w * 0.28, y + h * 1.04, x + w * 0.08, y + h * 0.82);
      ctx.moveTo(x + w * 0.12, y + h * 0.84); ctx.quadraticCurveTo(x + w * 0.5, y + h * 0.5, x + w * 0.88, y + h * 0.15); break;
    case 'crescent':
      ctx.arc(x + w * 0.48, y + h * 0.5, Math.min(w, h) * 0.46, -Math.PI / 2, Math.PI / 2, false);
      ctx.arc(x + w * 0.68, y + h * 0.5, Math.min(w, h) * 0.38, Math.PI / 2, -Math.PI / 2, true); ctx.closePath(); break;
    case 'cross':
      polygon(ctx, [[x + w * .38, y], [x + w * .62, y], [x + w * .62, y + h * .38], [x + w, y + h * .38], [x + w, y + h * .62], [x + w * .62, y + h * .62], [x + w * .62, y + h], [x + w * .38, y + h], [x + w * .38, y + h * .62], [x, y + h * .62], [x, y + h * .38], [x + w * .38, y + h * .38]]); break;
    case 'parallelogram': polygon(ctx, [[x + w * .22, y], [x + w, y], [x + w * .78, y + h], [x, y + h]]); break;
    case 'trapezoid': polygon(ctx, [[x + w * .22, y], [x + w * .78, y], [x + w, y + h], [x, y + h]]); break;
    case 'chevron': polygon(ctx, [[x, y], [x + w * .52, y], [x + w, y + h / 2], [x + w * .52, y + h], [x, y + h], [x + w * .48, y + h / 2]]); break;
    case 'cylinder':
      ctx.moveTo(x, y + h * .16); ctx.bezierCurveTo(x, y - h * .06, x + w, y - h * .06, x + w, y + h * .16);
      ctx.lineTo(x + w, y + h * .84); ctx.bezierCurveTo(x + w, y + h * 1.06, x, y + h * 1.06, x, y + h * .84); ctx.closePath();
      ctx.moveTo(x, y + h * .16); ctx.bezierCurveTo(x, y + h * .38, x + w, y + h * .38, x + w, y + h * .16); break;
    case 'cube':
      polygon(ctx, [[x + w * .5, y], [x + w, y + h * .25], [x + w, y + h * .75], [x + w * .5, y + h], [x, y + h * .75], [x, y + h * .25]]);
      ctx.moveTo(x + w * .5, y); ctx.lineTo(x + w * .5, y + h * .5); ctx.moveTo(x, y + h * .25); ctx.lineTo(x + w * .5, y + h * .5); ctx.lineTo(x + w, y + h * .25); ctx.moveTo(x + w * .5, y + h * .5); ctx.lineTo(x + w * .5, y + h); break;
    case 'lightning': polygon(ctx, [[x + w * .56, y], [x + w * .18, y + h * .55], [x + w * .46, y + h * .55], [x + w * .34, y + h], [x + w * .84, y + h * .36], [x + w * .56, y + h * .36]]); break;
    case 'bracket':
      ctx.moveTo(x + w * .72, y); ctx.lineTo(x + w * .28, y); ctx.lineTo(x + w * .28, y + h); ctx.lineTo(x + w * .72, y + h); break;
    case 'arc':
      ctx.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, Math.PI * 1.05, Math.PI * 1.95); break;
    case 'spiral': {
      const cx = x + w / 2; const cy = y + h / 2;
      for (let i = 0; i <= 120; i += 1) {
        const t = i / 120; const a = t * Math.PI * 5.5; const r = t * Math.min(w, h) * 0.46;
        const px = cx + Math.cos(a) * r; const py = cy + Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
      }
      break;
    }
    default: ctx.rect(x, y, w, h);
  }

  if (shape.fill && !['line', 'arc', 'bracket', 'leaf', 'cube'].includes(type)) ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function randomBetween(min: number, max: number): number {
  return min + Math.random() * (max - min);
}

function drawDab(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, alpha: number): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, Math.max(0.5, radius), 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function strokeLine(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, width: number, alpha: number, cap: CanvasLineCap = 'round'): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = Math.max(0.5, width);
  ctx.lineCap = cap;
  ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke();
  ctx.restore();
}

function radialDab(ctx: CanvasRenderingContext2D, x: number, y: number, radius: number, color: string, alpha: number): void {
  const gradient = ctx.createRadialGradient(x, y, 0, x, y, Math.max(1, radius));
  gradient.addColorStop(0, color);
  gradient.addColorStop(0.5, `${color}66`);
  gradient.addColorStop(1, `${color}00`);
  ctx.save(); ctx.globalAlpha = alpha; ctx.fillStyle = gradient;
  ctx.beginPath(); ctx.arc(x, y, radius, 0, Math.PI * 2); ctx.fill(); ctx.restore();
}

export interface StrokeSettings {
  color: string;
  size: number;
  opacity: number;
  pressure: number;
  threeD: boolean;
  threeDColor: boolean;
  depth: number;
}

export function paintSegment(ctx: CanvasRenderingContext2D, tool: DrawingTool, from: { x: number; y: number }, to: { x: number; y: number }, settings: StrokeSettings): void {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const distance = Math.hypot(dx, dy);
  const steps = Math.max(1, Math.ceil(distance / Math.max(2, settings.size * tool.spacing)));
  const baseWidth = Math.max(1, settings.size * tool.sizeScale * (0.42 + settings.pressure * 0.58));
  const alpha = Math.min(1, settings.opacity * tool.opacityScale);
  const angle = Math.atan2(dy, dx) + tool.angle;
  const algo: StrokeAlgorithm = tool.algorithm;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const x = from.x + dx * t;
    const y = from.y + dy * t;
    const jitter = (Math.random() - 0.5) * baseWidth * tool.texture;
    const r = baseWidth / 2;

    if ((settings.threeD || settings.threeDColor) && !['lifting', 'blender', 'smudge-blend'].includes(algo)) {
      ctx.save(); ctx.shadowColor = 'rgba(18, 15, 12, .42)'; ctx.shadowBlur = settings.depth * (settings.threeD ? 1.8 : 0.9); ctx.shadowOffsetX = settings.depth * 0.45; ctx.shadowOffsetY = settings.depth * (settings.threeD ? 1 : 0.55); 
      strokeLine(ctx, x - dx / Math.max(1, distance) * 1.5, y - dy / Math.max(1, distance) * 1.5, x + dx / Math.max(1, distance) * 1.5, y + dy / Math.max(1, distance) * 1.5, settings.color, baseWidth, alpha);
      ctx.restore();
      strokeLine(ctx, x - Math.sin(angle) * r * 0.2, y + Math.cos(angle) * r * 0.2, x + Math.cos(angle) * 0.1, y - Math.sin(angle) * 0.1, '#ffffff', Math.max(1, baseWidth * (settings.threeDColor ? 0.2 : 0.12)), alpha * (settings.threeDColor ? 0.42 : 0.28));
    }

    switch (algo) {
      case 'graphite': case 'soft-graphite': case 'dense-graphite': case 'mechanical-lead': case 'colored-grain': case 'charcoal-dust': case 'conte-wax': case 'grain-noise': case 'hatch-lines': case 'smudge-blend': {
        const widths = algo === 'mechanical-lead' ? 0.35 : algo === 'dense-graphite' ? 1.1 : algo === 'charcoal-dust' ? 1.8 : 1;
        const a = algo === 'soft-graphite' ? alpha * 0.62 : algo === 'dense-graphite' ? alpha : alpha * 0.82;
        if (algo === 'hatch-lines') {
          for (let line = -2; line <= 2; line += 1) {
            const off = line * baseWidth * 0.18;
            strokeLine(ctx, x + off, y - baseWidth * 0.55, x + off + baseWidth * 0.65, y + baseWidth * 0.55, settings.color, Math.max(0.6, baseWidth * 0.075), a * 0.72);
          }
        } else if (algo === 'smudge-blend') {
          ctx.save(); ctx.filter = `blur(${Math.max(1, baseWidth * 0.24)}px)`;
          drawDab(ctx, x, y, r * 1.35, settings.color, alpha * 0.2); ctx.restore();
        } else {
          strokeLine(ctx, x + jitter, y - jitter, x + dx / steps + jitter, y + dy / steps - jitter, settings.color, baseWidth * widths, a);
          if (tool.texture > 0.15 && i % 2 === 0) {
            for (let speck = 0; speck < Math.ceil(tool.texture * 5); speck += 1) drawDab(ctx, x + randomBetween(-r, r), y + randomBetween(-r, r), randomBetween(0.35, 1.4), settings.color, a * 0.34);
          }
        }
        break;
      }
      case 'round': case 'liner': case 'ink': case 'bullet': case 'felt': case 'fine-liner':
        strokeLine(ctx, x, y, x + dx / steps, y + dy / steps, settings.color, baseWidth * (algo === 'fine-liner' ? 0.48 : algo === 'liner' ? 0.62 : 1), alpha);
        break;
      case 'flat': case 'chisel': case 'broad-tip': case 'highlighter': {
        ctx.save(); ctx.translate(x, y); ctx.rotate(angle);
        ctx.globalAlpha = alpha; ctx.fillStyle = settings.color;
        const width = algo === 'highlighter' ? baseWidth * 1.7 : baseWidth;
        ctx.fillRect(-width * 0.5, -baseWidth * 0.18, width, baseWidth * 0.36);
        ctx.restore(); break;
      }
      case 'fan': case 'bristle': case 'rake': case 'twin-tip': {
        const count = algo === 'fan' ? 11 : algo === 'rake' ? 8 : algo === 'twin-tip' ? 2 : 6;
        for (let strand = 0; strand < count; strand += 1) {
          const spread = (strand - (count - 1) / 2) * baseWidth * (algo === 'twin-tip' ? 0.2 : 0.12) * (1 + tool.spread);
          strokeLine(ctx, x + Math.cos(angle + Math.PI / 2) * spread, y + Math.sin(angle + Math.PI / 2) * spread, x + dx / steps + Math.cos(angle + Math.PI / 2) * spread, y + dy / steps + Math.sin(angle + Math.PI / 2) * spread, settings.color, Math.max(0.7, baseWidth / count * 1.3), alpha * (algo === 'fan' ? 0.5 : 0.76));
        }
        break;
      }
      case 'calligraphy': case 'brush-pen': {
        const width = baseWidth * (0.22 + Math.abs(Math.sin(angle + Math.PI / 4)) * 0.9);
        strokeLine(ctx, x, y, x + dx / steps, y + dy / steps, settings.color, width, alpha);
        break;
      }
      case 'dry-brush': case 'chalk': case 'pastel': case 'granulating': case 'granular-wash': case 'dry-granulation': case 'cold-press': case 'rough-paper': {
        if (i % (algo === 'chalk' ? 1 : 2) === 0) {
          const flecks = algo === 'chalk' ? 10 : 7;
          for (let f = 0; f < flecks; f += 1) {
            const a = randomBetween(0, Math.PI * 2); const rad = randomBetween(0, r * (algo === 'dry-brush' ? 1.8 : 1.25));
            drawDab(ctx, x + Math.cos(a) * rad, y + Math.sin(a) * rad, randomBetween(0.5, Math.max(1, baseWidth * 0.1)), settings.color, alpha * randomBetween(0.12, 0.62));
          }
        }
        break;
      }
      case 'oil-paint': case 'acrylic': case 'palette-knife': {
        strokeLine(ctx, x, y, x + dx / steps, y + dy / steps, settings.color, baseWidth * (algo === 'palette-knife' ? 0.72 : 1.15), alpha);
        if (i % 3 === 0) strokeLine(ctx, x - r * 0.2, y - r * 0.24, x + dx / steps, y + dy / steps, '#ffffff', Math.max(1, baseWidth * 0.1), alpha * 0.24);
        if (algo === 'oil-paint' && i % 2 === 0) drawDab(ctx, x + jitter, y - jitter, r * 0.2, settings.color, alpha * 0.42);
        break;
      }
      case 'airbrush': case 'mist-wash':
        radialDab(ctx, x, y, baseWidth * (algo === 'mist-wash' ? 1.5 : 1.1), settings.color, alpha * 0.48);
        break;
      case 'spray': case 'splatter': case 'splashed-wash': {
        const count = algo === 'spray' ? 10 : 17;
        for (let p = 0; p < count; p += 1) {
          const a = randomBetween(0, Math.PI * 2); const rad = randomBetween(0, baseWidth * (1 + tool.spread));
          drawDab(ctx, x + Math.cos(a) * rad, y + Math.sin(a) * rad, randomBetween(0.5, baseWidth * 0.08), settings.color, alpha * randomBetween(0.2, 0.82));
        }
        break;
      }
      case 'texture-stamp': {
        if (i % 2 === 0) {
          for (let p = 0; p < 9; p += 1) {
            const a = (p / 9) * Math.PI * 2;
            drawDab(ctx, x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55, Math.max(1, r * 0.12), settings.color, alpha * 0.7);
          }
        }
        break;
      }
      case 'mop': case 'wash': case 'variegated-wash': case 'transparent-layer': case 'glaze': case 'glazing':
        radialDab(ctx, x, y, baseWidth * 0.9, settings.color, alpha * (algo === 'transparent-layer' ? 0.24 : 0.55));
        if (algo === 'variegated-wash' && i % 4 === 0) drawDab(ctx, x + r * 0.25, y - r * 0.2, r * 0.2, '#d9a76a', alpha * 0.25);
        break;
      case 'stipple':
        for (let p = 0; p < 5; p += 1) drawDab(ctx, x + randomBetween(-r, r), y + randomBetween(-r, r), randomBetween(0.6, Math.max(1, r * 0.13)), settings.color, alpha * 0.72);
        break;
      case 'neon':
        ctx.save(); ctx.shadowColor = settings.color; ctx.shadowBlur = baseWidth * 1.1;
        strokeLine(ctx, x, y, x + dx / steps, y + dy / steps, settings.color, baseWidth * 0.82, alpha); ctx.restore();
        strokeLine(ctx, x, y, x + dx / steps, y + dy / steps, '#ffffff', Math.max(1, baseWidth * 0.16), alpha * 0.66);
        break;
      case 'alcohol-layer':
        radialDab(ctx, x, y, baseWidth * 0.82, settings.color, alpha * 0.6);
        drawDab(ctx, x + randomBetween(-r * .35, r * .35), y + randomBetween(-r * .35, r * .35), r * .32, settings.color, alpha * 0.24);
        break;
      case 'blender': case 'lifting':
        ctx.save(); ctx.globalCompositeOperation = 'destination-out'; drawDab(ctx, x, y, r * 0.72, '#000000', alpha * 0.22); ctx.restore();
        break;
      case 'wet-on-wet': case 'bleed': case 'bloom': case 'backrun': case 'cauliflower': case 'pigment-pool': case 'feathering': case 'wet-edge': case 'drying-edge': case 'tide-line': case 'soft-bloom':
        radialDab(ctx, x, y, baseWidth * (algo === 'backrun' || algo === 'cauliflower' ? 1.35 : 1), settings.color, alpha * 0.55);
        if (i % 4 === 0) {
          ctx.save(); ctx.globalAlpha = alpha * 0.28; ctx.strokeStyle = settings.color; ctx.lineWidth = Math.max(1, baseWidth * 0.08); ctx.beginPath(); ctx.arc(x, y, r * randomBetween(0.65, 1.1), 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
        break;
      case 'wet-on-dry': case 'staining': case 'non-staining': case 'scrubbing':
        strokeLine(ctx, x, y, x + dx / steps, y + dy / steps, settings.color, baseWidth * (algo === 'scrubbing' ? 0.72 : 0.92), alpha * 0.7);
        if (algo === 'scrubbing' && i % 2 === 0) drawDab(ctx, x + jitter, y - jitter, r * 0.18, settings.color, alpha * 0.38);
        break;
      case 'salt': case 'salt-grain':
        if (i % 2 === 0) for (let p = 0; p < 12; p += 1) drawDab(ctx, x + randomBetween(-r, r), y + randomBetween(-r, r), randomBetween(0.4, 1.8), '#ffffff', alpha * 0.45);
        break;
      default:
        strokeLine(ctx, x, y, x + dx / steps, y + dy / steps, settings.color, baseWidth, alpha);
    }
  }
}

export function applyGradient(ctx: CanvasRenderingContext2D, type: string, start: { x: number; y: number }, end: { x: number; y: number }, primary: string, secondary: string, opacity: number, middleStop?: { color: string; position: number }): void {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  const distance = Math.max(1, Math.hypot(dx, dy));
  let gradient: CanvasGradient;
  if (type === 'radial') {
    gradient = ctx.createRadialGradient(start.x, start.y, 0, start.x, start.y, distance);
  } else if (type === 'conic' && 'createConicGradient' in ctx) {
    gradient = ctx.createConicGradient(Math.atan2(dy, dx), start.x, start.y);
  } else if (type === 'angular' && 'createConicGradient' in ctx) {
    gradient = ctx.createConicGradient(Math.atan2(dy, dx) - Math.PI / 2, start.x, start.y);
  } else if (type === 'reflected') {
    gradient = ctx.createLinearGradient(start.x - dx, start.y - dy, end.x, end.y);
  } else {
    gradient = ctx.createLinearGradient(start.x, start.y, end.x, end.y);
  }
  gradient.addColorStop(0, primary);
  if (type === 'reflected') {
    if (middleStop) {
      const position = Math.min(0.75, Math.max(0.25, middleStop.position));
      gradient.addColorStop(position * 0.5, secondary);
      gradient.addColorStop(0.5, middleStop.color);
      gradient.addColorStop(0.5 + position * 0.5, secondary);
    } else gradient.addColorStop(0.5, secondary);
    gradient.addColorStop(1, primary);
  } else {
    if (middleStop) gradient.addColorStop(Math.min(0.95, Math.max(0.05, middleStop.position)), middleStop.color);
    else gradient.addColorStop(0.42, secondary);
    gradient.addColorStop(1, secondary);
  }
  ctx.save(); ctx.globalAlpha = opacity; ctx.fillStyle = gradient; ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); ctx.restore();
}

export function floodFill(canvas: HTMLCanvasElement, x: number, y: number, fillColor: string, tolerance = 24): boolean {
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return false;
  const width = canvas.width;
  const height = canvas.height;
  const px = Math.max(0, Math.min(width - 1, Math.floor(x)));
  const py = Math.max(0, Math.min(height - 1, Math.floor(y)));
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  const start = (py * width + px) * 4;
  const target = [data[start], data[start + 1], data[start + 2], data[start + 3]];
  const rgb = hexToRgba(fillColor);
  if (target[0] === rgb[0] && target[1] === rgb[1] && target[2] === rgb[2] && target[3] === 255) return false;
  const matches = (index: number) => Math.abs(data[index] - target[0]) <= tolerance
    && Math.abs(data[index + 1] - target[1]) <= tolerance
    && Math.abs(data[index + 2] - target[2]) <= tolerance
    && Math.abs(data[index + 3] - target[3]) <= tolerance;
  const visited = new Uint8Array(width * height);
  const queue = new Int32Array(width * height);
  let read = 0; let write = 0;
  const startPos = py * width + px;
  queue[write++] = startPos;
  visited[startPos] = 1;
  while (read < write) {
    const pos = queue[read++];
    const index = pos * 4;
    if (!matches(index)) continue;
    data[index] = rgb[0]; data[index + 1] = rgb[1]; data[index + 2] = rgb[2]; data[index + 3] = 255;
    const cx = pos % width; const cy = Math.floor(pos / width);
    const add = (next: number) => { if (!visited[next]) { visited[next] = 1; queue[write++] = next; } };
    if (cx > 0) add(pos - 1);
    if (cx < width - 1) add(pos + 1);
    if (cy > 0) add(pos - width);
    if (cy < height - 1) add(pos + width);
  }
  ctx.putImageData(image, 0, 0);
  return true;
}

function hexToRgba(hex: string): [number, number, number, number] {
  const value = hex.replace('#', '');
  const normalized = value.length === 3 ? value.split('').map((part) => part + part).join('') : value;
  const number = Number.parseInt(normalized, 16);
  return [(number >> 16) & 255, (number >> 8) & 255, number & 255, 255];
}

export function shapeToSvg(shape: VectorShape): string {
  const x = Math.min(shape.x, shape.x + shape.width);
  const y = Math.min(shape.y, shape.y + shape.height);
  const w = Math.max(1, Math.abs(shape.width));
  const h = Math.max(1, Math.abs(shape.height));
  const fill = shape.fill && !['line', 'arc', 'bracket', 'leaf', 'cube'].includes(shape.toolId) ? shape.color : 'none';
  const common = `fill="${fill}" stroke="${shape.color}" stroke-width="${shape.strokeWidth}" stroke-linecap="round" stroke-linejoin="round" opacity="${shape.opacity}"`;
  const pts = (points: Array<[number, number]>) => points.map(([a, b]) => `${a},${b}`).join(' ');
  switch (shape.toolId) {
    case 'line': return `<line x1="${shape.x}" y1="${shape.y}" x2="${shape.x + shape.width}" y2="${shape.y + shape.height}" ${common}/>`;
    case 'rectangle': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${common}/>`;
    case 'rounded-rectangle': return `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${Math.min(24, w * .16, h * .16)}" ${common}/>`;
    case 'ellipse': case 'circle': return `<ellipse cx="${x + w / 2}" cy="${y + h / 2}" rx="${shape.toolId === 'circle' ? Math.min(w, h) / 2 : w / 2}" ry="${shape.toolId === 'circle' ? Math.min(w, h) / 2 : h / 2}" ${common}/>`;
    case 'triangle': return `<polygon points="${pts([[x + w / 2, y], [x + w, y + h], [x, y + h]])}" ${common}/>`;
    case 'right-triangle': return `<polygon points="${pts([[x, y], [x, y + h], [x + w, y + h]])}" ${common}/>`;
    case 'diamond': return `<polygon points="${pts([[x + w / 2, y], [x + w, y + h / 2], [x + w / 2, y + h], [x, y + h / 2]])}" ${common}/>`;
    case 'pentagon': case 'hexagon': case 'heptagon': case 'octagon': {
      const sides = shape.toolId === 'pentagon' ? 5 : shape.toolId === 'hexagon' ? 6 : shape.toolId === 'heptagon' ? 7 : 8;
      return `<polygon points="${pts(regularPolygon(x, y, w, h, sides))}" ${common}/>`;
    }
    case 'star': {
      const p: Array<[number, number]> = [];
      for (let i = 0; i < 10; i += 1) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 === 0 ? .49 : .21; p.push([x + w / 2 + Math.cos(a) * w * r, y + h / 2 + Math.sin(a) * h * r]); }
      return `<polygon points="${pts(p)}" ${common}/>`;
    }
    case 'heart': return `<path d="M ${x + w / 2} ${y + h * .92} C ${x + w * .06} ${y + h * .58}, ${x - w * .02} ${y + h * .12}, ${x + w * .28} ${y + h * .1} C ${x + w * .43} ${y + h * .02}, ${x + w * .5} ${y + h * .2}, ${x + w * .5} ${y + h * .25} C ${x + w * .62} ${y - h * .02}, ${x + w * 1.02} ${y + h * .05}, ${x + w * .92} ${y + h * .42} C ${x + w * .88} ${y + h * .64}, ${x + w * .66} ${y + h * .82}, ${x + w / 2} ${y + h * .92} Z" ${common}/>`;
    case 'arrow': return `<polygon points="${pts([[x, y + h * .35], [x + w * .62, y + h * .35], [x + w * .62, y], [x + w, y + h / 2], [x + w * .62, y + h], [x + w * .62, y + h * .65], [x, y + h * .65]])}" ${common}/>`;
    case 'speech-bubble': return `<path d="M ${x + 8} ${y} H ${x + w - 8} Q ${x + w} ${y} ${x + w} ${y + 8} V ${y + h * .78 - 8} Q ${x + w} ${y + h * .78} ${x + w - 8} ${y + h * .78} H ${x + w * .4} L ${x + w * .12} ${y + h} L ${x + w * .2} ${y + h * .78} H ${x + 8} Q ${x} ${y + h * .78} ${x} ${y + h * .78 - 8} V ${y + 8} Q ${x} ${y} ${x + 8} ${y} Z" ${common}/>`;
    case 'cloud': return `<path d="M ${x + w * .18} ${y + h * .76} C ${x - w * .02} ${y + h * .62} ${x + w * .04} ${y + h * .34} ${x + w * .28} ${y + h * .34} C ${x + w * .3} ${y + h * .04} ${x + w * .68} ${y + h * .02} ${x + w * .75} ${y + h * .3} C ${x + w * 1.08} ${y + h * .25} ${x + w * 1.06} ${y + h * .76} ${x + w * .82} ${y + h * .78} Z" ${common}/>`;
    case 'leaf': return `<path d="M ${x + w * .08} ${y + h * .82} C ${x + w * .18} ${y + h * .12} ${x + w * .78} ${y - h * .04} ${x + w * .94} ${y + h * .12} C ${x + w * .88} ${y + h * .84} ${x + w * .28} ${y + h * 1.04} ${x + w * .08} ${y + h * .82} M ${x + w * .12} ${y + h * .84} Q ${x + w * .5} ${y + h * .5} ${x + w * .88} ${y + h * .15}" ${common}/>`;
    case 'crescent': return `<path d="M ${x + w * .48} ${y + h * .04} A ${Math.min(w,h) * .46} ${Math.min(w,h) * .46} 0 1 0 ${x + w * .48} ${y + h * .96} A ${Math.min(w,h) * .38} ${Math.min(w,h) * .38} 0 1 1 ${x + w * .48} ${y + h * .04} Z" ${common}/>`;
    case 'cross': return `<polygon points="${pts([[x + w * .38, y], [x + w * .62, y], [x + w * .62, y + h * .38], [x + w, y + h * .38], [x + w, y + h * .62], [x + w * .62, y + h * .62], [x + w * .62, y + h], [x + w * .38, y + h], [x + w * .38, y + h * .62], [x, y + h * .62], [x, y + h * .38], [x + w * .38, y + h * .38]])}" ${common}/>`;
    case 'cylinder': return `<path d="M ${x} ${y + h * .16} C ${x} ${y - h * .06} ${x + w} ${y - h * .06} ${x + w} ${y + h * .16} V ${y + h * .84} C ${x + w} ${y + h * 1.06} ${x} ${y + h * 1.06} ${x} ${y + h * .84} Z M ${x} ${y + h * .16} C ${x} ${y + h * .38} ${x + w} ${y + h * .38} ${x + w} ${y + h * .16}" ${common}/>`;
    case 'cube': return `<path d="M ${x + w * .5} ${y} L ${x + w} ${y + h * .25} V ${y + h * .75} L ${x + w * .5} ${y + h} L ${x} ${y + h * .75} V ${y + h * .25} Z M ${x + w * .5} ${y} V ${y + h * .5} M ${x} ${y + h * .25} L ${x + w * .5} ${y + h * .5} L ${x + w} ${y + h * .25} M ${x + w * .5} ${y + h * .5} V ${y + h}" ${common}/>`;
    case 'double-arrow': return `<polygon points="${pts([[x, y + h / 2], [x + w * .22, y], [x + w * .22, y + h * .3], [x + w * .78, y + h * .3], [x + w * .78, y], [x + w, y + h / 2], [x + w * .78, y + h], [x + w * .78, y + h * .7], [x + w * .22, y + h * .7], [x + w * .22, y + h]])}" ${common}/>`;
    case 'parallelogram': return `<polygon points="${pts([[x + w * .22, y], [x + w, y], [x + w * .78, y + h], [x, y + h]])}" ${common}/>`;
    case 'trapezoid': return `<polygon points="${pts([[x + w * .22, y], [x + w * .78, y], [x + w, y + h], [x, y + h]])}" ${common}/>`;
    case 'chevron': return `<polygon points="${pts([[x, y], [x + w * .52, y], [x + w, y + h / 2], [x + w * .52, y + h], [x, y + h], [x + w * .48, y + h / 2]])}" ${common}/>`;
    case 'lightning': return `<polygon points="${pts([[x + w * .56, y], [x + w * .18, y + h * .55], [x + w * .46, y + h * .55], [x + w * .34, y + h], [x + w * .84, y + h * .36], [x + w * .56, y + h * .36]])}" ${common}/>`;
    case 'bracket': return `<path d="M ${x + w * .72} ${y} H ${x + w * .28} V ${y + h} H ${x + w * .72}" ${common}/>`;
    case 'arc': return `<path d="M ${x + w * .02} ${y + h * .45} A ${w / 2} ${h / 2} 0 1 1 ${x + w * .98} ${y + h * .45}" fill="none" stroke="${shape.color}" stroke-width="${shape.strokeWidth}" opacity="${shape.opacity}"/>`;
    case 'spiral': {
      const cx = x + w / 2; const cy = y + h / 2; let d = '';
      for (let i = 0; i <= 120; i += 1) { const t = i / 120; const a = t * Math.PI * 5.5; const r = t * Math.min(w, h) * .46; d += `${i === 0 ? 'M' : 'L'} ${cx + Math.cos(a) * r} ${cy + Math.sin(a) * r} `; }
      return `<path d="${d}" fill="none" stroke="${shape.color}" stroke-width="${shape.strokeWidth}" opacity="${shape.opacity}"/>`;
    }
    default: return `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${common}/>`;
  }
}

export function buildSvgExport(rasterDataUrl: string, layers: DrawingLayer[]): string {
  const shapes = layers.filter((layer) => layer.visible).flatMap((layer) => layer.shapes.map((shape) => shapeToSvg({ ...shape, opacity: shape.opacity * layer.opacity })));
  return `<?xml version="1.0" encoding="UTF-8"?>\n<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" viewBox="0 0 ${CANVAS_WIDTH} ${CANVAS_HEIGHT}">\n<image x="0" y="0" width="${CANVAS_WIDTH}" height="${CANVAS_HEIGHT}" xlink:href="${rasterDataUrl}"/>\n${shapes.join('\n')}\n</svg>`;
}

export function downloadBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function createPdfFromJpeg(jpegDataUrl: string, imageWidth: number, imageHeight: number): Blob {
  const base64 = jpegDataUrl.split(',')[1] ?? '';
  const binary = atob(base64);
  const imageBytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) imageBytes[i] = binary.charCodeAt(i);
  const pageWidth = 595.28;
  const pageHeight = 841.89;
  const scale = Math.min((pageWidth - 40) / imageWidth, (pageHeight - 40) / imageHeight);
  const drawWidth = imageWidth * scale;
  const drawHeight = imageHeight * scale;
  const x = (pageWidth - drawWidth) / 2;
  const y = (pageHeight - drawHeight) / 2;
  const content = `q\n${drawWidth.toFixed(2)} 0 0 ${drawHeight.toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)} cm\n/Im0 Do\nQ`;
  const encoder = new TextEncoder();
  const contentBytes = encoder.encode(content);
  const chunks: Uint8Array[] = [];
  const offsets: number[] = [0];
  let length = 0;
  const push = (chunk: Uint8Array | string) => {
    const bytes = typeof chunk === 'string' ? encoder.encode(chunk) : chunk;
    chunks.push(bytes); length += bytes.length;
  };
  push('%PDF-1.4\n%âãÏÓ\n');
  const object = (id: number, body: string | Uint8Array) => {
    offsets[id] = length;
    push(`${id} 0 obj\n`);
    if (typeof body === 'string') push(body);
    else push(body);
    push('\nendobj\n');
  };
  object(1, '<< /Type /Catalog /Pages 2 0 R >>');
  object(2, '<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
  object(3, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>`);
  offsets[4] = length;
  push('4 0 obj\n');
  push(`<< /Type /XObject /Subtype /Image /Width ${imageWidth} /Height ${imageHeight} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${imageBytes.length} >>\nstream\n`);
  push(imageBytes); push('\nendstream\nendobj\n');
  offsets[5] = length;
  push(`5 0 obj\n<< /Length ${contentBytes.length} >>\nstream\n`); push(contentBytes); push('\nendstream\nendobj\n');
  const xrefOffset = length;
  push('xref\n0 6\n0000000000 65535 f \n');
  for (let id = 1; id <= 5; id += 1) push(`${String(offsets[id]).padStart(10, '0')} 00000 n \n`);
  push(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF`);
  return new Blob(chunks, { type: 'application/pdf' });
}

export function createGradientPreview(type: string, primary: string, secondary: string): string {
  if (type === 'radial') return `radial-gradient(circle, ${primary}, ${secondary})`;
  if (type === 'conic' || type === 'angular') return `conic-gradient(${primary}, ${secondary}, ${primary})`;
  if (type === 'reflected') return `linear-gradient(90deg, ${primary}, ${secondary}, ${primary})`;
  return `linear-gradient(135deg, ${primary}, ${secondary})`;
}
