'use client';

import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { ThreeEvent } from '@react-three/fiber';
import * as THREE from 'three';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Download, Paintbrush, RotateCcw, Sparkles } from 'lucide-react';

type SculptTool = 'grab' | 'smooth' | 'inflate' | 'pinch' | 'flatten' | 'mask' | 'texture';

function SculptableSphere({ tool, color, radius, strength, textureColor, resetToken, onMessage }: { tool: SculptTool; color: string; radius: number; strength: number; textureColor: string; resetToken: number; onMessage: (message: string) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const baseRef = useRef<Float32Array | null>(null);
  const textureCanvas = useMemo(() => { const canvas = document.createElement('canvas'); canvas.width = 1024; canvas.height = 1024; const ctx = canvas.getContext('2d'); if (ctx) { ctx.fillStyle = '#eee5d6'; ctx.fillRect(0,0,1024,1024); } return canvas; }, []);
  const texture = useMemo(() => { const map = new THREE.CanvasTexture(textureCanvas); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 8; return map; }, [textureCanvas]);

  useEffect(() => {
    const geometry = meshRef.current?.geometry as THREE.SphereGeometry | undefined;
    const position = geometry?.attributes.position as THREE.BufferAttribute | undefined;
    if (!position) return;
    baseRef.current = new Float32Array(position.array as ArrayLike<number>);
    const colors = new Float32Array(position.count * 3); colors.fill(1);
    geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }, []);

  useEffect(() => {
    const geometry = meshRef.current?.geometry as THREE.SphereGeometry | undefined;
    const position = geometry?.attributes.position as THREE.BufferAttribute | undefined;
    if (!geometry || !position || !baseRef.current) return;
    position.array.set(baseRef.current); position.needsUpdate = true; const colors = geometry.attributes.color as THREE.BufferAttribute | undefined; if (colors) { (colors.array as Float32Array).fill(1); colors.needsUpdate = true; } geometry.computeVertexNormals();
    const ctx = textureCanvas.getContext('2d'); if (ctx) { ctx.clearRect(0,0,1024,1024); ctx.fillStyle = '#eee5d6'; ctx.fillRect(0,0,1024,1024); texture.needsUpdate = true; }
    onMessage('Sculpt surface reset to its original form.');
  }, [resetToken, texture, textureCanvas, onMessage]);

  const applyTexture = (event: ThreeEvent<PointerEvent>) => {
    if (!event.uv) return;
    const ctx = textureCanvas.getContext('2d'); if (!ctx) return;
    const x = event.uv.x * textureCanvas.width; const y = (1 - event.uv.y) * textureCanvas.height;
    const brushRadius = Math.max(8, radius * 2.4);
    const gradient = ctx.createRadialGradient(x,y,0,x,y,brushRadius);
    gradient.addColorStop(0, textureColor); gradient.addColorStop(.72, textureColor); gradient.addColorStop(1, `${textureColor}00`);
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(x,y,brushRadius,0,Math.PI*2); ctx.fill(); texture.needsUpdate = true;
  };

  const sculpt = (event: ThreeEvent<PointerEvent>) => {
    if (tool === 'texture') { applyTexture(event); return; }
    const mesh = meshRef.current; if (!mesh) return;
    const geometry = mesh.geometry as THREE.SphereGeometry;
    const position = geometry.attributes.position as THREE.BufferAttribute;
    const colors = geometry.attributes.color as THREE.BufferAttribute;
    const localPoint = mesh.worldToLocal(event.point.clone());
    const normalAtPoint = localPoint.clone().normalize();
    const grabDirection = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < position.count; i += 1) {
      const vertex = new THREE.Vector3().fromBufferAttribute(position, i);
      const distance = vertex.distanceTo(localPoint);
      if (distance > radius) continue;
      const falloff = Math.pow(1 - distance / radius, 2) * strength;
      const normal = vertex.clone().normalize();
      if (tool === 'inflate') vertex.addScaledVector(normal, falloff * .18);
      else if (tool === 'grab') vertex.addScaledVector(grabDirection, falloff * .2);
      else if (tool === 'pinch') vertex.addScaledVector(localPoint.clone().sub(vertex).normalize(), falloff * .12);
      else if (tool === 'flatten') vertex.addScaledVector(normalAtPoint, -vertex.clone().sub(localPoint).dot(normalAtPoint) * falloff);
      else if (tool === 'smooth' && baseRef.current) {
        const base = new THREE.Vector3(baseRef.current[i*3], baseRef.current[i*3+1], baseRef.current[i*3+2]);
        vertex.lerp(base, falloff * .16);
      } else if (tool === 'mask') {
        colors.setXYZ(i, .28, .24, .2); colors.needsUpdate = true;
      }
      position.setXYZ(i, vertex.x, vertex.y, vertex.z);
    }
    position.needsUpdate = true; geometry.computeVertexNormals();
  };
  const pointerDown = (event: ThreeEvent<PointerEvent>) => { event.stopPropagation(); sculpt(event); };
  const pointerMove = (event: ThreeEvent<PointerEvent>) => { if (event.buttons === 1) sculpt(event); };

  return <mesh ref={meshRef} onPointerDown={pointerDown} onPointerMove={pointerMove} castShadow receiveShadow>
    <sphereGeometry args={[1, 96, 72]}/>
    <meshStandardMaterial map={texture} color="#ffffff" roughness={.62} metalness={.04} vertexColors/>
  </mesh>;
}

