export type ToolCategory = 'pencil' | 'brush' | 'marker' | 'watercolor' | 'shape' | 'utility' | 'gradient' | 'text' | 'sticker';

export type StrokeAlgorithm =
  | 'graphite' | 'soft-graphite' | 'dense-graphite' | 'mechanical-lead' | 'colored-grain' | 'charcoal-dust'
  | 'conte-wax' | 'grain-noise' | 'hatch-lines' | 'smudge-blend'
  | 'round' | 'flat' | 'fan' | 'bristle' | 'dry-brush' | 'calligraphy' | 'oil-paint' | 'acrylic'
  | 'airbrush' | 'splatter' | 'chalk' | 'spray' | 'ink' | 'texture-stamp' | 'palette-knife' | 'mop'
  | 'liner' | 'stipple' | 'rake' | 'glaze' | 'chisel' | 'bullet' | 'highlighter' | 'felt' | 'alcohol-layer'
  | 'brush-pen' | 'fine-liner' | 'broad-tip' | 'twin-tip' | 'neon' | 'pastel' | 'blender'
  | 'wet-on-wet' | 'wet-on-dry' | 'bleed' | 'granulating' | 'salt' | 'backrun' | 'glazing' | 'wash'
  | 'drying-edge' | 'bloom' | 'lifting' | 'scrubbing' | 'granular-wash' | 'transparent-layer' | 'variegated-wash'
  | 'feathering' | 'tide-line' | 'soft-bloom' | 'pigment-pool' | 'cold-press' | 'rough-paper' | 'staining'
  | 'non-staining' | 'cauliflower' | 'wet-edge' | 'dry-granulation' | 'splashed-wash' | 'mist-wash' | 'salt-grain'
  | 'line' | 'rectangle' | 'rounded-rectangle' | 'ellipse' | 'circle' | 'triangle' | 'right-triangle' | 'diamond'
  | 'pentagon' | 'hexagon' | 'heptagon' | 'octagon' | 'star' | 'heart' | 'arrow' | 'double-arrow'
  | 'speech-bubble' | 'cloud' | 'leaf' | 'crescent' | 'cross' | 'parallelogram' | 'trapezoid' | 'chevron'
  | 'cylinder' | 'cube' | 'lightning' | 'bracket' | 'arc' | 'spiral';

export interface DrawingTool {
  id: string;
  label: string;
  category: ToolCategory;
  algorithm: StrokeAlgorithm;
  hint: string;
  sizeScale: number;
  opacityScale: number;
  spacing: number;
  texture: number;
  wetness: number;
  angle: number;
  spread: number;
}

function makeTool(
  category: ToolCategory,
  id: string,
  label: string,
  algorithm: StrokeAlgorithm,
  values: Partial<Omit<DrawingTool, 'id' | 'label' | 'category' | 'algorithm'>> = {},
): DrawingTool {
  return {
    id, label, category, algorithm,
    hint: `${label} · ${algorithm.replaceAll('-', ' ')}`,
    sizeScale: 1, opacityScale: 1, spacing: 0.12, texture: 0, wetness: 0, angle: 0, spread: 0,
    ...values,
  };
}

export const PENCIL_TOOLS: DrawingTool[] = [
  makeTool('pencil', 'hb', 'HB Graphite', 'graphite', { sizeScale: 0.75, opacityScale: 0.72, texture: 0.22, spacing: 0.07 }),
  makeTool('pencil', '2b', '2B Soft Graphite', 'soft-graphite', { sizeScale: 1.05, opacityScale: 0.82, texture: 0.34, spacing: 0.08 }),
  makeTool('pencil', '6b', '6B Dark Graphite', 'dense-graphite', { sizeScale: 1.3, opacityScale: 0.95, texture: 0.48, spacing: 0.06 }),
  makeTool('pencil', 'mechanical', 'Mechanical', 'mechanical-lead', { sizeScale: 0.38, opacityScale: 0.92, texture: 0.02, spacing: 0.03 }),
  makeTool('pencil', 'colored', 'Colored Pencil', 'colored-grain', { sizeScale: 0.88, opacityScale: 0.84, texture: 0.58, spacing: 0.11 }),
  makeTool('pencil', 'charcoal', 'Charcoal', 'charcoal-dust', { sizeScale: 1.5, opacityScale: 0.82, texture: 0.82, spacing: 0.16 }),
  makeTool('pencil', 'conte', 'Conté Crayon', 'conte-wax', { sizeScale: 1.18, opacityScale: 0.86, texture: 0.66, spacing: 0.1 }),
  makeTool('pencil', 'grainy', 'Grainy Sketch', 'grain-noise', { sizeScale: 0.94, opacityScale: 0.8, texture: 0.92, spacing: 0.18 }),
  makeTool('pencil', 'hatching', 'Cross-Hatching', 'hatch-lines', { sizeScale: 0.72, opacityScale: 0.78, texture: 0.44, spacing: 0.1, angle: 0.7 }),
  makeTool('pencil', 'blending', 'Blending Stump', 'smudge-blend', { sizeScale: 1.8, opacityScale: 0.42, texture: 0.16, spacing: 0.05 }),
];

