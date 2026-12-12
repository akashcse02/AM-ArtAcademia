'use client';

import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, TransformControls } from '@react-three/drei';
import { GLTFExporter } from 'three/examples/jsm/exporters/GLTFExporter.js';
import { OBJExporter } from 'three/examples/jsm/exporters/OBJExporter.js';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { OBJLoader } from 'three/examples/jsm/loaders/OBJLoader.js';
import * as THREE from 'three';
import { useCallback, useMemo, useRef, useState } from 'react';
import { Box, Download, Eye, FileUp, Layers3, Lightbulb, Move3D, Plus, RotateCcw, Rotate3D, Scale3D, Trash2 } from 'lucide-react';
import type { RefObject } from 'react';

type PrimitiveKind = 'box' | 'sphere' | 'cylinder' | 'cone' | 'torus';
type TransformMode = 'translate' | 'rotate' | 'scale';
type StudioObject = { id: string; name: string; kind: PrimitiveKind; position: [number, number, number]; rotation: [number, number, number]; scale: [number, number, number]; color: string; roughness: number; metalness: number };
type ImportedAsset = { id: string; name: string; object: THREE.Object3D };
const initialObjects: StudioObject[] = [
  { id: 'base-cube', name: 'Paper block', kind: 'box', position: [-0.85, 0.45, 0], rotation: [0.12, 0.35, 0], scale: [0.9, 0.9, 0.9], color: '#c85b3d', roughness: 0.5, metalness: 0.05 },
  { id: 'base-sphere', name: 'Pigment sphere', kind: 'sphere', position: [0.75, 0.62, 0.1], rotation: [0, 0, 0], scale: [0.7, 0.7, 0.7], color: '#d5a441', roughness: 0.28, metalness: 0.12 },
  { id: 'base-torus', name: 'Ink ring', kind: 'torus', position: [0, 0.3, -0.85], rotation: [Math.PI / 2, 0.15, 0], scale: [0.65, 0.65, 0.65], color: '#4f6c8b', roughness: 0.35, metalness: 0.25 },
];
const colorSwatches = ['#c85b3d', '#d5a441', '#55725a', '#4f6c8b', '#a66b82', '#292720', '#e7d8c2', '#f6f0e4'];
function downloadBlob(blob: Blob, name: string) { const url = URL.createObjectURL(blob); const anchor = document.createElement('a'); anchor.href = url; anchor.download = name; anchor.click(); URL.revokeObjectURL(url); }
function makeObject(kind: PrimitiveKind, index: number): StudioObject { const colors = colorSwatches; return { id: `object-${Date.now()}-${index}`, name: `${kind[0].toUpperCase()}${kind.slice(1)} ${index + 1}`, kind, position: [(index % 3 - 1) * 0.7, 0.55, Math.floor(index / 3) * 0.65 - 0.3], rotation: [0, 0, 0], scale: [0.65, 0.65, 0.65], color: colors[index % colors.length], roughness: 0.42, metalness: 0.08 }; }

