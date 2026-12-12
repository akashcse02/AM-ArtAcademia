'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, MouseEvent, PointerEvent } from 'react';
import { Download, Heart, Lightbulb, Plus, Printer, Redo2, RotateCcw, Search, Undo2, ZoomIn, ZoomOut } from 'lucide-react';
import { COLORING_CATEGORIES, DEFAULT_COLORING_TEMPLATE } from '@/lib/coloring/templates';
import type { ColoringFills, ColoringTemplate } from '@/lib/coloring/types';
import { createPdfFromJpeg, downloadBlob } from '@/lib/drawing/engine';
import { useI18n } from '@/components/Providers';

const PALETTE = ['#e45f4f','#f1b84b','#5c9a70','#4e86b5','#a77bb8','#e78da9','#293c52','#8c715b','#f2d9a7','#ffffff'];
type ProgressStore = Record<string, ColoringFills>;
const PROGRESS_KEY = 'am-coloring-progress-v2';
const FAVORITES_KEY = 'am-coloring-favorites-v1';
const CUSTOM_PALETTE_KEY = 'am-coloring-custom-palette-v1';
const templateSvgCache = new Map<string, Promise<string>>();

function loadTemplateSvg(path: string): Promise<string> {
  const cached = templateSvgCache.get(path);
  if (cached) return cached;
  const request = fetch(path, { cache: 'force-cache' }).then((response) => {
    if (!response.ok) throw new Error('Template could not be loaded');
    return response.text();
  }).catch((error) => {
    templateSvgCache.delete(path);
    throw error;
  });
  templateSvgCache.set(path, request);
  return request;
}

function readJson<T>(key: string, fallback: T): T {
  try { const value = window.localStorage.getItem(key); return value ? JSON.parse(value) as T : fallback; }
  catch { return fallback; }
}
function safeColor(value: string): string { return /^#[0-9a-f]{6}$/i.test(value) ? value : '#ffffff'; }
function colorSvg(source: string, fills: ColoringFills, template: ColoringTemplate, paintByNumber: boolean, hintRegion: string | null): string {
  let markup = source.replace(/(<path\b[^>]*data-region="([^"]+)"[^>]*\sfill=")[^"]*(")/g, (match, prefix: string, id: string, suffix: string) => `${prefix}${safeColor(fills[id] ?? '#fffdf8')}${suffix}`);
  if (hintRegion) markup = markup.replace(`data-region="${hintRegion}"`, `data-region="${hintRegion}" style="stroke:#c85b3d;stroke-width:10;filter:drop-shadow(0 0 5px #c85b3d)"`);
  if (paintByNumber) {
    const labels = template.regions.map((region) => `<text x="${region.x}" y="${region.y + 5}" text-anchor="middle" font-family="Arial,sans-serif" font-size="19" font-weight="700" fill="#6d665b" pointer-events="none">${region.number}</text>`).join('');
    markup = markup.replace('</svg>', `<g pointer-events="none" opacity=".9">${labels}</g></svg>`);
  }
  return markup;
}

