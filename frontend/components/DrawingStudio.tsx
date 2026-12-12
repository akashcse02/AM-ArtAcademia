'use client';

import { useCallback, useEffect, useMemo, useRef, useState, type PointerEvent as ReactPointerEvent } from 'react';
import {
  AlignCenter, AlignLeft, AlignRight, ArrowDownToLine, Check, ChevronDown, Command,
  Download, Eye, EyeOff, FileImage, ImagePlus, Layers3, Maximize2, Minimize2, Palette, Plus,
  Redo2, Save, Search, Sparkles, Trash2, Type, Undo2, X,
} from 'lucide-react';
import {
  applyGradient, buildSvgExport, CANVAS_HEIGHT, CANVAS_WIDTH, createLayer, createPdfFromJpeg,
  downloadBlob, DrawingLayer, floodFill, paintSegment, renderLayers, renderRasterLayers,
  StrokeSettings, VectorShape,
} from '@/lib/drawing/engine';
import {
  BRUSH_TOOLS, GRADIENT_TYPES, MARKER_TOOLS, PENCIL_TOOLS, SHAPE_TOOLS,
  TOOL_COUNTS, TOOL_REGISTRY, ToolCategory, DrawingTool, WATERCOLOR_TOOLS,
} from '@/lib/drawing/tool-registry';

type ToolTab = ToolCategory | 'utility';
type UtilityTool = 'eraser' | 'fill' | 'eyedropper' | 'text' | 'sticker' | 'gradient';
type StudioTool = string;

type StoredLayer = {
  id: string; name: string; visible: boolean; opacity: number; image: string; shapes: VectorShape[];
};
type StoredDocument = {
  version: 2; savedAt: number; layers: StoredLayer[]; activeLayerId: string;
  color: string; secondary: string; size: number; opacity: number; threeD: boolean; threeDColor: boolean;
};
type HistoryLayer = {
  id: string; name: string; visible: boolean; opacity: number; image: ImageData; shapes: VectorShape[];
};
type HistoryFrame = { layers: HistoryLayer[]; activeLayerId: string };
type PointerState = {
  drawing: boolean; start: { x: number; y: number }; last: { x: number; y: number };
  preview: VectorShape | null; toolId: StudioTool;
};

const UTILITY_TOOLS: Array<{ id: UtilityTool; label: string; description: string }> = [
  { id: 'eraser', label: 'Eraser', description: 'Erase pixels on the active layer' },
  { id: 'fill', label: 'Fill', description: 'Flood fill with color tolerance' },
  { id: 'eyedropper', label: 'Eyedropper', description: 'Pick a color from the artwork' },
  { id: 'text', label: 'Text', description: 'Add Bangla or English text' },
  { id: 'sticker', label: 'Icons & Emoji', description: 'Stamp a symbol or emoji' },
  { id: 'gradient', label: 'Gradient', description: 'Apply one of five gradient types' },
];
const CATEGORY_TABS: Array<{ id: ToolTab; label: string; count?: number }> = [
  { id: 'pencil', label: 'Pencil', count: TOOL_COUNTS.pencil },
  { id: 'brush', label: 'Brush', count: TOOL_COUNTS.brush },
  { id: 'marker', label: 'Marker', count: TOOL_COUNTS.marker },
  { id: 'watercolor', label: 'Watercolor', count: TOOL_COUNTS.watercolor },
  { id: 'shape', label: 'Shapes', count: TOOL_COUNTS.shape },
  { id: 'utility', label: 'Utilities' },
  { id: 'gradient', label: 'Gradients', count: TOOL_COUNTS.gradient },
];
const SWATCHES = ['#25221f', '#f6f0e4', '#c85b3d', '#344d74', '#d99b35', '#667a59', '#315e78', '#a34f65', '#80604c', '#d9b6a0', '#8b8c8d', '#ffffff'];
const STICKERS = ['✦', '✿', '❀', '★', '♥', '☀', '☾', '☁', '☘', '♫', '✧', '❋', '🌼', '🦋', '🐈', '🐦', '🍓', '🍄', '🌈', '🌙', '🎨', '🪴', '🌻', '🐝'];
const SVG_ICONS = [
  { id: 'star', label: 'Star', path: 'M50 5 L61 37 L95 37 L68 57 L78 90 L50 70 L22 90 L32 57 L5 37 L39 37 Z' },
  { id: 'heart', label: 'Heart', path: 'M50 88 C5 58 8 22 31 18 C42 16 49 23 50 31 C56 17 76 13 88 28 C104 51 76 75 50 88 Z' },
  { id: 'flower', label: 'Flower', path: 'M50 50 C27 45 28 15 50 8 C72 15 73 45 50 50 C55 27 85 28 92 50 C85 72 55 73 50 50 C73 55 72 85 50 92 C28 85 27 55 50 50 C45 73 15 72 8 50 C15 28 45 27 50 50 Z' },
  { id: 'leaf', label: 'Leaf', path: 'M15 82 C18 30 57 8 88 12 C88 50 65 86 15 82 Z M17 82 L77 25' },
  { id: 'sun', label: 'Sun', path: 'M50 24 A26 26 0 1 0 50 76 A26 26 0 1 0 50 24 M50 5 V15 M50 85 V95 M5 50 H15 M85 50 H95 M18 18 L25 25 M75 75 L82 82 M82 18 L75 25 M25 75 L18 82' },
  { id: 'cloud', label: 'Cloud', path: 'M22 70 C5 68 6 42 28 40 C31 15 65 12 75 38 C99 35 102 68 82 72 Z' },
  { id: 'moon', label: 'Moon', path: 'M74 13 C45 23 37 59 58 81 C35 89 12 72 12 48 C12 20 42 3 74 13 Z' },
  { id: 'diamond', label: 'Diamond', path: 'M50 7 L91 50 L50 93 L9 50 Z M9 50 H91 M50 7 L35 50 L50 93 L65 50 Z' },
  { id: 'music', label: 'Music', path: 'M62 12 V66 C62 80 45 88 34 79 C23 70 33 57 48 58 C52 58 56 59 59 61 V22 L85 16 V61 C85 75 68 83 57 74' },
  { id: 'crown', label: 'Crown', path: 'M12 75 L7 28 L33 47 L50 12 L67 47 L93 28 L88 75 Z M12 85 H88' },
  { id: 'spark', label: 'Spark', path: 'M50 4 L59 39 L95 50 L59 60 L50 96 L40 60 L5 50 L40 39 Z' },
  { id: 'flower-pot', label: 'Plant', path: 'M25 52 H75 L68 90 H32 Z M50 52 V15 M50 30 C25 32 20 12 22 8 C42 7 52 16 50 30 M50 38 C74 39 82 22 80 17 C60 15 49 24 50 38' },
];