function Geometry({ kind }: { kind: PrimitiveKind }) {
  if (kind === 'box') return <boxGeometry args={[1, 1, 1]} />;
  if (kind === 'sphere') return <sphereGeometry args={[0.62, 40, 28]} />;
  if (kind === 'cylinder') return <cylinderGeometry args={[0.5, 0.5, 1, 32]} />;
  if (kind === 'cone') return <coneGeometry args={[0.62, 1.1, 32]} />;
  return <torusGeometry args={[0.42, 0.18, 20, 48]} />;
}
function SceneObject({ item, selected, onSelect, transformMode, onTransformStart, onTransformEnd }: { item: StudioObject; selected: boolean; onSelect: () => void; transformMode: TransformMode; onTransformStart: () => void; onTransformEnd: (transform: Partial<StudioObject>) => void }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const mesh = <mesh ref={meshRef} position={item.position} rotation={item.rotation} scale={item.scale} castShadow receiveShadow onClick={(event) => { event.stopPropagation(); onSelect(); }}>
    <Geometry kind={item.kind}/><meshStandardMaterial color={item.color} roughness={item.roughness} metalness={item.metalness} emissive={selected ? item.color : '#000000'} emissiveIntensity={selected ? 0.08 : 0}/>
  </mesh>;
  return selected ? <TransformControls mode={transformMode} onMouseDown={onTransformStart} onMouseUp={() => { const object = meshRef.current; if (object) onTransformEnd({ position: object.position.toArray() as [number, number, number], rotation: object.rotation.toArray().slice(0, 3) as [number, number, number], scale: object.scale.toArray() as [number, number, number] }); }}>{mesh}</TransformControls> : mesh;
}
function SceneContents({ objects, selectedId, onSelect, transformMode, onTransformStart, onTransformEnd, importedAssets, lighting, turntable, rootRef, background }: { objects: StudioObject[]; selectedId: string; onSelect: (id: string) => void; transformMode: TransformMode; onTransformStart: () => void; onTransformEnd: (id: string, transform: Partial<StudioObject>) => void; importedAssets: ImportedAsset[]; lighting: number; turntable: boolean; rootRef: RefObject<THREE.Group | null>; background: string }) {
  useFrame((_, delta) => { if (turntable && rootRef.current) rootRef.current.rotation.y += delta * 0.32; });
  return <>
    <ambientLight intensity={0.55 * lighting}/><directionalLight position={[4, 6, 5]} intensity={1.8 * lighting} castShadow color="#fff1d7"/><pointLight position={[-4, 1, -3]} intensity={0.8 * lighting} color="#d5a441"/>
    <group ref={rootRef}>
      {objects.map((item) => <SceneObject key={item.id} item={item} selected={selectedId === item.id} onSelect={() => onSelect(item.id)} transformMode={transformMode} onTransformStart={onTransformStart} onTransformEnd={(transform) => onTransformEnd(item.id, transform)}/>)}
      {importedAssets.map((asset) => <primitive key={asset.id} object={asset.object} onClick={(event: any) => event.stopPropagation()}/>)}
    </group>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -0.08, 0]} receiveShadow><planeGeometry args={[14, 14]}/><meshStandardMaterial color={background} roughness={0.96}/></mesh>
  </>;
}