export default function ColoringBook() {
  const { locale } = useI18n();
  const isBn = locale === 'bn';
  const [category, setCategory] = useState('all');
  const [query, setQuery] = useState('');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [templates, setTemplates] = useState<ColoringTemplate[]>([]);
  const [templatesLoading, setTemplatesLoading] = useState(true);
  const [selectedId, setSelectedId] = useState(DEFAULT_COLORING_TEMPLATE.id);
  const [hiddenTemplates, setHiddenTemplates] = useState<string[]>([]);
  const [svgSource, setSvgSource] = useState('');
  const [fills, setFills] = useState<ColoringFills>({});
  const [history, setHistory] = useState<ColoringFills[]>([{}]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(PALETTE[0]);
  const [customColor, setCustomColor] = useState('#e45f4f');
  const [customPalette, setCustomPalette] = useState<string[]>([]);
  const [visibleCount, setVisibleCount] = useState(24);
  const [paintByNumber, setPaintByNumber] = useState(false);
  const [hintMode, setHintMode] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [panMode, setPanMode] = useState(false);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [message, setMessage] = useState('');
  const savedRef = useRef<ProgressStore>({});
  const [storageReady, setStorageReady] = useState(false);
  const [loadedTemplateId, setLoadedTemplateId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const panStart = useRef<{ x: number; y: number; px: number; py: number } | null>(null);
  const paperRef = useRef<HTMLDivElement>(null);

  const availableTemplates = useMemo(() => (templates.length ? templates : [DEFAULT_COLORING_TEMPLATE]).filter((item) => !hiddenTemplates.includes(item.id)), [templates, hiddenTemplates]);
  const selected = useMemo(() => availableTemplates.find((item) => item.id === selectedId) ?? availableTemplates[0] ?? DEFAULT_COLORING_TEMPLATE, [availableTemplates, selectedId]);
  const filtered = useMemo(() => availableTemplates.filter((item) => {
    const categoryMatch = category === 'all' || item.category === category;
    const queryMatch = `${item.title} ${item.category} ${item.kind}`.toLowerCase().includes(query.toLowerCase().trim());
    const favoriteMatch = !favoritesOnly || favorites.includes(item.id);
    return categoryMatch && queryMatch && favoriteMatch;
  }), [availableTemplates, category, query, favorites, favoritesOnly]);
  const hintRegion = useMemo(() => hintMode ? selected.regions.find((region) => !fills[region.id])?.id ?? null : null, [hintMode, selected, fills]);
  const coloredSvg = useMemo(() => colorSvg(svgSource, fills, selected, paintByNumber, hintRegion), [svgSource, fills, selected, paintByNumber, hintRegion]);
  const completedRegions = Object.keys(fills).length;
  const progressPercent = Math.round(completedRegions / selected.regionCount * 100);
  const dailyIndex = Math.floor(Date.now() / 86_400_000) % Math.max(1, availableTemplates.length);
  const dailyTemplate = availableTemplates[dailyIndex] ?? DEFAULT_COLORING_TEMPLATE;

  useEffect(() => {
    let active = true;
    fetch('/coloring/manifest.json', { cache: 'force-cache' }).then((response) => {
      if (!response.ok) throw new Error('Coloring library could not be loaded');
      return response.json() as Promise<ColoringTemplate[]>;
    }).then((data) => { if (active && Array.isArray(data)) setTemplates(data); }).catch(() => { if (active) setMessage('ছবির সংগ্রহ লোড করা যায়নি। পেজটি আবার রিফ্রেশ করো।'); }).finally(() => { if (active) setTemplatesLoading(false); });
    fetch('/api/content/status', { cache: 'no-store' }).then((response) => response.ok ? response.json() : null).then((data) => { if (data?.hiddenTemplates) setHiddenTemplates(data.hiddenTemplates); }).catch(() => undefined);
    savedRef.current = readJson<ProgressStore>(PROGRESS_KEY, {});
    setFavorites(readJson<string[]>(FAVORITES_KEY, []));
    setCustomPalette(readJson<string[]>(CUSTOM_PALETTE_KEY, []).filter((color) => /^#[0-9a-f]{6}$/i.test(color)).slice(0, 12));
    setStorageReady(true);
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (availableTemplates.length && !availableTemplates.some((item) => item.id === selectedId)) setSelectedId(availableTemplates[0].id);
  }, [availableTemplates, selectedId]);

  useEffect(() => {
    let active = true;
    setSvgSource('');
    setIsLoading(true);
    loadTemplateSvg(selected.path).then((markup) => { if (active) setSvgSource(markup); }).catch(() => { if (active) setMessage('ছবিটি লোড করা যায়নি। আবার চেষ্টা করো।'); }).finally(() => { if (active) setIsLoading(false); });
    const nextFills = savedRef.current[selected.id] ?? {};
    setFills(nextFills);
    setLoadedTemplateId(selected.id);
    setHistory([nextFills]);
    setHistoryIndex(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    return () => { active = false; };
  }, [selected.id, selected.path]);

  useEffect(() => {
    if (!storageReady || loadedTemplateId !== selected.id) return;
    const next = { ...savedRef.current, [selected.id]: fills };
    savedRef.current = next;
    try { window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next)); } catch { setMessage(isBn ? 'ব্রাউজারের স্টোরেজ পূর্ণ।' : 'Browser storage is full.'); }
  }, [fills, selected.id, isBn, storageReady, loadedTemplateId]);

  useEffect(() => { try { window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); } catch { /* keep the current session usable */ } }, [favorites]);
  useEffect(() => { if (!storageReady) return; try { window.localStorage.setItem(CUSTOM_PALETTE_KEY, JSON.stringify(customPalette)); } catch { /* custom pigments remain available for this session */ } }, [customPalette, storageReady]);
  useEffect(() => { if (!message) return; const id = window.setTimeout(() => setMessage(''), 2400); return () => window.clearTimeout(id); }, [message]);
  useEffect(() => { setVisibleCount(24); }, [category, query, favoritesOnly]);

  const applyFill = useCallback((regionId: string) => {
    const region = selected.regions.find((item) => item.id === regionId);
    if (!region) return;
    const nextColor = paintByNumber ? PALETTE[(region.number - 1) % PALETTE.length] : selectedColor;
    const next = { ...fills, [regionId]: nextColor };
    const nextHistory = [...history.slice(0, historyIndex + 1), next];
    setHistory(nextHistory);
    setHistoryIndex(nextHistory.length - 1);
    setFills(next);
    setHintMode(false);
  }, [selected, paintByNumber, selectedColor, fills, history, historyIndex]);

  const handleSvgClick = (event: MouseEvent<HTMLDivElement>) => {
    if (panMode) return;
    const target = event.target as Element;
    const region = target.closest('[data-region]')?.getAttribute('data-region');
    if (region) applyFill(region);
  };
  const undo = () => { if (historyIndex <= 0) return; const nextIndex = historyIndex - 1; setHistoryIndex(nextIndex); setFills(history[nextIndex]); };
  const redo = () => { if (historyIndex >= history.length - 1) return; const nextIndex = historyIndex + 1; setHistoryIndex(nextIndex); setFills(history[nextIndex]); };
  const reset = () => { const empty = {}; setFills(empty); setHistory([empty]); setHistoryIndex(0); setMessage(isBn ? 'নতুন করে রঙ শুরু হলো।' : 'Fresh page — start colouring.'); };
  const toggleFavorite = () => setFavorites((old) => old.includes(selected.id) ? old.filter((id) => id !== selected.id) : [...old, selected.id]);
  const chooseTemplate = (template: ColoringTemplate) => { setSelectedId(template.id); setMessage(''); };
  const addCustomColor = (value: string) => {
    const color = safeColor(value);
    setCustomColor(color);
    setSelectedColor(color);
    setCustomPalette((current) => [color, ...current.filter((item) => item.toLowerCase() !== color.toLowerCase())].slice(0, 12));
    setMessage(isBn ? 'নিজের রঙ প্যালেটে যোগ হয়েছে।' : 'Custom pigment added to your palette.');
  };
  const loadDaily = () => { setCategory('all'); setFavoritesOnly(false); setQuery(''); chooseTemplate(dailyTemplate); };

  const exportImage = async (format: 'png' | 'jpg' | 'webp' | 'pdf' | 'svg') => {
    if (!svgSource) return;
    if (format === 'svg') { downloadBlob(new Blob([coloredSvg], { type: 'image/svg+xml;charset=utf-8' }), `${selected.id}.svg`); return; }
    try {
      const blob = new Blob([coloredSvg], { type: 'image/svg+xml;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const image = new Image();
      image.decoding = 'async';
      image.onload = () => {
        const canvas = document.createElement('canvas'); canvas.width = 1200; canvas.height = 960;
        const context = canvas.getContext('2d');
        if (!context) { URL.revokeObjectURL(url); return; }
        context.fillStyle = '#fffdf8'; context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        URL.revokeObjectURL(url);
        if (format === 'pdf') {
          const jpeg = canvas.toDataURL('image/jpeg', .94);
          downloadBlob(createPdfFromJpeg(jpeg, canvas.width, canvas.height), `${selected.id}.pdf`);
        } else {
          const mime = format === 'jpg' ? 'image/jpeg' : format === 'webp' ? 'image/webp' : 'image/png';
          canvas.toBlob((result) => { if (result) downloadBlob(result, `${selected.id}.${format}`); }, mime, .94);
        }
      };
      image.onerror = () => { URL.revokeObjectURL(url); setMessage(isBn ? 'এক্সপোর্ট করা যায়নি।' : 'Export failed.'); };
      image.src = url;
    } catch { setMessage(isBn ? 'এক্সপোর্ট করা যায়নি।' : 'Export failed.'); }
  };

  const handlePanStart = (event: PointerEvent<HTMLDivElement>) => {
    if (!panMode) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    panStart.current = { x: event.clientX, y: event.clientY, px: pan.x, py: pan.y };
  };
  const handlePanMove = (event: PointerEvent<HTMLDivElement>) => {
    if (!panMode || !panStart.current) return;
    setPan({ x: panStart.current.px + event.clientX - panStart.current.x, y: panStart.current.py + event.clientY - panStart.current.y });
  };
  const handlePanEnd = () => { panStart.current = null; };

  return (
    <div className="page-wrap coloring-page-v3">
      <div className="page-title-row coloring-heading">
        <div><div className="eyebrow">{isBn ? 'রঙ করো · নিজের মতো সাজাও · সংরক্ষণ করো' : 'COLOUR · MAKE IT YOURS · SAVE'}</div><h1>{isBn ? 'রঙের খাতা' : 'Coloring book'}</h1><p>{isBn ? `${availableTemplates.length}টি হাতে আঁকা SVG ছবিতে রঙ করো। প্রতিটি অংশ আলাদা করে রঙ করা যায়।` : `Explore ${availableTemplates.length} original SVG pages. Every outlined region can be coloured independently.`}</p></div>
        <button className="coloring-daily-pick" onClick={loadDaily}><span className="daily-pick-stamp">✦</span><span><small>{isBn ? 'আজকের ছবি' : 'TODAY’S PAGE'}</small><b>{dailyTemplate.title}</b></span></button>
      </div>
      <div className="coloring-library-bar">
        <div className="coloring-search"><Search size={17}/><input value={query} onChange={(event: ChangeEvent<HTMLInputElement>) => setQuery(event.target.value)} placeholder={isBn ? 'ছবির নাম খুঁজুন…' : 'Find an illustration…'} aria-label="Search coloring pages"/></div>
        <button className={`coloring-filter-button ${favoritesOnly ? 'active' : ''}`} onClick={() => setFavoritesOnly((value) => !value)}><Heart size={15} fill={favoritesOnly ? 'currentColor' : 'none'}/>{isBn ? 'পছন্দের ছবি' : 'Favourites'} <span>{favorites.length}</span></button>
        <span className="coloring-template-count">{filtered.length} / {availableTemplates.length} {isBn ? 'টি ছবি' : 'pages'}</span>
      </div>
      <div className="coloring-category-row" aria-label="Coloring categories">
        {COLORING_CATEGORIES.map((item) => <button key={item.id} className={category === item.id ? 'active' : ''} onClick={() => setCategory(item.id)}>{isBn ? item.label : item.en}</button>)}
      </div>
      <div className="coloring-v3-layout">
        <aside className="coloring-gallery-panel">
          <div className="coloring-gallery-heading"><b>{isBn ? 'ছবির সংগ্রহ' : 'The collection'}</b><small>{isBn ? 'বেছে নাও' : 'PICK A PAGE'}</small></div>
          <div className="coloring-template-grid">
            {filtered.slice(0, visibleCount).map((template) => <button key={template.id} className={`coloring-template-card ${template.id === selected.id ? 'selected' : ''}`} onClick={() => chooseTemplate(template)} title={template.title}>
              <span className="coloring-thumb-art"><img src={template.path} alt="" loading="lazy" decoding="async" fetchPriority={template.id === selected.id ? 'high' : 'auto'}/></span>
              <span className="coloring-template-card-title">{template.title}</span>
              <span className="coloring-template-card-meta">{template.regionCount} {isBn ? 'অংশ' : 'regions'} {favorites.includes(template.id) ? '· ♥' : ''}</span>
            </button>)}
            {templatesLoading && <div className="coloring-empty">{isBn ? 'ছবির সংগ্রহ লোড হচ্ছে…' : 'Loading the art library…'}</div>}
            {!templatesLoading && filtered.length === 0 && <div className="coloring-empty">{isBn ? 'এই খোঁজে কোনো ছবি নেই।' : 'No pages found. Try another search.'}</div>}
          </div>
          {filtered.length > visibleCount && <button type="button" className="coloring-load-more" onClick={() => setVisibleCount((count) => Math.min(count + 24, filtered.length))}>{isBn ? `আরও ${Math.min(24, filtered.length - visibleCount)}টি ছবি দেখো` : `Load ${Math.min(24, filtered.length - visibleCount)} more pages`}</button>}
        </aside>
        <section className="coloring-editor-panel">
          <div className="coloring-editor-topbar">
            <div className="coloring-editor-title"><span className="eyebrow">{selected.category.replaceAll('-', ' ')}</span><h2>{selected.title}</h2><small>{completedRegions}/{selected.regionCount} {isBn ? 'অংশে রঙ হয়েছে' : 'regions coloured'} · {progressPercent}%</small></div>
            <div className="coloring-editor-actions">
              <button onClick={undo} disabled={historyIndex <= 0} title="Undo"><Undo2 size={17}/></button>
              <button onClick={redo} disabled={historyIndex >= history.length - 1} title="Redo"><Redo2 size={17}/></button>
              <button onClick={toggleFavorite} className={favorites.includes(selected.id) ? 'favorited' : ''} title="Favourite"><Heart size={17} fill={favorites.includes(selected.id) ? 'currentColor' : 'none'}/></button>
              <button onClick={reset} title="Reset page"><RotateCcw size={17}/></button>
            </div>
          </div>
          <div className="coloring-progress-track"><span style={{ width: `${progressPercent}%` }}/></div>
          <div className="coloring-canvas-toolbar">
            <button className={paintByNumber ? 'active' : ''} onClick={() => setPaintByNumber((value) => !value)}>{isBn ? 'সংখ্যা দেখে রঙ' : 'Paint by number'}</button>
            <button className={hintMode ? 'active' : ''} onClick={() => setHintMode((value) => !value)}><Lightbulb size={14}/>{isBn ? 'ইঙ্গিত' : 'Hint'}</button>
            <button className={panMode ? 'active' : ''} onClick={() => setPanMode((value) => !value)}>{isBn ? 'সরানো' : 'Pan'}</button>
            <div className="coloring-zoom-controls"><button onClick={() => setZoom((value) => Math.max(.7, +(value - .1).toFixed(1)))} aria-label="Zoom out"><ZoomOut size={15}/></button><span>{Math.round(zoom * 100)}%</span><button onClick={() => setZoom((value) => Math.min(1.8, +(value + .1).toFixed(1)))} aria-label="Zoom in"><ZoomIn size={15}/></button><button onClick={() => {setZoom(1);setPan({x:0,y:0})}} aria-label="Reset zoom"><Plus size={14}/></button></div>
          </div>
          <div className={`coloring-artboard ${panMode ? 'pan-active' : ''}`} ref={paperRef} onClick={handleSvgClick} onPointerDown={handlePanStart} onPointerMove={handlePanMove} onPointerUp={handlePanEnd} onPointerCancel={handlePanEnd}>
            {isLoading || !svgSource ? <div className="coloring-loading">{isBn ? 'ছবির কাগজ প্রস্তুত হচ্ছে…' : 'Preparing your paper…'}</div> : <div className="coloring-svg-wrap" style={{ transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})` }} dangerouslySetInnerHTML={{ __html: coloredSvg }} />}
          </div>
          <div className="coloring-palette-panel">
            <div className="coloring-palette-heading"><b>{isBn ? 'রঙের প্যালেট' : 'Pigment palette'}</b><small>{paintByNumber ? (isBn ? 'সংখ্যা অনুযায়ী রঙ ব্যবহার হবে' : 'Tap a numbered region to use its assigned pigment') : (isBn ? 'একটি রঙ বেছে নিয়ে ছবিতে ট্যাপ করো' : 'Choose a pigment, then tap a region')}</small></div>
            <div className="coloring-palette-swatches">
              {PALETTE.slice(0, paintByNumber ? 5 : 10).map((color, index) => <button key={color} type="button" className={`coloring-swatch ${selectedColor === color ? 'selected' : ''}`} style={{ background: color }} onClick={() => setSelectedColor(color)} aria-label={`Pigment ${index + 1} ${color}`} title={color}><span>{paintByNumber ? index + 1 : ''}</span></button>)}
              {!paintByNumber && customPalette.map((color) => <button key={color} type="button" className={`coloring-swatch coloring-custom-pigment ${selectedColor.toLowerCase() === color.toLowerCase() ? 'selected' : ''}`} style={{ background: color }} onClick={() => setSelectedColor(color)} aria-label={`${isBn ? 'নিজের রঙ' : 'Custom pigment'} ${color}`} title={color}><span>✓</span></button>)}
              <label className="coloring-custom-swatch" title={isBn ? 'নিজের রঙ যোগ করো' : 'Add a custom colour'} aria-label={isBn ? 'নিজের রঙ যোগ করো' : 'Add a custom colour'} style={{ background: `color-mix(in srgb, ${customColor} 18%, var(--paper-card))` }}>
                <input type="color" value={customColor} onChange={(event: ChangeEvent<HTMLInputElement>) => addCustomColor(event.target.value)} aria-label={isBn ? 'কাস্টম রঙ বেছে নাও' : 'Choose custom colour'} />
                <Plus size={16}/>
              </label>
            </div>
          </div>
          <div className="coloring-export-row"><span>{message || (isBn ? 'তোমার রঙ করা ছবি এই ব্রাউজারেই অটো-সেভ হয়।' : 'Your colouring progress is saved in this browser automatically.')}</span><div><button onClick={() => exportImage('svg')}><Download size={14}/> SVG</button><button onClick={() => exportImage('png')}>PNG</button><button onClick={() => exportImage('pdf')}>PDF</button><button onClick={() => window.print()}><Printer size={14}/></button></div></div>
        </section>
      </div>
    </div>
  );
}
