'use client';

import { useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Circle, Download, Pause, RotateCcw, Orbit, Video } from 'lucide-react';

 type SymmetryMode = 'off' | '2' | '4' | '8' | 'radial';
 type Point = { x: number; y: number };
 const WIDTH = 1000;
 const HEIGHT = 620;

 function makeCopies(point: Point, mode: SymmetryMode): Point[] {
   if (mode === 'off') return [point];
   const cx = WIDTH / 2; const cy = HEIGHT / 2;
   const dx = point.x - cx; const dy = point.y - cy;
   if (mode === '2') return [point, { x: cx - dx, y: cy + dy }];
   const count = mode === '4' ? 4 : mode === '8' ? 8 : 12;
   return Array.from({ length: count }, (_, index) => {
     const angle = (Math.PI * 2 * index) / count;
     return { x: cx + dx * Math.cos(angle) - dy * Math.sin(angle), y: cy + dx * Math.sin(angle) + dy * Math.cos(angle) };
   });
 }

 export default function AdvancedDrawingWorkbench() {
   const canvasRef = useRef<HTMLCanvasElement>(null);
   const drawingRef = useRef(false);
   const lastRef = useRef<Point | null>(null);
   const recorderRef = useRef<MediaRecorder | null>(null);
   const chunksRef = useRef<Blob[]>([]);
   const [symmetry, setSymmetry] = useState<SymmetryMode>('off');
   const [color, setColor] = useState('#344d74');
   const [size, setSize] = useState(12);
   const [recording, setRecording] = useState(false);
   const [message, setMessage] = useState('Choose a symmetry mode and start sketching.');

   const pointFrom = (event: ReactPointerEvent<HTMLCanvasElement>): Point => {
     const canvas = canvasRef.current!; const rect = canvas.getBoundingClientRect();
     return { x: (event.clientX - rect.left) / rect.width * WIDTH, y: (event.clientY - rect.top) / rect.height * HEIGHT };
   };
   const stroke = (from: Point, to: Point) => {
     const canvas = canvasRef.current; const ctx = canvas?.getContext('2d'); if (!ctx) return;
     const starts = makeCopies(from, symmetry); const ends = makeCopies(to, symmetry);
     ctx.save(); ctx.strokeStyle = color; ctx.fillStyle = color; ctx.lineWidth = size; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
     for (let i = 0; i < Math.min(starts.length, ends.length); i += 1) {
       ctx.beginPath(); ctx.moveTo(starts[i].x, starts[i].y); ctx.lineTo(ends[i].x, ends[i].y); ctx.stroke();
       if (from.x === to.x && from.y === to.y) { ctx.beginPath(); ctx.arc(starts[i].x, starts[i].y, size / 2, 0, Math.PI * 2); ctx.fill(); }
     }
     ctx.restore();
   };
   const pointerDown = (event: ReactPointerEvent<HTMLCanvasElement>) => { if (event.button !== 0) return; event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); drawingRef.current = true; const point = pointFrom(event); lastRef.current = point; stroke(point, point); };
   const pointerMove = (event: ReactPointerEvent<HTMLCanvasElement>) => { if (!drawingRef.current || !lastRef.current) return; const point = pointFrom(event); stroke(lastRef.current, point); lastRef.current = point; };
   const pointerUp = () => { drawingRef.current = false; lastRef.current = null; };
   const clear = () => { const ctx = canvasRef.current?.getContext('2d'); if (ctx) ctx.clearRect(0, 0, WIDTH, HEIGHT); setMessage('The sketch paper is clear.'); };
   const startRecording = () => {
     const canvas = canvasRef.current;
     if (!canvas || typeof MediaRecorder === 'undefined' || !canvas.captureStream) { setMessage('This browser does not support canvas recording.'); return; }
     const mimeType = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm', 'video/mp4'].find((type) => MediaRecorder.isTypeSupported(type));
     if (!mimeType) { setMessage('No supported recording format was found in this browser.'); return; }
     chunksRef.current = [];
     const stream = canvas.captureStream(15);
     const recorder = new MediaRecorder(stream, { mimeType });
     recorder.ondataavailable = (event) => { if (event.data.size) chunksRef.current.push(event.data); };
     recorder.onstop = () => {
       const blob = new Blob(chunksRef.current, { type: mimeType });
       const url = URL.createObjectURL(blob); const link = document.createElement('a');
       const ext = mimeType.includes('mp4') ? 'mp4' : 'webm';
       link.href = url; link.download = `am-artacademia-session.${ext}`; link.click(); URL.revokeObjectURL(url);
       stream.getTracks().forEach((track) => track.stop()); setMessage(`Session recording exported as ${ext.toUpperCase()}.`);
     };
     recorder.start(1000); recorderRef.current = recorder; setRecording(true); setMessage('Recording your drawing session…');
   };
   const stopRecording = () => { recorderRef.current?.stop(); recorderRef.current = null; setRecording(false); };
   const exportPng = () => { canvasRef.current?.toBlob((blob) => { if (!blob) return; const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'am-artacademia-symmetry-study.png'; link.click(); URL.revokeObjectURL(url); }); };

   return <section className="advanced-drawing-card">
     <header className="advanced-drawing-header"><div><span className="eyebrow">PHASE 5 · MULTILAYER PRO WORKFLOW</span><h2>Symmetry & session capture</h2><p>Practice mirrored marks, radial studies and record a shareable drawing session.</p></div><span className="advanced-drawing-mark"><Orbit size={25}/></span></header>
     <div className="advanced-drawing-controls">
       <label>Symmetry<select value={symmetry} onChange={(event) => setSymmetry(event.target.value as SymmetryMode)}><option value="off">Off</option><option value="2">2-way mirror</option><option value="4">4-fold</option><option value="8">8-fold</option><option value="radial">Radial mandala · 12</option></select></label>
       <label>Ink<input type="color" value={color} onChange={(event) => setColor(event.target.value)}/></label>
       <label>Brush size <b>{size}px</b><input type="range" min="2" max="44" value={size} onChange={(event) => setSize(Number(event.target.value))}/></label>
       <button className={recording ? 'recording' : ''} onClick={recording ? stopRecording : startRecording}>{recording ? <Pause size={15}/> : <Video size={15}/>} {recording ? 'Stop & export' : 'Record session'}</button>
       <button onClick={exportPng}><Download size={15}/> PNG</button><button onClick={clear}><RotateCcw size={15}/> Clear</button>
     </div>
     <div className="advanced-drawing-stage">
       <canvas ref={canvasRef} width={WIDTH} height={HEIGHT} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} aria-label="Symmetry drawing canvas" />
       {symmetry !== 'off' && <svg className="advanced-symmetry-guides" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true"><g>{symmetry === '2' && <path d={`M ${WIDTH/2} 0 V ${HEIGHT}`}/>}{symmetry === '4' && <><path d={`M ${WIDTH/2} 0 V ${HEIGHT}`}/><path d={`M 0 ${HEIGHT/2} H ${WIDTH}`}/></>}{(symmetry === '8' || symmetry === 'radial') && Array.from({length: symmetry === '8' ? 8 : 12}, (_,i) => { const angle = i*Math.PI/(symmetry === '8'?4:6); const dx=Math.cos(angle)*900; const dy=Math.sin(angle)*900; return <path key={i} d={`M ${WIDTH/2-dx} ${HEIGHT/2-dy} L ${WIDTH/2+dx} ${HEIGHT/2+dy}`}/>; })}</g><circle cx={WIDTH/2} cy={HEIGHT/2} r="5"/></svg>}
     </div>
     <div className="advanced-drawing-status"><span><Circle size={9} fill={recording ? '#c85b3d' : 'currentColor'}/>{message}</span><small>Canvas recording uses the browser's supported WebM or MP4 format.</small></div>
   </section>;
 }