function makeId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto ? crypto.randomUUID() : `layer-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function openAutosaveDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('am-art-academia-studio', 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains('documents')) db.createObjectStore('documents');
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB could not be opened'));
  });
}

async function readAutosave(): Promise<StoredDocument | null> {
  const db = await openAutosaveDb();
  return new Promise((resolve, reject) => {
    const request = db.transaction('documents', 'readonly').objectStore('documents').get('drawing-studio');
    request.onsuccess = () => { db.close(); resolve((request.result as StoredDocument | undefined) ?? null); };
    request.onerror = () => { db.close(); reject(request.error ?? new Error('Autosave could not be read')); };
  });
}

async function writeAutosave(documentData: StoredDocument): Promise<void> {
  const db = await openAutosaveDb();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('documents', 'readwrite');
    transaction.objectStore('documents').put(documentData, 'drawing-studio');
    transaction.oncomplete = () => { db.close(); resolve(); };
    transaction.onerror = () => { db.close(); reject(transaction.error ?? new Error('Autosave could not be written')); };
  });
}

function imageFromDataUrl(dataUrl: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('Saved artwork could not be restored'));
    image.src = dataUrl;
  });
}

function cloneImageData(image: ImageData): ImageData {
  return new ImageData(new Uint8ClampedArray(image.data), image.width, image.height);
}

function getRgbHex(hex: string): string {
  const value = hex.replace('#', '');
  const normalized = value.length === 3 ? value.split('').map((part) => part + part).join('') : value;
  const number = Number.parseInt(normalized, 16);
  return `RGB ${[(number >> 16) & 255, (number >> 8) & 255, number & 255].join(' · ')}`;
}

function hexToHsl(hex: string): string {
  const value = hex.replace('#', '');
  const n = Number.parseInt(value.length === 3 ? value.split('').map((v) => v + v).join('') : value, 16);
  const r = ((n >> 16) & 255) / 255; const g = ((n >> 8) & 255) / 255; const b = (n & 255) / 255;
  const max = Math.max(r, g, b); const min = Math.min(r, g, b); const delta = max - min;
  let h = 0; let s = 0; const l = (max + min) / 2;
  if (delta) {
    s = delta / (1 - Math.abs(2 * l - 1));
    if (max === r) h = ((g - b) / delta) % 6;
    else if (max === g) h = (b - r) / delta + 2;
    else h = (r - g) / delta + 4;
    h *= 60; if (h < 0) h += 360;
  }
  return `HSL ${Math.round(h)}° · ${Math.round(s * 100)}% · ${Math.round(l * 100)}%`;
}

const SHAPE_PREVIEW_PATHS: Record<string, string> = {
  line: 'M4 22 L32 6', rectangle: 'M5 5 H31 V23 H5 Z', 'rounded-rectangle': 'M10 5 H26 Q31 5 31 10 V18 Q31 23 26 23 H10 Q5 23 5 18 V10 Q5 5 10 5 Z',
  ellipse: 'M18 4 C36 4 36 24 18 24 C0 24 0 4 18 4 Z', circle: 'M18 4 A10 10 0 1 1 17.9 4', triangle: 'M18 4 L32 24 H4 Z',
  'right-triangle': 'M5 5 V24 H32 Z', diamond: 'M18 3 L32 14 L18 25 L4 14 Z', pentagon: 'M18 3 L32 11 L27 25 H9 L4 11 Z',
  hexagon: 'M10 4 H26 L33 14 L26 24 H10 L3 14 Z', heptagon: 'M18 3 L29 7 L33 18 L25 25 H11 L3 17 L7 7 Z', octagon: 'M10 4 H26 L32 10 V20 L26 26 H10 L4 20 V10 Z',
  star: 'M18 3 L22 11 L31 12 L24 18 L26 26 L18 21 L10 26 L12 18 L5 12 L14 11 Z', heart: 'M18 25 C2 15 4 4 12 5 C16 5 18 9 18 9 C22 3 33 5 32 13 C31 18 24 23 18 25 Z',
  arrow: 'M4 10 H23 V4 L33 14 L23 24 V18 H4 Z', 'double-arrow': 'M3 14 L11 6 V11 H25 V6 L33 14 L25 22 V17 H11 V22 Z',
  'speech-bubble': 'M5 5 H31 V19 H17 L9 25 V19 H5 Z', cloud: 'M8 22 C0 20 3 11 10 11 C11 3 23 3 25 11 C35 9 36 21 28 22 Z',
  leaf: 'M5 23 C6 8 19 3 31 5 C31 17 20 26 5 23 Z M6 23 L27 8', crescent: 'M22 4 A10 10 0 1 0 22 24 A8 8 0 1 1 22 4 Z',
  cross: 'M13 4 H23 V11 H30 V19 H23 V26 H13 V19 H6 V11 H13 Z', parallelogram: 'M11 5 H32 L25 23 H4 Z', trapezoid: 'M10 5 H26 L33 23 H3 Z',
  chevron: 'M4 5 H17 L31 14 L17 23 H4 L18 14 Z', cylinder: 'M5 8 C5 2 31 2 31 8 V21 C31 27 5 27 5 21 Z M5 8 C5 14 31 14 31 8',
  cube: 'M18 3 L31 10 V21 L18 27 L5 21 V10 Z M18 3 V15 M5 10 L18 17 L31 10 M18 17 V27', lightning: 'M21 3 L8 16 H17 L13 26 L30 11 H21 Z',
  bracket: 'M28 4 H10 V24 H28', arc: 'M4 21 A14 14 0 0 1 32 21', spiral: 'M18 14 C18 8 28 8 28 15 C28 25 11 27 8 17 C4 4 27 1 32 12',
};

function ToolPreview({ tool }: { tool: DrawingTool }) {
  const isShape = tool.category === 'shape';
  const stroke = tool.category === 'pencil' ? '#71675d' : tool.category === 'marker' ? '#d49a32' : tool.category === 'watercolor' ? '#568c9b' : '#4f6c8b';
  const width = Math.max(1.1, Math.min(5.5, tool.sizeScale * 2.2));
  const dash = tool.texture > 0.72 ? '1.5 2.4' : tool.spacing > 0.18 ? '3 2' : undefined;
  const path = isShape ? SHAPE_PREVIEW_PATHS[tool.id] ?? 'M4 4 L32 24' : tool.category === 'watercolor' ? 'M3 17 C8 4 13 25 19 13 S29 7 33 17' : tool.category === 'pencil' ? 'M3 21 Q10 4 18 14 T33 7' : 'M3 16 C9 6 25 25 33 9';
  const strands = ['M3 18 L33 12', 'M4 14 L32 8', 'M5 22 L31 16'];
  return <svg className={`drawing-tool-preview-svg preview-${tool.category}`} viewBox="0 0 36 28" aria-hidden="true">
    {tool.algorithm === 'airbrush' || tool.algorithm === 'mist-wash' ? <circle cx="18" cy="14" r="10" fill={stroke} opacity=".28" /> : null}
    {tool.algorithm === 'splatter' || tool.algorithm === 'spray' || tool.algorithm === 'splashed-wash' ? <g fill={stroke} opacity=".72"><circle cx="8" cy="9" r="2"/><circle cx="17" cy="16" r="3"/><circle cx="28" cy="7" r="1.5"/><circle cx="29" cy="21" r="2"/><circle cx="6" cy="22" r="1"/></g> : null}
    {['fan', 'bristle', 'rake', 'twin-tip'].includes(tool.algorithm) ? <g fill="none" stroke={stroke} strokeWidth={width * .45} strokeLinecap="round" opacity={tool.opacityScale}>{strands.map((d) => <path key={d} d={d} />)}</g> : null}
    <path d={path} fill={isShape && tool.id !== 'line' && tool.id !== 'arc' && tool.id !== 'bracket' && tool.id !== 'leaf' && tool.id !== 'cube' ? 'rgba(200,91,61,.10)' : 'none'} stroke={stroke} strokeWidth={isShape ? 1.7 : width} strokeLinecap={tool.category === 'marker' ? 'square' : 'round'} strokeLinejoin="round" strokeDasharray={dash} opacity={tool.opacityScale} />
    {tool.category === 'watercolor' ? <circle cx="18" cy="14" r="2.5" fill={stroke} opacity=".45" /> : null}
  </svg>;
}

function exportBlobFromDataUrl(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(',');
  const mime = header.match(/data:(.*?);base64/)?.[1] ?? 'image/png';
  const binary = atob(base64 ?? '');
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
}

export default function DrawingStudio() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shellRef = useRef<HTMLDivElement>(null);
  const layersRef = useRef<DrawingLayer[]>([]);
  const historyRef = useRef<HistoryFrame[]>([]);
  const historyIndexRef = useRef(-1);
  const pointerRef = useRef<PointerState>({ drawing: false, start: { x: 0, y: 0 }, last: { x: 0, y: 0 }, preview: null, toolId: 'round' });
  const dirtyRef = useRef(false);
  const initializedRef = useRef(false);
  const imagePaletteInputRef = useRef<HTMLInputElement>(null);
  const [layerRevision, setLayerRevision] = useState(0);
  const [activeLayerId, setActiveLayerId] = useState('');
  const activeLayerIdRef = useRef('');
  const setActiveLayer = useCallback((id: string) => { activeLayerIdRef.current = id; setActiveLayerId(id); }, []);
  const [tab, setTab] = useState<ToolTab>('brush');
  const [activeToolId, setActiveToolId] = useState<StudioTool>('round');
  const [color, setColor] = useState('#344d74');
  const [secondary, setSecondary] = useState('#d99b35');
  const [size, setSize] = useState(18);
  const [opacity, setOpacity] = useState(0.9);
  const [stabilizer, setStabilizer] = useState(0.15);
  const [threeD, setThreeD] = useState(false);
  const [threeDColor, setThreeDColor] = useState(false);
  const [eraserMode, setEraserMode] = useState<'soft' | 'hard' | 'pixel'>('soft');
  const [stickerMode, setStickerMode] = useState<'icons' | 'emoji'>('icons');
  const [selectedIcon, setSelectedIcon] = useState('star');
  const [depth, setDepth] = useState(7);
  const [shapeFill, setShapeFill] = useState(false);
  const [gradientType, setGradientType] = useState<(typeof GRADIENT_TYPES)[number]['id']>('linear');
  const [gradientStopColor, setGradientStopColor] = useState('#f6f0e4');
  const [gradientStopPosition, setGradientStopPosition] = useState(0.5);
  const [useGradientStop, setUseGradientStop] = useState(false);
  const [fillTolerance, setFillTolerance] = useState(24);
  const [textValue, setTextValue] = useState('আমার আঁকা');
  const [textFont, setTextFont] = useState('Hind Siliguri');
  const [textWeight, setTextWeight] = useState('600');
  const [textAlign, setTextAlign] = useState<CanvasTextAlign>('left');
  const [sticker, setSticker] = useState('✦');
  const [swatches, setSwatches] = useState<string[]>(SWATCHES);
  const [imagePalette, setImagePalette] = useState<string[]>([]);
  const [showLayers, setShowLayers] = useState(true);
  const [showSettings, setShowSettings] = useState(true);
  const [fullscreen, setFullscreen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [exportMenuOpen, setExportMenuOpen] = useState(false);
  const [transparentExport, setTransparentExport] = useState(false);
  const [status, setStatus] = useState('Studio is ready · Autosave is on');
  const [lastSaved, setLastSaved] = useState('Not saved yet');
  const [saving, setSaving] = useState(false);
  const [restored, setRestored] = useState(false);

  const activeLayer = useMemo(() => layersRef.current.find((layer) => layer.id === activeLayerId) ?? layersRef.current[layersRef.current.length - 1], [activeLayerId, layerRevision]);
  const currentTool = useMemo(() => TOOL_REGISTRY.find((tool) => tool.id === activeToolId), [activeToolId]);
  const selectedCategoryTools = useMemo(() => {
    if (tab === 'pencil') return PENCIL_TOOLS;
    if (tab === 'brush') return BRUSH_TOOLS;
    if (tab === 'marker') return MARKER_TOOLS;
    if (tab === 'watercolor') return WATERCOLOR_TOOLS;
    if (tab === 'shape') return SHAPE_TOOLS;
    return [];
  }, [tab]);
  const activeLayerName = activeLayer?.name ?? 'Layer 1';

  const refreshLayers = useCallback(() => setLayerRevision((revision) => revision + 1), []);

  const render = useCallback((preview?: VectorShape | null) => {
    const canvas = canvasRef.current;
    if (canvas) renderLayers(canvas, layersRef.current, preview ?? null);
  }, []);

  const markDirty = useCallback(() => {
    dirtyRef.current = true;
    setStatus('Unsaved changes · Autosave in a moment');
  }, []);

  const snapshot = useCallback(() => {
    const frames: HistoryLayer[] = [];
    for (const layer of layersRef.current) {
      const ctx = layer.canvas.getContext('2d');
      if (!ctx) continue;
      frames.push({
        id: layer.id, name: layer.name, visible: layer.visible, opacity: layer.opacity,
        image: cloneImageData(ctx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT)),
        shapes: layer.shapes.map((shape) => ({ ...shape })),
      });
    }
    const frame: HistoryFrame = { layers: frames, activeLayerId: activeLayerIdRef.current };
    const history = historyRef.current.slice(0, historyIndexRef.current + 1);
    history.push(frame);
    if (history.length > 18) history.shift();
    historyRef.current = history;
    historyIndexRef.current = history.length - 1;
  }, []);

  const restoreFrame = useCallback((frame: HistoryFrame) => {
    const nextLayers: DrawingLayer[] = frame.layers.map((entry) => {
      const layer = createLayer(entry.id, entry.name);
      layer.visible = entry.visible;
      layer.opacity = entry.opacity;
      layer.shapes = entry.shapes.map((shape) => ({ ...shape }));
      layer.canvas.getContext('2d')?.putImageData(cloneImageData(entry.image), 0, 0);
      return layer;
    });
    layersRef.current = nextLayers;
    const nextActive = nextLayers.some((layer) => layer.id === frame.activeLayerId) ? frame.activeLayerId : nextLayers[nextLayers.length - 1]?.id ?? '';
    setActiveLayer(nextActive);
    refreshLayers();
    render();
    markDirty();
  }, [markDirty, refreshLayers, render, setActiveLayer]);

  const undo = useCallback(() => {
    if (historyIndexRef.current <= 0) return;
    historyIndexRef.current -= 1;
    const frame = historyRef.current[historyIndexRef.current];
    if (frame) { restoreFrame(frame); setStatus('Undo · One step back'); }
  }, [restoreFrame]);

  const redo = useCallback(() => {
    if (historyIndexRef.current >= historyRef.current.length - 1) return;
    historyIndexRef.current += 1;
    const frame = historyRef.current[historyIndexRef.current];
    if (frame) { restoreFrame(frame); setStatus('Redo · Forward again'); }
  }, [restoreFrame]);

  const saveToBrowser = useCallback(async (manual = false) => {
    if (!layersRef.current.length || saving) return;
    setSaving(true);
    try {
      const documentData: StoredDocument = {
        version: 2, savedAt: Date.now(), activeLayerId,
        color, secondary, size, opacity, threeD, threeDColor,
        layers: layersRef.current.map((layer) => ({
          id: layer.id, name: layer.name, visible: layer.visible, opacity: layer.opacity,
          image: layer.canvas.toDataURL('image/png'), shapes: layer.shapes.map((shape) => ({ ...shape })),
        })),
      };
      await writeAutosave(documentData);
      dirtyRef.current = false;
      const time = new Date(documentData.savedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
      setLastSaved(`Saved at ${time}`);
      setStatus(manual ? 'Saved in this browser · Ready to keep creating' : 'Autosaved safely in this browser');
    } catch {
      setStatus('Autosave could not run · Check browser storage permissions');
    } finally {
      setSaving(false);
    }
  }, [activeLayerId, color, opacity, saving, secondary, size, threeD, threeDColor]);

  useEffect(() => {
    let cancelled = false;
    const boot = async () => {
      const paper = createLayer(makeId(), 'Paper', true);
      const first = createLayer(makeId(), 'Sketch layer');
      layersRef.current = [paper, first];
      setActiveLayer(first.id);
      refreshLayers();
      render();
      snapshot();
      try {
        const saved = await readAutosave();
        if (cancelled) return;
        if (!saved || !saved.layers?.length) { initializedRef.current = true; return; }
        const restoredLayers: DrawingLayer[] = [];
        for (const stored of saved.layers) {
          const layer = createLayer(stored.id, stored.name);
          layer.visible = stored.visible;
          layer.opacity = stored.opacity;
          layer.shapes = (stored.shapes ?? []).map((shape) => ({ ...shape }));
          const image = await imageFromDataUrl(stored.image);
          layer.canvas.getContext('2d')?.drawImage(image, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
          restoredLayers.push(layer);
        }
        if (cancelled) return;
        layersRef.current = restoredLayers;
        setActiveLayer(saved.activeLayerId || restoredLayers[restoredLayers.length - 1].id);
        setColor(saved.color || '#344d74');
        setSecondary(saved.secondary || '#d99b35');
        setSize(saved.size || 18);
        setOpacity(saved.opacity ?? 0.9);
        setThreeD(Boolean(saved.threeD));
        setThreeDColor(Boolean(saved.threeDColor));
        refreshLayers();
        render();
        historyRef.current = [];
        historyIndexRef.current = -1;
        snapshot();
        dirtyRef.current = false;
        setRestored(true);
        setLastSaved(`Recovered ${new Date(saved.savedAt).toLocaleString()}`);
        setStatus('Your last session has been restored');
      } catch {
        setStatus('A previous autosave could not be restored · A fresh canvas is ready');
        initializedRef.current = true;
      }
      initializedRef.current = true;
    };
    void boot();
    return () => { cancelled = true; };
  }, [refreshLayers, render, setActiveLayer, snapshot]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      if (dirtyRef.current && initializedRef.current) void saveToBrowser(false);
    }, 3500);
    return () => window.clearInterval(interval);
  }, [saveToBrowser]);

  useEffect(() => {
    const onFullscreen = () => setFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFullscreen);
    return () => document.removeEventListener('fullscreenchange', onFullscreen);
  }, []);

  const toPoint = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(CANVAS_WIDTH, ((event.clientX - rect.left) / rect.width) * CANVAS_WIDTH)),
      y: Math.max(0, Math.min(CANVAS_HEIGHT, ((event.clientY - rect.top) / rect.height) * CANVAS_HEIGHT)),
    };
  };

  const strokeSettings = (pressure: number): StrokeSettings => ({ color, size, opacity, pressure, threeD, threeDColor, depth });

  const addTextAt = useCallback((point: { x: number; y: number }) => {
    const layer = layersRef.current.find((entry) => entry.id === activeLayerId);
    const ctx = layer?.canvas.getContext('2d');
    if (!layer || !ctx || !textValue.trim()) return;
    ctx.save();
    ctx.fillStyle = color;
    ctx.textAlign = textAlign;
    ctx.textBaseline = 'alphabetic';
    ctx.font = `${textWeight} ${Math.max(12, size * 2)}px "${textFont}", sans-serif`;
    const lines = textValue.split('\n');
    lines.forEach((line, index) => ctx.fillText(line, point.x, point.y + index * size * 2.35));
    ctx.restore();
    render(); snapshot(); markDirty();
    setStatus('Text placed on the active layer');
  }, [activeLayerId, color, markDirty, render, size, snapshot, textAlign, textFont, textValue, textWeight]);

  const addStickerAt = useCallback(async (point: { x: number; y: number }) => {
    const layer = layersRef.current.find((entry) => entry.id === activeLayerId);
    const ctx = layer?.canvas.getContext('2d');
    if (!layer || !ctx) return;
    if (stickerMode === 'icons') {
      const icon = SVG_ICONS.find((entry) => entry.id === selectedIcon) ?? SVG_ICONS[0];
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path d="${icon.path}" fill="none" stroke="${color}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
      const image = await imageFromDataUrl(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`);
      ctx.drawImage(image, point.x - size, point.y - size, size * 2, size * 2);
      setStatus(`${icon.label} icon stamped on the active layer`);
    } else {
      ctx.save();
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = `${Math.max(22, size * 2.2)}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
      ctx.fillStyle = color;
      ctx.fillText(sticker, point.x, point.y);
      ctx.restore();
      setStatus(`${sticker} added to the artwork`);
    }
    render(); snapshot(); markDirty();
  }, [activeLayerId, color, markDirty, render, size, snapshot, sticker, stickerMode, selectedIcon]);

  const eraseSegment = (ctx: CanvasRenderingContext2D, from: { x: number; y: number }, to: { x: number; y: number }) => {
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    ctx.globalAlpha = eraserMode === 'hard' || eraserMode === 'pixel' ? 1 : opacity;
    ctx.lineWidth = size;
    ctx.lineCap = eraserMode === 'pixel' ? 'butt' : 'round';
    ctx.lineJoin = 'round';
    ctx.shadowBlur = eraserMode === 'soft' ? size * 0.22 : 0;
    ctx.shadowColor = 'rgba(0,0,0,.65)';
    ctx.strokeStyle = '#000000';
    ctx.beginPath(); ctx.moveTo(from.x, from.y); ctx.lineTo(to.x, to.y); ctx.stroke();
    if (from.x === to.x && from.y === to.y) {
      ctx.beginPath();
      if (eraserMode === 'pixel') ctx.fillRect(from.x - size / 2, from.y - size / 2, size, size);
      else { ctx.arc(from.x, from.y, size / 2, 0, Math.PI * 2); ctx.fill(); }
    }
    ctx.restore();
  };

  const onPointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const layer = layersRef.current.find((entry) => entry.id === activeLayerId);
    const canvas = canvasRef.current;
    if (!layer || !canvas || event.button !== 0) return;
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    const point = toPoint(event);
    const toolId = activeToolId;
    if (toolId === 'eyedropper') {
      const pixel = canvas.getContext('2d')?.getImageData(Math.floor(point.x), Math.floor(point.y), 1, 1).data;
      if (pixel) setColor(`#${[pixel[0], pixel[1], pixel[2]].map((value) => value.toString(16).padStart(2, '0')).join('')}`);
      setStatus('Color sampled from the artwork');
      return;
    }
    if (toolId === 'text') { addTextAt(point); return; }
    if (toolId === 'sticker') { void addStickerAt(point); return; }
    if (toolId === 'fill') {
      const filled = floodFill(layer.canvas, point.x, point.y, color, fillTolerance);
      if (filled) { render(); snapshot(); markDirty(); setStatus('Color filled · Tolerance applied'); }
      else setStatus('That area already has the selected color');
      return;
    }
    if (toolId === 'gradient') {
      pointerRef.current = { drawing: true, start: point, last: point, preview: null, toolId };
      setStatus(`Drag to apply a ${gradientType} gradient`);
      return;
    }
    if (tab === 'shape') {
      const shapeToolId = SHAPE_TOOLS.some((entry) => entry.id === toolId) ? toolId : SHAPE_TOOLS[0].id;
      setActiveToolId(shapeToolId);
      pointerRef.current = { drawing: true, start: point, last: point, preview: {
        id: makeId(), toolId: shapeToolId, x: point.x, y: point.y, width: 1, height: 1,
        color, strokeWidth: size, opacity, fill: shapeFill,
      }, toolId };
      render(pointerRef.current.preview);
      return;
    }
    const ctx = layer.canvas.getContext('2d');
    if (!ctx) return;
    pointerRef.current = { drawing: true, start: point, last: point, preview: null, toolId };
    ctx.globalCompositeOperation = 'source-over';
    const tool = TOOL_REGISTRY.find((entry) => entry.id === toolId);
    if (tool) paintSegment(ctx, tool, point, point, strokeSettings(event.pressure || 0.5));
    else if (toolId === 'eraser') eraseSegment(ctx, point, point);
    render();
  };

  const onPointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => {
    const state = pointerRef.current;
    if (!state.drawing) return;
    const layer = layersRef.current.find((entry) => entry.id === activeLayerId);
    if (!layer) return;
    const native = event.nativeEvent as PointerEvent;
    const events = native.getCoalescedEvents?.() ?? [native];
    for (const nativeEvent of events) {
      const canvas = canvasRef.current;
      if (!canvas) continue;
      const rect = canvas.getBoundingClientRect();
      const rawPoint = {
        x: Math.max(0, Math.min(CANVAS_WIDTH, ((nativeEvent.clientX - rect.left) / rect.width) * CANVAS_WIDTH)),
        y: Math.max(0, Math.min(CANVAS_HEIGHT, ((nativeEvent.clientY - rect.top) / rect.height) * CANVAS_HEIGHT)),
      };
      const point = {
        x: state.last.x + (rawPoint.x - state.last.x) * (1 - stabilizer * 0.82),
        y: state.last.y + (rawPoint.y - state.last.y) * (1 - stabilizer * 0.82),
      };
      if (state.toolId === 'gradient') {
        state.last = point;
        setStatus(`Gradient distance · ${Math.round(Math.hypot(point.x - state.start.x, point.y - state.start.y))} px`);
        continue;
      }
      if (tab === 'shape' && state.preview) {
        state.preview = { ...state.preview, width: point.x - state.start.x, height: point.y - state.start.y };
        render(state.preview);
        state.last = point;
        continue;
      }
      const ctx = layer.canvas.getContext('2d');
      if (!ctx) continue;
      if (state.toolId === 'eraser') {
        eraseSegment(ctx, state.last, point);
      } else {
        const tool = TOOL_REGISTRY.find((entry) => entry.id === state.toolId);
        if (tool) paintSegment(ctx, tool, state.last, point, strokeSettings(nativeEvent.pressure || 0.5));
      }
      state.last = point;
    }
    if (tab !== 'shape' && state.toolId !== 'gradient') render();
  };

  const onPointerUp = () => {
    const state = pointerRef.current;
    if (!state.drawing) return;
    const layer = layersRef.current.find((entry) => entry.id === activeLayerId);
    if (state.toolId === 'gradient' && layer) {
      const ctx = layer.canvas.getContext('2d');
      if (ctx) applyGradient(ctx, gradientType, state.start, state.last, color, secondary, opacity, useGradientStop ? { color: gradientStopColor, position: gradientStopPosition } : undefined);
      render(); snapshot(); markDirty(); setStatus(`${gradientType} gradient applied`);
    } else if (tab === 'shape' && state.preview && layer) {
      if (Math.abs(state.preview.width) > 2 || Math.abs(state.preview.height) > 2) {
        layer.shapes.push({ ...state.preview });
        render(); snapshot(); markDirty(); setStatus(`${state.preview.toolId.replaceAll('-', ' ')} added as an editable vector shape`);
      } else render();
    } else {
      const ctx = layer?.canvas.getContext('2d');
      if (ctx) { ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; ctx.shadowBlur = 0; }
      snapshot(); markDirty();
    }
    pointerRef.current = { ...state, drawing: false, preview: null };
  };

  const addLayer = () => {
    const layer = createLayer(makeId(), `Layer ${layersRef.current.length}`);
    layersRef.current = [...layersRef.current, layer];
    setActiveLayer(layer.id); refreshLayers(); render(); snapshot(); markDirty();
    setStatus(`${layer.name} created`);
  };

  const removeLayer = (id: string) => {
    if (layersRef.current.length <= 1) { setStatus('Keep at least one drawing layer'); return; }
    const index = layersRef.current.findIndex((layer) => layer.id === id);
    if (index < 0) return;
    layersRef.current = layersRef.current.filter((layer) => layer.id !== id);
    const next = layersRef.current[Math.max(0, index - 1)];
    setActiveLayer(next.id); refreshLayers(); render(); snapshot(); markDirty();
    setStatus('Layer removed');
  };

  const toggleLayer = (id: string) => {
    const layer = layersRef.current.find((entry) => entry.id === id);
    if (!layer) return;
    layer.visible = !layer.visible; refreshLayers(); render(); snapshot(); markDirty();
  };

  const renameLayer = (id: string) => {
    const layer = layersRef.current.find((entry) => entry.id === id);
    if (!layer) return;
    const nextName = window.prompt('Name this layer', layer.name);
    if (nextName?.trim()) { layer.name = nextName.trim().slice(0, 32); refreshLayers(); snapshot(); markDirty(); }
  };

  const clearActiveLayer = () => {
    const layer = layersRef.current.find((entry) => entry.id === activeLayerId);
    if (!layer) return;
    layer.canvas.getContext('2d')?.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    layer.shapes = [];
    render(); snapshot(); markDirty(); setStatus(`${layer.name} cleared`);
  };

  const exportArtwork = (format: 'png' | 'jpg' | 'webp' | 'svg' | 'pdf') => {
    const display = canvasRef.current;
    if (!display) return;
    const exportCanvas = document.createElement('canvas');
    exportCanvas.width = CANVAS_WIDTH; exportCanvas.height = CANVAS_HEIGHT;
    const exportContext = exportCanvas.getContext('2d');
    if (!exportContext) return;
    if ((!transparentExport || format === 'jpg' || format === 'pdf') && format !== 'svg') {
      exportContext.fillStyle = '#ffffff'; exportContext.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
    }
    const exportLayers = transparentExport ? layersRef.current.filter((layer) => layer.name !== 'Paper') : layersRef.current;
    renderLayers(exportCanvas, exportLayers);
    if ((!transparentExport || format === 'jpg' || format === 'pdf') && format !== 'svg') {
      exportContext.save(); exportContext.globalCompositeOperation = 'destination-over'; exportContext.fillStyle = '#ffffff';
      exportContext.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); exportContext.restore();
    }
    const baseName = `am-artacademia-${new Date().toISOString().slice(0, 10)}`;
    if (format === 'svg') {
      const rasterCanvas = document.createElement('canvas');
      rasterCanvas.width = CANVAS_WIDTH; rasterCanvas.height = CANVAS_HEIGHT;
      renderRasterLayers(rasterCanvas, exportLayers);
      if (!transparentExport) {
        const rasterContext = rasterCanvas.getContext('2d');
        if (rasterContext) { rasterContext.save(); rasterContext.globalCompositeOperation = 'destination-over'; rasterContext.fillStyle = '#ffffff'; rasterContext.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); rasterContext.restore(); }
      }
      const svg = buildSvgExport(rasterCanvas.toDataURL('image/png'), exportLayers);
      downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${baseName}.svg`);
    } else if (format === 'pdf') {
      const jpeg = exportCanvas.toDataURL('image/jpeg', 0.94);
      downloadBlob(createPdfFromJpeg(jpeg, CANVAS_WIDTH, CANVAS_HEIGHT), `${baseName}.pdf`);
    } else {
      const mime = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
      const quality = format === 'png' ? undefined : 0.94;
      exportCanvas.toBlob((blob) => { if (blob) downloadBlob(blob, `${baseName}.${format}`); }, mime, quality);
    }
    setExportMenuOpen(false);
    setStatus(`Artwork exported as ${format.toUpperCase()}`);
  };

  const saveToAccount = async () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    setStatus('Saving artwork to your account…');
    try {
      const response = await fetch('/api/projects', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: 'My AM ArtAcademia artwork', imageUrl: '', data: { canvas: canvas.toDataURL('image/png') } }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || 'Account save failed');
      setStatus('Artwork saved to your account');
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Sign in and connect the database to save to your account');
    }
  };

  const fullscreenToggle = async () => {
    if (!shellRef.current) return;
    if (!document.fullscreenElement) await shellRef.current.requestFullscreen?.();
    else await document.exitFullscreen();
  };

  const chooseTool = (id: StudioTool, category?: ToolTab) => {
    setActiveToolId(id);
    if (category) setTab(category);
    setStatus(`${TOOL_REGISTRY.find((tool) => tool.id === id)?.label ?? UTILITY_TOOLS.find((tool) => tool.id === id)?.label ?? id} selected`);
  };

  const sampleImagePalette = async (file?: File) => {
    if (!file) return;
    const imageUrl = URL.createObjectURL(file);
    try {
      const image = await imageFromDataUrl(imageUrl);
      const sample = document.createElement('canvas'); sample.width = 80; sample.height = 80;
      const ctx = sample.getContext('2d'); if (!ctx) return;
      ctx.drawImage(image, 0, 0, 80, 80);
      const pixels = ctx.getImageData(0, 0, 80, 80).data;
      const picked: string[] = [];
      for (let i = 0; i < 5; i += 1) {
        const index = Math.floor(((i + 0.5) / 5) * 80 * 80) * 4;
        picked.push(`#${[pixels[index], pixels[index + 1], pixels[index + 2]].map((value) => value.toString(16).padStart(2, '0')).join('')}`);
      }
      setImagePalette(picked); setStatus('Five sample colors picked from your image');
    } catch { setStatus('Could not read that image'); }
    finally { URL.revokeObjectURL(imageUrl); }
  };

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isTyping = target && ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'z') { event.preventDefault(); event.shiftKey ? redo() : undo(); return; }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'y') { event.preventDefault(); redo(); return; }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 's') { event.preventDefault(); void saveToBrowser(true); return; }
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') { event.preventDefault(); setCommandOpen((open) => !open); return; }
      if (event.key === 'Escape') { setCommandOpen(false); setExportMenuOpen(false); return; }
      if (isTyping) return;
      if (event.key.toLowerCase() === 'b') chooseTool('round', 'brush');
      if (event.key.toLowerCase() === 'p') chooseTool('hb', 'pencil');
      if (event.key.toLowerCase() === 'e') chooseTool('eraser', 'utility');
      if (event.key.toLowerCase() === 'g') chooseTool('fill', 'utility');
      if (event.key.toLowerCase() === 't') chooseTool('text', 'utility');
      if (event.key === '[') setSize((value) => Math.max(1, value - 2));
      if (event.key === ']') setSize((value) => Math.min(180, value + 2));
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [redo, saveToBrowser, undo]);

  const commands = [
    { label: 'Undo last action', shortcut: 'Ctrl Z', action: undo },
    { label: 'Redo action', shortcut: 'Ctrl Shift Z', action: redo },
    { label: 'Add new layer', shortcut: '', action: addLayer },
    { label: 'Save in this browser', shortcut: 'Ctrl S', action: () => void saveToBrowser(true) },
    { label: 'Export PNG', shortcut: '', action: () => exportArtwork('png') },
    { label: 'Export PDF', shortcut: '', action: () => exportArtwork('pdf') },
    { label: 'Select round brush', shortcut: 'B', action: () => chooseTool('round', 'brush') },
    { label: 'Select pencil', shortcut: 'P', action: () => chooseTool('hb', 'pencil') },
    { label: 'Select eraser', shortcut: 'E', action: () => chooseTool('eraser', 'utility') },
    { label: 'Toggle fullscreen', shortcut: '', action: () => void fullscreenToggle() },
  ];
  const filteredCommands = commands.filter((command) => command.label.toLowerCase().includes(commandQuery.toLowerCase()));

  return (
    <section className="drawing-studio-page">
      <header className="drawing-studio-heading">
        <div>
          <div className="eyebrow">THE CREATIVE WORKSPACE · PHASE 02</div>
          <h1>Drawing studio</h1>
          <p>A proper desk for ideas, sketches and happy accidents.</p>
        </div>
        <div className="drawing-heading-meta"><span className="drawing-ready-dot" /> {lastSaved}</div>
      </header>

      {restored && <div className="drawing-recovery-note"><Check size={15} /> Your last session was recovered from this browser.</div>}

      <section className={`drawing-studio-shell ${fullscreen ? 'is-fullscreen' : ''}`} ref={shellRef}>
        <div className="drawing-topbar">
          <div className="drawing-brand-mini"><span className="drawing-brand-mark">AM</span><span>Studio desk</span></div>
          <div className="drawing-topbar-status"><span className="drawing-live-dot" />{status}</div>
          <div className="drawing-top-actions">
            <button className="drawing-icon-action" title="Undo · Ctrl+Z" onClick={undo}><Undo2 size={17} /></button>
            <button className="drawing-icon-action" title="Redo · Ctrl+Y" onClick={redo}><Redo2 size={17} /></button>
            <button className="drawing-icon-action" title="Command palette · Ctrl+K" onClick={() => setCommandOpen(true)}><Command size={17} /></button>
            <button className="drawing-icon-action" title="Save in browser · Ctrl+S" onClick={() => void saveToBrowser(true)}><Save size={17} /></button>
            <div className="drawing-export-wrap">
              <button className="drawing-export-button" onClick={() => setExportMenuOpen((open) => !open)}><Download size={16} /> Export <ChevronDown size={14} /></button>
              {exportMenuOpen && <div className="drawing-export-menu">
                <strong>Export artwork</strong>
                <span>Choose a format for your finished canvas.</span>
                {(['png', 'jpg', 'webp', 'svg', 'pdf'] as const).map((format) => <button key={format} onClick={() => exportArtwork(format)}><FileImage size={15} /><span>{format.toUpperCase()}</span><small>{format === 'svg' ? 'Raster layers + vector shapes' : format === 'pdf' ? 'A4 print-ready page' : 'Image file'}</small></button>)}
              </div>}
            </div>
            <button className="drawing-icon-action" title="Fullscreen" onClick={() => void fullscreenToggle()}>{fullscreen ? <Minimize2 size={17} /> : <Maximize2 size={17} />}</button>
          </div>
        </div>

        <div className="drawing-tool-tabs" role="tablist" aria-label="Drawing tool categories">
          {CATEGORY_TABS.map((category) => <button key={category.id} role="tab" aria-selected={tab === category.id} className={tab === category.id ? 'active' : ''} onClick={() => { setTab(category.id); if (category.id === 'shape') setActiveToolId(SHAPE_TOOLS[0].id); if (category.id === 'gradient') setActiveToolId('gradient'); if (category.id === 'pencil') setActiveToolId(PENCIL_TOOLS[0].id); if (category.id === 'brush') setActiveToolId(BRUSH_TOOLS[0].id); if (category.id === 'marker') setActiveToolId(MARKER_TOOLS[0].id); if (category.id === 'watercolor') setActiveToolId(WATERCOLOR_TOOLS[0].id); }}>
            <span>{category.label}</span>{category.count !== undefined && <small>{category.count}</small>}
          </button>)}
          <div className="drawing-tabs-spacer" />
          <button className={`drawing-panel-toggle ${showLayers ? 'active' : ''}`} onClick={() => setShowLayers((visible) => !visible)} title="Toggle layers"><Layers3 size={16} /> Layers</button>
          <button className={`drawing-panel-toggle ${showSettings ? 'active' : ''}`} onClick={() => setShowSettings((visible) => !visible)} title="Toggle settings"><Palette size={16} /> Settings</button>
        </div>

        <div className={`drawing-workbench ${showSettings ? '' : 'settings-hidden'} ${showLayers ? '' : 'layers-hidden'}`}>
          <aside className="drawing-tool-tray">
            {tab === 'utility' ? <>
              <div className="drawing-tray-title">Studio tools <span>6</span></div>
              {UTILITY_TOOLS.map((tool) => <button key={tool.id} className={`drawing-tool-tile ${activeToolId === tool.id ? 'selected' : ''}`} onClick={() => chooseTool(tool.id, 'utility')} title={tool.description}>
                <span className="drawing-tool-glyph">{tool.id === 'eraser' ? '⌫' : tool.id === 'fill' ? '◒' : tool.id === 'eyedropper' ? '⌁' : tool.id === 'text' ? 'T' : tool.id === 'sticker' ? '✦' : '◉'}</span><span>{tool.label}</span>
              </button>)}
              <div className="drawing-tray-note">Utilities work on the selected layer or at the point you tap.</div>
            </> : tab === 'gradient' ? <>
              <div className="drawing-tray-title">Gradient types <span>5</span></div>
              {GRADIENT_TYPES.map((gradient) => <button key={gradient.id} className={`drawing-tool-tile ${gradientType === gradient.id ? 'selected' : ''}`} onClick={() => { setGradientType(gradient.id); chooseTool('gradient', 'gradient'); }}>
                <span className="drawing-gradient-swatch" style={{ background: gradient.id === 'radial' ? `radial-gradient(circle, ${color}, ${secondary})` : gradient.id === 'conic' || gradient.id === 'angular' ? `conic-gradient(${color}, ${secondary}, ${color})` : `linear-gradient(90deg, ${color}, ${secondary})` }} /><span>{gradient.label}</span>
              </button>)}
              <div className="drawing-tray-note">Select a gradient, then drag across the canvas to set its direction.</div>
            </> : <>
              <div className="drawing-tray-title">{CATEGORY_TABS.find((category) => category.id === tab)?.label} tools <span>{selectedCategoryTools.length}</span></div>
              <div className="drawing-tool-grid">
                {selectedCategoryTools.map((tool) => <button key={tool.id} className={`drawing-tool-tile ${activeToolId === tool.id ? 'selected' : ''}`} onClick={() => chooseTool(tool.id, tab)} title={tool.hint}>
                  <ToolPreview tool={tool} />
                  <span>{tool.label}</span>
                </button>)}
              </div>
            </>}
          </aside>

          <section className="drawing-canvas-column">
            <div className="drawing-canvas-toolbar">
              <div className="drawing-canvas-title"><span className="drawing-canvas-status-dot" /> <strong>{activeLayerName}</strong><span>1200 × 760 px</span></div>
              <div className="drawing-canvas-tools">
                <label className="drawing-transparent-toggle"><input type="checkbox" checked={transparentExport} onChange={(event) => setTransparentExport(event.target.checked)} /> Transparent export</label>
                <button onClick={clearActiveLayer} title="Clear active layer"><Trash2 size={15} /> Clear layer</button>
              </div>
            </div>
            <div className="drawing-canvas-stage">
              <div className="drawing-canvas-paper">
                <canvas ref={canvasRef} width={CANVAS_WIDTH} height={CANVAS_HEIGHT} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} aria-label="Drawing canvas" />
              </div>
            </div>
            <div className="drawing-canvas-footer"><span>{status}</span><span>Tool: <b>{currentTool?.label ?? UTILITY_TOOLS.find((tool) => tool.id === activeToolId)?.label ?? 'Gradient'}</b> · {activeLayerName}</span></div>
          </section>

          {showSettings && <aside className="drawing-settings-panel">
            <div className="drawing-panel-heading"><div><span className="eyebrow">LIVE CONTROLS</span><h3>Tool settings</h3></div><Sparkles size={17} /></div>
            <div className="drawing-settings-section">
              <div className="drawing-setting-label"><label>Primary pigment</label><code>{color.toUpperCase()}</code></div>
              <div className="drawing-color-row"><input type="color" value={color} onChange={(event) => { setColor(event.target.value); setSwatches((current) => [event.target.value, ...current.filter((entry) => entry !== event.target.value)].slice(0, 12)); }} /><div><strong>{getRgbHex(color)}</strong><small>{hexToHsl(color)}</small></div></div>
              <div className="drawing-swatches">{swatches.map((swatch) => <button key={swatch} title={swatch} style={{ background: swatch }} onClick={() => setColor(swatch)} />)}</div>
            </div>
            <div className="drawing-settings-section">
              <div className="drawing-setting-label"><label>Secondary pigment</label><code>{secondary.toUpperCase()}</code></div>
              <div className="drawing-color-row"><input type="color" value={secondary} onChange={(event) => setSecondary(event.target.value)} /><div><strong>Gradient / blend color</strong><small>Used by gradients and layered effects</small></div></div>
            </div>
            <div className="drawing-settings-section">
              <div className="drawing-setting-label"><label>Size</label><b>{size}px</b></div>
              <input className="drawing-range" type="range" min="1" max="180" value={size} onChange={(event) => setSize(Number(event.target.value))} />
              <div className="drawing-range-ends"><span>Fine detail</span><span>Broad mark</span></div>
            </div>
            <div className="drawing-settings-section">
              <div className="drawing-setting-label"><label>Opacity</label><b>{Math.round(opacity * 100)}%</b></div>
              <input className="drawing-range" type="range" min="0.05" max="1" step="0.05" value={opacity} onChange={(event) => setOpacity(Number(event.target.value))} />
            </div>
            <div className="drawing-settings-section">
              <div className="drawing-setting-label"><label>Line stabilizer</label><b>{Math.round(stabilizer * 100)}%</b></div>
              <input className="drawing-range" type="range" min="0" max="0.9" step="0.05" value={stabilizer} onChange={(event) => setStabilizer(Number(event.target.value))} />
            </div>
            {tab === 'shape' && <div className="drawing-settings-section drawing-check-row"><label><input type="checkbox" checked={shapeFill} onChange={(event) => setShapeFill(event.target.checked)} /> Filled shape</label></div>}
            {activeToolId === 'fill' && <div className="drawing-settings-section"><div className="drawing-setting-label"><label>Fill tolerance</label><b>{fillTolerance}</b></div><input className="drawing-range" type="range" min="0" max="100" value={fillTolerance} onChange={(event) => setFillTolerance(Number(event.target.value))} /></div>}
            {activeToolId === 'eraser' && <div className="drawing-settings-section"><label className="drawing-field-label">Eraser mode</label><select value={eraserMode} onChange={(event) => setEraserMode(event.target.value as typeof eraserMode)}><option value="soft">Soft edge</option><option value="hard">Hard edge</option><option value="pixel">Pixel edge</option></select></div>}
            {(tab === 'gradient' || activeToolId === 'gradient') && <div className="drawing-settings-section"><label className="drawing-field-label">Gradient type</label><select value={gradientType} onChange={(event) => setGradientType(event.target.value as typeof gradientType)}>{GRADIENT_TYPES.map((gradient) => <option key={gradient.id} value={gradient.id}>{gradient.label}</option>)}</select><div className="drawing-gradient-preview" style={{ background: `${gradientType === 'radial' ? 'radial' : gradientType === 'conic' || gradientType === 'angular' ? 'conic' : 'linear'}-gradient(${gradientType === 'radial' ? 'circle,' : ''}${color}, ${useGradientStop ? gradientStopColor + ', ' : ''}${secondary})` }} /><label className="drawing-check-row drawing-gradient-stop-toggle"><input type="checkbox" checked={useGradientStop} onChange={(event) => setUseGradientStop(event.target.checked)} /> Add middle color stop</label>{useGradientStop && <><div className="drawing-color-row drawing-gradient-mid"><input type="color" value={gradientStopColor} onChange={(event) => setGradientStopColor(event.target.value)} /><div><strong>{gradientStopColor.toUpperCase()}</strong><small>Middle pigment stop</small></div></div><div className="drawing-setting-label"><label>Stop position</label><b>{Math.round(gradientStopPosition * 100)}%</b></div><input className="drawing-range" type="range" min="0.05" max="0.95" step="0.05" value={gradientStopPosition} onChange={(event) => setGradientStopPosition(Number(event.target.value))} /></>}</div>}
            {(tab === 'brush' || tab === 'pencil' || tab === 'marker' || tab === 'watercolor') && <div className="drawing-settings-section drawing-3d-section"><label className="drawing-check-row"><input type="checkbox" checked={threeD} onChange={(event) => setThreeD(event.target.checked)} /> 3D brush emboss</label><label className="drawing-check-row"><input type="checkbox" checked={threeDColor} onChange={(event) => setThreeDColor(event.target.checked)} /> 3D color · lit / shaded</label><div className="drawing-setting-label"><label>Depth / emboss</label><b>{depth}px</b></div><input className="drawing-range" type="range" min="1" max="24" value={depth} onChange={(event) => setDepth(Number(event.target.value))} /><p>Raised edges, soft cast shadow and a specular highlight for a lit pigment finish.</p></div>}
            {activeToolId === 'text' && <div className="drawing-settings-section drawing-text-settings"><label className="drawing-field-label">Text content</label><textarea value={textValue} onChange={(event) => setTextValue(event.target.value)} rows={3} /><label className="drawing-field-label">Font family</label><select value={textFont} onChange={(event) => setTextFont(event.target.value)}><option>Hind Siliguri</option><option>DM Sans</option><option>Fraunces</option><option>serif</option></select><label className="drawing-field-label">Weight</label><select value={textWeight} onChange={(event) => setTextWeight(event.target.value)}><option value="400">Regular</option><option value="500">Medium</option><option value="600">Semi-bold</option><option value="700">Bold</option></select><div className="drawing-align-buttons"><button className={textAlign === 'left' ? 'selected' : ''} onClick={() => setTextAlign('left')}><AlignLeft size={15} /></button><button className={textAlign === 'center' ? 'selected' : ''} onClick={() => setTextAlign('center')}><AlignCenter size={15} /></button><button className={textAlign === 'right' ? 'selected' : ''} onClick={() => setTextAlign('right')}><AlignRight size={15} /></button></div><small>Choose Text, then click the canvas to place it.</small></div>}
            {activeToolId === 'sticker' && <div className="drawing-settings-section">
              <label className="drawing-field-label">Stamp library</label>
              <div className="drawing-align-buttons"><button className={stickerMode === 'icons' ? 'selected' : ''} onClick={() => setStickerMode('icons')}>SVG Icons</button><button className={stickerMode === 'emoji' ? 'selected' : ''} onClick={() => setStickerMode('emoji')}>Emoji</button></div>
              {stickerMode === 'icons' ? <div className="drawing-sticker-grid">{SVG_ICONS.map((item) => <button key={item.id} title={item.label} className={selectedIcon === item.id ? 'selected' : ''} onClick={() => setSelectedIcon(item.id)}><svg viewBox="0 0 100 100" aria-hidden="true"><path d={item.path} fill="none" stroke="currentColor" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" /></svg></button>)}</div> : <div className="drawing-sticker-grid">{STICKERS.map((item, index) => <button key={`${item}-${index}`} className={sticker === item ? 'selected' : ''} onClick={() => setSticker(item)}>{item}</button>)}</div>}
              <small>Choose a stamp, then tap the canvas. Size and color are controlled above.</small>
            </div>}
            <div className="drawing-settings-section drawing-image-palette"><label className="drawing-field-label">Palette from image</label><input ref={imagePaletteInputRef} type="file" accept="image/*" hidden onChange={(event) => void sampleImagePalette(event.target.files?.[0])} /><button className="drawing-secondary-button" onClick={() => imagePaletteInputRef.current?.click()}><ImagePlus size={15} /> Pick colors from an image</button>{imagePalette.length > 0 && <div className="drawing-swatches">{imagePalette.map((swatch, index) => <button key={`${swatch}-${index}`} title={swatch} style={{ background: swatch }} onClick={() => setColor(swatch)} />)}</div>}</div>
          </aside>}

          {showLayers && <aside className="drawing-layers-panel">
            <div className="drawing-panel-heading"><div><span className="eyebrow">YOUR STACK</span><h3>Layers <small>{layersRef.current.length}</small></h3></div><button className="drawing-add-layer" onClick={addLayer} title="Add layer"><Plus size={16} /></button></div>
            <div className="drawing-layer-list">
              {[...layersRef.current].reverse().map((layer) => <div key={layer.id} className={`drawing-layer-row ${activeLayerId === layer.id ? 'active' : ''}`}>
                <button className="drawing-layer-select" onClick={() => { setActiveLayer(layer.id); setStatus(`${layer.name} selected`); }}><span className="drawing-layer-thumb"><span /></span><span className="drawing-layer-name">{layer.name}<small>{layer.shapes.length} vector shapes</small></span></button>
                <button className="drawing-layer-eye" title={layer.visible ? 'Hide layer' : 'Show layer'} onClick={() => toggleLayer(layer.id)}>{layer.visible ? <Eye size={14} /> : <EyeOff size={14} />}</button>
                <button className="drawing-layer-delete" title="Rename layer" onClick={() => renameLayer(layer.id)}><Type size={13} /></button>
                <button className="drawing-layer-delete" title="Delete layer" onClick={() => removeLayer(layer.id)}><Trash2 size={13} /></button>
              </div>)}
            </div>
            <div className="drawing-layer-tip"><Layers3 size={14} /> Draw on separate layers. Hide, rename or remove them as you work.</div>
            <div className="drawing-layer-actions"><button onClick={addLayer}><Plus size={14} /> New layer</button><button onClick={() => void saveToBrowser(true)}><Save size={14} /> Save now</button><button onClick={() => void saveToAccount()}><ArrowDownToLine size={14} /> Account</button></div>
          </aside>}
        </div>

        <footer className="drawing-bottom-bar"><span><span className="drawing-live-dot" /> {saving ? 'Saving…' : 'Autosave enabled'}</span><span>Undo / Redo: Ctrl+Z / Ctrl+Y</span><span>Brush size: [ / ]</span><button onClick={() => setCommandOpen(true)}><Command size={13} /> Command palette</button></footer>
      </section>

      {commandOpen && <div className="drawing-command-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) setCommandOpen(false); }}>
        <div className="drawing-command-dialog" role="dialog" aria-modal="true" aria-label="Command palette">
          <div className="drawing-command-search"><Search size={17} /><input autoFocus value={commandQuery} onChange={(event) => setCommandQuery(event.target.value)} placeholder="Search tools and actions…" /><kbd>ESC</kbd><button onClick={() => setCommandOpen(false)}><X size={16} /></button></div>
          <div className="drawing-command-list">{filteredCommands.map((command) => <button key={command.label} onClick={() => { command.action(); setCommandOpen(false); }}><span>{command.label}</span><kbd>{command.shortcut || '↵'}</kbd></button>)}{filteredCommands.length === 0 && <p>No matching commands. Try “export” or “layer”.</p>}</div>
        </div>
      </div>}
    </section>
  );
}