export const BRUSH_TOOLS: DrawingTool[] = [
  makeTool('brush', 'round', 'Round Brush', 'round', { sizeScale: 1, opacityScale: 1, spacing: 0.05 }),
  makeTool('brush', 'flat', 'Flat Brush', 'flat', { sizeScale: 1.15, opacityScale: 0.94, spacing: 0.06, angle: 0.25 }),
  makeTool('brush', 'fan', 'Fan Brush', 'fan', { sizeScale: 1.25, opacityScale: 0.64, spacing: 0.1, spread: 0.72 }),
  makeTool('brush', 'bristle', 'Bristle Brush', 'bristle', { sizeScale: 1.12, opacityScale: 0.86, spacing: 0.07, texture: 0.35, spread: 0.44 }),
  makeTool('brush', 'dry', 'Dry Brush', 'dry-brush', { sizeScale: 1.3, opacityScale: 0.72, spacing: 0.22, texture: 0.8 }),
  makeTool('brush', 'calligraphy', 'Calligraphy', 'calligraphy', { sizeScale: 1.08, opacityScale: 1, spacing: 0.04, angle: 0.55 }),
  makeTool('brush', 'oil', 'Oil Paint', 'oil-paint', { sizeScale: 1.55, opacityScale: 0.96, spacing: 0.08, texture: 0.4, wetness: 0.45 }),
  makeTool('brush', 'acrylic', 'Acrylic', 'acrylic', { sizeScale: 1.32, opacityScale: 1, spacing: 0.06, texture: 0.22 }),
  makeTool('brush', 'airbrush', 'Airbrush', 'airbrush', { sizeScale: 1.9, opacityScale: 0.32, spacing: 0.04, spread: 0.8 }),
  makeTool('brush', 'splatter', 'Splatter', 'splatter', { sizeScale: 1.1, opacityScale: 0.9, spacing: 0.24, texture: 0.92, spread: 1 }),
  makeTool('brush', 'chalk', 'Chalk', 'chalk', { sizeScale: 1.22, opacityScale: 0.82, spacing: 0.14, texture: 0.88 }),
  makeTool('brush', 'spray', 'Spray Can', 'spray', { sizeScale: 1.45, opacityScale: 0.46, spacing: 0.09, texture: 0.7, spread: 1 }),
  makeTool('brush', 'ink', 'Ink Pen', 'ink', { sizeScale: 0.72, opacityScale: 1, spacing: 0.02 }),
  makeTool('brush', 'stamp', 'Texture Stamp', 'texture-stamp', { sizeScale: 1.25, opacityScale: 0.9, spacing: 0.34, texture: 0.9 }),
  makeTool('brush', 'knife', 'Palette Knife', 'palette-knife', { sizeScale: 1.45, opacityScale: 0.96, spacing: 0.08, angle: 0.18 }),
  makeTool('brush', 'mop', 'Mop Brush', 'mop', { sizeScale: 1.8, opacityScale: 0.5, spacing: 0.06, wetness: 0.8, spread: 0.5 }),
  makeTool('brush', 'liner', 'Detail Liner', 'liner', { sizeScale: 0.38, opacityScale: 1, spacing: 0.02 }),
  makeTool('brush', 'stipple', 'Stipple Brush', 'stipple', { sizeScale: 0.92, opacityScale: 0.86, spacing: 0.3, texture: 0.75 }),
  makeTool('brush', 'rake', 'Rake Brush', 'rake', { sizeScale: 1.35, opacityScale: 0.84, spacing: 0.1, spread: 0.64 }),
  makeTool('brush', 'glaze', 'Glaze Brush', 'glaze', { sizeScale: 1.45, opacityScale: 0.22, spacing: 0.04, wetness: 0.3 }),
];