export default function SculptTextureStudio() {
  const [tool, setTool] = useState<SculptTool>('grab');
  const [color, setColor] = useState('#c85b3d');
  const [radius, setRadius] = useState(.32);
  const [strength, setStrength] = useState(.55);
  const [resetToken, setResetToken] = useState(0);
  const [message, setMessage] = useState('Drag across the model to sculpt. Choose Texture Paint to paint its surface.');
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const tools: Array<{ id: SculptTool; label: string; hint: string }> = [
    { id: 'grab', label: 'Grab', hint: 'Pull the surface' }, { id: 'smooth', label: 'Smooth', hint: 'Relax the mesh' },
    { id: 'inflate', label: 'Inflate', hint: 'Push outward' }, { id: 'pinch', label: 'Pinch', hint: 'Pull inward' },
    { id: 'flatten', label: 'Flatten', hint: 'Flatten to a plane' }, { id: 'mask', label: 'Mask', hint: 'Mark a protected region' },
    { id: 'texture', label: 'Texture paint', hint: 'Paint the UV texture' },
  ];
  const exportPng = () => canvasRef.current?.toBlob((blob) => { if (!blob) return; const url = URL.createObjectURL(blob); const link = document.createElement('a'); link.href = url; link.download = 'am-artacademia-sculpt-study.png'; link.click(); URL.revokeObjectURL(url); });

  return <div className="sculpt-studio page-wrap">
    <header className="sculpt-studio-heading"><div><div className="eyebrow">PHASE 5 · 3D SCULPT & TEXTURE LAB</div><h1>Digital clay studio</h1><p>Shape a high-resolution mesh, then paint directly onto its surface.</p></div><span><Sparkles size={27}/></span></header>
    <div className="sculpt-workspace">
      <aside className="sculpt-inspector"><div className="eyebrow">SCULPT BRUSHES</div><div className="sculpt-tool-list">{tools.map((item) => <button key={item.id} className={tool === item.id ? 'active' : ''} onClick={() => setTool(item.id)}><Paintbrush size={15}/><span><b>{item.label}</b><small>{item.hint}</small></span></button>)}</div><div className="sculpt-control"><label>Brush radius <b>{radius.toFixed(2)}</b></label><input type="range" min=".08" max=".8" step=".02" value={radius} onChange={(event) => setRadius(Number(event.target.value))}/></div><div className="sculpt-control"><label>Strength <b>{Math.round(strength*100)}%</b></label><input type="range" min=".1" max="1" step=".05" value={strength} onChange={(event) => setStrength(Number(event.target.value))}/></div><div className="sculpt-control"><label>Texture pigment</label><input type="color" value={color} onChange={(event) => setColor(event.target.value)}/></div><button className="button-secondary sculpt-reset" onClick={() => setResetToken((value) => value + 1)}><RotateCcw size={15}/> Reset model & texture</button><button className="button-secondary" onClick={exportPng}><Download size={15}/> Export viewport PNG</button></aside>
      <section className="sculpt-viewport"><div className="sculpt-viewport-top"><span><i/> LIVE SCULPT SURFACE</span><span>ORBIT · ZOOM · PAINT</span></div><div className="sculpt-canvas"><Canvas onCreated={({gl}) => { canvasRef.current = gl.domElement; }} shadows camera={{ position: [2.9, 2.2, 3.5], fov: 43 }} dpr={[1,1.5]} gl={{ preserveDrawingBuffer: true }}><color attach="background" args={['#e9dfd0']}/><ambientLight intensity={.7}/><directionalLight position={[3,5,4]} intensity={1.7} castShadow/><pointLight position={[-3,1,-2]} intensity={.6} color="#d5a441"/><SculptableSphere tool={tool} color="#f6f0e4" radius={radius} strength={strength} textureColor={color} resetToken={resetToken} onMessage={setMessage}/><mesh rotation={[-Math.PI/2,0,0]} position={[0,-1.08,0]} receiveShadow><planeGeometry args={[10,10]}/><meshStandardMaterial color="#d9cfbf" roughness={1}/></mesh><OrbitControls makeDefault/></Canvas></div><p className="sculpt-status" role="status">{message}</p></section>
    </div>
  </div>;
}