export default function MiniStudioEditor() {
  const [objects, setObjects] = useState<StudioObject[]>(initialObjects);
  const [selectedId, setSelectedId] = useState(initialObjects[0].id);
  const [mode, setMode] = useState<TransformMode>('translate');
  const [lighting, setLighting] = useState(1);
  const [background, setBackground] = useState('#eee5d6');
  const [turntable, setTurntable] = useState(false);
  const [importedAssets, setImportedAssets] = useState<ImportedAsset[]>([]);
  const [message, setMessage] = useState('');
  const [transforming, setTransforming] = useState(false);
  const sceneRef = useRef<THREE.Scene | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const rootRef = useRef<THREE.Group>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const selected = useMemo(() => objects.find((item) => item.id === selectedId) || null, [objects, selectedId]);
  const updateSelected = useCallback((changes: Partial<StudioObject>) => setObjects((old) => old.map((item) => item.id === selectedId ? { ...item, ...changes } : item)), [selectedId]);
  const updateTransform = useCallback((id: string, changes: Partial<StudioObject>) => setObjects((old) => old.map((item) => item.id === id ? { ...item, ...changes } : item)), []);
  const addObject = (kind: PrimitiveKind) => { const item = makeObject(kind, objects.length); setObjects((old) => [...old, item]); setSelectedId(item.id); setMessage(`${item.name} added to the scene.`); };
  const removeSelected = () => { if (!selected) return; setObjects((old) => old.filter((item) => item.id !== selected.id)); setSelectedId(objects.find((item) => item.id !== selected.id)?.id || ''); setMessage('Object removed.'); };
  const loadPreset = (preset: 'still-life' | 'colour-study' | 'geometry') => {
    const presets: Record<string, StudioObject[]> = {
      'still-life': [makeObject('cylinder', 1), makeObject('sphere', 2), makeObject('cone', 3)].map((item, index) => ({ ...item, id: `still-${index}`, name: ['Vase', 'Fruit', 'Paper cone'][index], position: ([[-0.8, 0.55, 0], [0.55, 0.45, 0.3], [0.9, 0.55, -0.5]][index] as [number, number, number]), color: ['#55725a', '#c85b3d', '#d5a441'][index] })),
      'colour-study': [makeObject('sphere', 1), makeObject('sphere', 2), makeObject('sphere', 3)].map((item, index) => ({ ...item, id: `colour-${index}`, name: `Pigment ${index + 1}`, position: [(index - 1) * 1.25, 0.5, 0], color: ['#c85b3d', '#d5a441', '#4f6c8b'][index] })),
      geometry: initialObjects.map((item) => ({ ...item })),
    };
    const next = presets[preset]; setObjects(next); setSelectedId(next[0]?.id || ''); setImportedAssets([]); setMessage('Studio model loaded.');
  };
  const exportSnapshot = () => {
    const canvas = rendererRef.current?.domElement;
    if (!canvas) { setMessage('The 3D viewport is still preparing.'); return; }
    canvas.toBlob((blob) => { if (blob) { downloadBlob(blob, 'am-artacademia-turntable.png'); setMessage('3D viewport snapshot exported.'); } else setMessage('Snapshot export failed.'); }, 'image/png');
  };
  const exportScene = (format: 'glb' | 'obj') => {
    if (!sceneRef.current) { setMessage('Scene is still preparing.'); return; }
    if (format === 'obj') { const output = new OBJExporter().parse(sceneRef.current); downloadBlob(new Blob([output], { type: 'text/plain' }), 'am-artacademia-scene.obj'); setMessage('OBJ scene exported.'); return; }
    new GLTFExporter().parse(sceneRef.current, (result) => {
      if (result instanceof ArrayBuffer) downloadBlob(new Blob([result], { type: 'model/gltf-binary' }), 'am-artacademia-scene.glb');
      else downloadBlob(new Blob([JSON.stringify(result)], { type: 'model/gltf+json' }), 'am-artacademia-scene.gltf');
      setMessage('GLB scene exported.');
    }, (error) => setMessage(error instanceof Error ? error.message : 'GLB export failed.'), { binary: true, onlyVisible: true });
  };
  const importFile = async (file?: File) => {
    if (!file) return;
    const extension = file.name.split('.').pop()?.toLowerCase();
    try {
      if (extension === 'obj') {
        const text = await file.text(); const object = new OBJLoader().parse(text); object.name = file.name;
        setImportedAssets((old) => [...old, { id: `import-${Date.now()}`, name: file.name, object }]);
      } else if (extension === 'glb') {
        const loader = new GLTFLoader();
        const object = await new Promise<THREE.Object3D>(async (resolve, reject) => {
          try {
            if (extension === 'glb') loader.parse(await file.arrayBuffer(), '', (gltf) => resolve(gltf.scene), reject);
            else reject(new Error('Choose a .glb or .obj file.'));
          } catch (error) { reject(error); }
        });
        object.name = file.name; setImportedAssets((old) => [...old, { id: `import-${Date.now()}`, name: file.name, object }]);
      } else throw new Error('Choose a .glb, .gltf or .obj file.');
      setMessage(`${file.name} imported into the scene.`);
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not import this model.'); }
    finally { if (fileInputRef.current) fileInputRef.current.value = ''; }
  };
  const removeImported = (id: string) => setImportedAssets((old) => old.filter((item) => item.id !== id));

  return <div className="mini-studio-editor-v4">
    <div className="mini-studio-editor-toolbar"><div className="mini-studio-tool-group"><span>ADD PRIMITIVE</span>{(['box', 'sphere', 'cylinder', 'cone', 'torus'] as PrimitiveKind[]).map((kind) => <button key={kind} onClick={() => addObject(kind)} title={`Add ${kind}`}><Plus size={14}/>{kind}</button>)}</div><div className="mini-studio-tool-group"><span>TRANSFORM</span><button className={mode === 'translate' ? 'active' : ''} onClick={() => setMode('translate')} title="Move"><Move3D size={16}/></button><button className={mode === 'rotate' ? 'active' : ''} onClick={() => setMode('rotate')} title="Rotate"><Rotate3D size={16}/></button><button className={mode === 'scale' ? 'active' : ''} onClick={() => setMode('scale')} title="Scale"><Scale3D size={16}/></button></div></div>
    <div className="mini-studio-workspace"><aside className="mini-studio-inspector"><div className="mini-inspector-heading"><Layers3 size={16}/><b>Scene objects</b><small>{objects.length + importedAssets.length}</small></div><div className="mini-object-list">{objects.map((item) => <button key={item.id} className={selectedId === item.id ? 'active' : ''} onClick={() => setSelectedId(item.id)}><span style={{ background: item.color }}/>{item.name}<Eye size={13}/></button>)}{importedAssets.map((item) => <div className="mini-imported-row" key={item.id}><span><Box size={14}/>{item.name}</span><button onClick={() => removeImported(item.id)} aria-label={`Remove ${item.name}`}><Trash2 size={13}/></button></div>)}</div><div className="mini-inspector-actions"><button onClick={removeSelected} disabled={!selected}><Trash2 size={14}/> Delete selected</button><button onClick={() => { setObjects(initialObjects.map((item) => ({ ...item }))); setSelectedId(initialObjects[0].id); setImportedAssets([]); setMessage('Scene reset to the starter composition.'); }}><RotateCcw size={14}/> Reset scene</button></div>
      <div className="mini-inspector-section"><h3>MODEL LIBRARY</h3><button onClick={() => loadPreset('still-life')}>Still-life study</button><button onClick={() => loadPreset('colour-study')}>Pigment spheres</button><button onClick={() => loadPreset('geometry')}>Geometry study</button></div>
      {selected && <div className="mini-inspector-section"><h3>MATERIAL EDITOR</h3><label>Colour<input type="color" value={selected.color} onChange={(event) => updateSelected({ color: event.target.value })}/></label><div className="mini-colour-swatches">{colorSwatches.map((color) => <button key={color} style={{ background: color }} onClick={() => updateSelected({ color })} aria-label={`Set colour ${color}`}/>)}</div><label>Roughness <b>{selected.roughness.toFixed(2)}</b><input type="range" min="0" max="1" step="0.01" value={selected.roughness} onChange={(event) => updateSelected({ roughness: Number(event.target.value) })}/></label><label>Metalness <b>{selected.metalness.toFixed(2)}</b><input type="range" min="0" max="1" step="0.01" value={selected.metalness} onChange={(event) => updateSelected({ metalness: Number(event.target.value) })}/></label></div>}</aside>
      <section className="mini-studio-viewport"><div className="mini-viewport-topline"><span><span className="mini-live-dot"/> LIVE 3D SCENE</span><span>ORBIT · PAN · ZOOM</span></div><div className="mini-canvas-wrap" style={{ background }}><Canvas shadows gl={{ preserveDrawingBuffer: true }} camera={{ position: [4, 3.1, 5.5], fov: 46 }} dpr={[1, 1.5]} onCreated={({ scene, gl }) => { scene.background = new THREE.Color(background); sceneRef.current = scene; rendererRef.current = gl; }} onPointerMissed={() => setSelectedId('')}><color attach="background" args={[background]}/><OrbitControls makeDefault enabled={!transforming}/><SceneContents objects={objects} selectedId={selectedId} onSelect={setSelectedId} transformMode={mode} onTransformStart={() => setTransforming(true)} onTransformEnd={(id, transform) => { setTransforming(false); updateTransform(id, transform); }} importedAssets={importedAssets} lighting={lighting} turntable={turntable} rootRef={rootRef} background={background}/></Canvas><div className="mini-canvas-controls"><label><Lightbulb size={14}/> Light <input type="range" min="0.3" max="2" step="0.05" value={lighting} onChange={(event) => setLighting(Number(event.target.value))}/></label><label>Backdrop <input type="color" value={background} onChange={(event) => setBackground(event.target.value)}/></label><button className={turntable ? 'active' : ''} onClick={() => setTurntable((value) => !value)}><Rotate3D size={14}/> Turntable</button></div></div><div className="mini-export-row"><div><button onClick={exportSnapshot}><Download size={14}/> Snapshot PNG</button><button onClick={() => fileInputRef.current?.click()}><FileUp size={15}/> Import GLB / OBJ</button><input ref={fileInputRef} type="file" accept=".glb,.obj,model/gltf-binary,text/plain" hidden onChange={(event) => void importFile(event.target.files?.[0])}/></div><div><button onClick={() => exportScene('obj')}><Download size={14}/> Export OBJ</button><button className="button-primary" onClick={() => exportScene('glb')}><Download size={14}/> Export GLB</button></div></div><p className="mini-studio-status" role="status">{message || 'Changes are held in this browser session. Export your scene to keep a copy.'}</p></section></div>
  </div>;
}