export const MARKER_TOOLS: DrawingTool[] = [
  makeTool('marker', 'chisel', 'Chisel Tip', 'chisel', { sizeScale: 1.25, opacityScale: 0.88, spacing: 0.04, angle: 0.35 }),
  makeTool('marker', 'bullet', 'Bullet Tip', 'bullet', { sizeScale: 1, opacityScale: 0.92, spacing: 0.04 }),
  makeTool('marker', 'highlighter', 'Highlighter', 'highlighter', { sizeScale: 1.8, opacityScale: 0.26, spacing: 0.02 }),
  makeTool('marker', 'felt', 'Felt Tip', 'felt', { sizeScale: 0.94, opacityScale: 0.9, spacing: 0.03, texture: 0.08 }),
  makeTool('marker', 'alcohol', 'Alcohol Layered', 'alcohol-layer', { sizeScale: 1.15, opacityScale: 0.32, spacing: 0.03, wetness: 0.45 }),
  makeTool('marker', 'brush-pen', 'Brush Pen', 'brush-pen', { sizeScale: 1.15, opacityScale: 0.98, spacing: 0.04, angle: 0.3 }),
  makeTool('marker', 'fine-liner', 'Fine Liner', 'fine-liner', { sizeScale: 0.34, opacityScale: 1, spacing: 0.02 }),
  makeTool('marker', 'broad', 'Broad Tip', 'broad-tip', { sizeScale: 2, opacityScale: 0.86, spacing: 0.03, angle: 0.15 }),
  makeTool('marker', 'twin', 'Twin Tip', 'twin-tip', { sizeScale: 1.05, opacityScale: 0.82, spacing: 0.04, spread: 0.22 }),
  makeTool('marker', 'neon', 'Neon Marker', 'neon', { sizeScale: 1.2, opacityScale: 0.95, spacing: 0.04, wetness: 0.3 }),
  makeTool('marker', 'pastel', 'Pastel Marker', 'pastel', { sizeScale: 1.35, opacityScale: 0.48, spacing: 0.1, texture: 0.4 }),
  makeTool('marker', 'blender', 'Colorless Blender', 'blender', { sizeScale: 1.45, opacityScale: 0.18, spacing: 0.04, wetness: 0.7 }),
];

export const WATERCOLOR_TOOLS: DrawingTool[] = [
  makeTool('watercolor', 'wet-wet', 'Wet on Wet', 'wet-on-wet', { sizeScale: 1.7, opacityScale: 0.24, spacing: 0.12, wetness: 1, spread: 0.85 }),
  makeTool('watercolor', 'wet-dry', 'Wet on Dry', 'wet-on-dry', { sizeScale: 1.1, opacityScale: 0.46, spacing: 0.08, wetness: 0.45 }),
  makeTool('watercolor', 'bleed', 'Pigment Bleed', 'bleed', { sizeScale: 1.4, opacityScale: 0.32, spacing: 0.14, wetness: 0.95, spread: 0.9 }),
  makeTool('watercolor', 'granulating', 'Granulating', 'granulating', { sizeScale: 1.25, opacityScale: 0.5, spacing: 0.18, texture: 0.9 }),
  makeTool('watercolor', 'salt', 'Salt Texture', 'salt', { sizeScale: 1.5, opacityScale: 0.42, spacing: 0.2, texture: 1 }),
  makeTool('watercolor', 'backrun', 'Backrun', 'backrun', { sizeScale: 1.8, opacityScale: 0.26, spacing: 0.16, wetness: 1, spread: 1 }),
  makeTool('watercolor', 'glazing', 'Glazing', 'glazing', { sizeScale: 1.2, opacityScale: 0.18, spacing: 0.06, wetness: 0.25 }),
  makeTool('watercolor', 'wash', 'Flat Wash', 'wash', { sizeScale: 2.1, opacityScale: 0.22, spacing: 0.05, wetness: 0.6 }),
  makeTool('watercolor', 'drying-edge', 'Drying Edge', 'drying-edge', { sizeScale: 1.35, opacityScale: 0.34, spacing: 0.12, wetness: 0.4, texture: 0.35 }),
  makeTool('watercolor', 'bloom', 'Bloom Effect', 'bloom', { sizeScale: 1.7, opacityScale: 0.3, spacing: 0.18, wetness: 1 }),
  makeTool('watercolor', 'lifting', 'Pigment Lifting', 'lifting', { sizeScale: 1.1, opacityScale: 0.7, spacing: 0.08, wetness: 0.4 }),
  makeTool('watercolor', 'scrubbing', 'Scrubbing', 'scrubbing', { sizeScale: 0.95, opacityScale: 0.56, spacing: 0.06, texture: 0.65 }),
  makeTool('watercolor', 'granular-wash', 'Granular Wash', 'granular-wash', { sizeScale: 1.9, opacityScale: 0.28, spacing: 0.15, texture: 0.95 }),
  makeTool('watercolor', 'transparent', 'Transparent Layer', 'transparent-layer', { sizeScale: 1.5, opacityScale: 0.12, spacing: 0.04, wetness: 0.2 }),
  makeTool('watercolor', 'variegated', 'Variegated Wash', 'variegated-wash', { sizeScale: 1.8, opacityScale: 0.34, spacing: 0.1, wetness: 0.8, spread: 0.7 }),
  makeTool('watercolor', 'feathering', 'Feathering', 'feathering', { sizeScale: 1.15, opacityScale: 0.3, spacing: 0.12, wetness: 0.85, spread: 0.75 }),
  makeTool('watercolor', 'tide-line', 'Tide Line', 'tide-line', { sizeScale: 1.35, opacityScale: 0.4, spacing: 0.08, wetness: 0.55 }),
  makeTool('watercolor', 'soft-bloom', 'Soft Bloom', 'soft-bloom', { sizeScale: 1.7, opacityScale: 0.2, spacing: 0.16, wetness: 0.95, spread: 0.8 }),
  makeTool('watercolor', 'pigment-pool', 'Pigment Pool', 'pigment-pool', { sizeScale: 1.3, opacityScale: 0.62, spacing: 0.15, wetness: 0.7 }),
  makeTool('watercolor', 'cold-press', 'Cold Press Paper', 'cold-press', { sizeScale: 1.2, opacityScale: 0.48, spacing: 0.13, texture: 0.45 }),
  makeTool('watercolor', 'rough-paper', 'Rough Paper', 'rough-paper', { sizeScale: 1.2, opacityScale: 0.5, spacing: 0.2, texture: 0.9 }),
  makeTool('watercolor', 'staining', 'Staining Pigment', 'staining', { sizeScale: 1.4, opacityScale: 0.55, spacing: 0.07, wetness: 0.3 }),
  makeTool('watercolor', 'non-staining', 'Non-Staining', 'non-staining', { sizeScale: 1.4, opacityScale: 0.28, spacing: 0.08, wetness: 0.6 }),
  makeTool('watercolor', 'cauliflower', 'Cauliflower', 'cauliflower', { sizeScale: 1.6, opacityScale: 0.3, spacing: 0.2, wetness: 1, spread: 0.9 }),
  makeTool('watercolor', 'wet-edge', 'Wet Edge', 'wet-edge', { sizeScale: 1.45, opacityScale: 0.35, spacing: 0.06, wetness: 0.85 }),
  makeTool('watercolor', 'dry-granulation', 'Dry Granulation', 'dry-granulation', { sizeScale: 1.2, opacityScale: 0.54, spacing: 0.22, texture: 1 }),
  makeTool('watercolor', 'splashed-wash', 'Splashed Wash', 'splashed-wash', { sizeScale: 1.8, opacityScale: 0.38, spacing: 0.24, texture: 0.8, spread: 1 }),
  makeTool('watercolor', 'mist-wash', 'Mist Wash', 'mist-wash', { sizeScale: 2.2, opacityScale: 0.12, spacing: 0.04, wetness: 1, spread: 0.85 }),
  makeTool('watercolor', 'salt-grain', 'Salt Grain', 'salt-grain', { sizeScale: 1.4, opacityScale: 0.42, spacing: 0.2, texture: 1 }),
  makeTool('watercolor', 'backwash', 'Backwash Ring', 'backrun', { sizeScale: 1.6, opacityScale: 0.3, spacing: 0.18, wetness: 1, spread: 0.8 }),
  makeTool('watercolor', 'edge-softener', 'Edge Softener', 'soft-bloom', { sizeScale: 1.5, opacityScale: 0.14, spacing: 0.06, wetness: 0.95, spread: 0.7 }),
  makeTool('watercolor', 'pigment-spray', 'Pigment Spray', 'splashed-wash', { sizeScale: 1.1, opacityScale: 0.48, spacing: 0.28, texture: 0.95, spread: 1 }),
];

export const SHAPE_TOOLS: DrawingTool[] = [
  makeTool('shape', 'line', 'Line', 'line'),
  makeTool('shape', 'rectangle', 'Rectangle', 'rectangle'),
  makeTool('shape', 'rounded-rectangle', 'Rounded Rectangle', 'rounded-rectangle'),
  makeTool('shape', 'ellipse', 'Ellipse', 'ellipse'),
  makeTool('shape', 'circle', 'Circle', 'circle'),
  makeTool('shape', 'triangle', 'Triangle', 'triangle'),
  makeTool('shape', 'right-triangle', 'Right Triangle', 'right-triangle'),
  makeTool('shape', 'diamond', 'Diamond', 'diamond'),
  makeTool('shape', 'pentagon', 'Pentagon', 'pentagon'),
  makeTool('shape', 'hexagon', 'Hexagon', 'hexagon'),
  makeTool('shape', 'heptagon', 'Heptagon', 'heptagon'),
  makeTool('shape', 'octagon', 'Octagon', 'octagon'),
  makeTool('shape', 'star', 'Star', 'star'),
  makeTool('shape', 'heart', 'Heart', 'heart'),
  makeTool('shape', 'arrow', 'Arrow', 'arrow'),
  makeTool('shape', 'double-arrow', 'Double Arrow', 'double-arrow'),
  makeTool('shape', 'speech-bubble', 'Speech Bubble', 'speech-bubble'),
  makeTool('shape', 'cloud', 'Cloud', 'cloud'),
  makeTool('shape', 'leaf', 'Leaf', 'leaf'),
  makeTool('shape', 'crescent', 'Crescent', 'crescent'),
  makeTool('shape', 'cross', 'Cross', 'cross'),
  makeTool('shape', 'parallelogram', 'Parallelogram', 'parallelogram'),
  makeTool('shape', 'trapezoid', 'Trapezoid', 'trapezoid'),
  makeTool('shape', 'chevron', 'Chevron', 'chevron'),
  makeTool('shape', 'cylinder', 'Cylinder', 'cylinder'),
  makeTool('shape', 'cube', 'Cube', 'cube'),
  makeTool('shape', 'lightning', 'Lightning', 'lightning'),
  makeTool('shape', 'bracket', 'Bracket', 'bracket'),
  makeTool('shape', 'arc', 'Arc', 'arc'),
  makeTool('shape', 'spiral', 'Spiral', 'spiral'),
];

export const GRADIENT_TYPES = [
  { id: 'linear', label: 'Linear' },
  { id: 'radial', label: 'Radial' },
  { id: 'conic', label: 'Conic' },
  { id: 'angular', label: 'Angular' },
  { id: 'reflected', label: 'Reflected' },
] as const;

export const TOOL_REGISTRY: DrawingTool[] = [...PENCIL_TOOLS, ...BRUSH_TOOLS, ...MARKER_TOOLS, ...WATERCOLOR_TOOLS, ...SHAPE_TOOLS];
export const TOOL_COUNTS = {
  pencil: PENCIL_TOOLS.length,
  brush: BRUSH_TOOLS.length,
  marker: MARKER_TOOLS.length,
  watercolor: WATERCOLOR_TOOLS.length,
  shape: SHAPE_TOOLS.length,
  gradient: GRADIENT_TYPES.length,
} as const;

export function validateToolRegistry(): boolean {
  const ids = TOOL_REGISTRY.map((tool) => tool.id);
  return new Set(ids).size === ids.length
    && TOOL_COUNTS.pencil === 10
    && TOOL_COUNTS.brush === 20
    && TOOL_COUNTS.marker === 12
    && TOOL_COUNTS.watercolor === 32
    && TOOL_COUNTS.shape === 30
    && TOOL_COUNTS.gradient === 5;
}
