import type { Metadata } from 'next';
import Link from 'next/link';
import { Box, Sparkles, Shapes, Palette, Layers3, Orbit } from 'lucide-react';
import MiniStudioLoader from '@/components/mini-studios/MiniStudioLoader';
export const metadata: Metadata = { title: '3D Mini Studios', description: 'Build, light, edit and export small 3D scenes in AM ArtAcademia.' };
const studios = [
  { icon: Box, title: 'Primitive sculpt desk', desc: 'Start with cubes, spheres, cones and other simple forms.' },
  { icon: Palette, title: 'Material & pigment lab', desc: 'Tune surface colour, roughness and metallic response.' },
  { icon: Orbit, title: 'Orbit & lighting stage', desc: 'Inspect your scene from every angle and adjust the light.' },
  { icon: Layers3, title: 'Model import & export', desc: 'Bring in GLB, GLTF or OBJ assets and export your scene.' },
];
export default function MiniStudiosPage() {
  return <div className="page-wrap mini-studio-page-v4"><header className="mini-studio-hero-v4"><div><div className="eyebrow">MAKE · MOVE · MATERIALISE</div><h1>3D Mini Studios</h1><p>A small, hands-on 3D workbench for turning simple forms into considered compositions.</p></div><span className="mini-studio-hero-mark"><Shapes size={32}/><small>VOLUME<br/>STUDY 01</small></span></header>
    <div className="mini-studio-phase5-link"><div><span className="eyebrow">NEW · PHASE 5</span><h2>Digital clay & texture lab</h2><p>Grab, smooth, inflate, pinch, flatten, mask and paint directly on a high-resolution 3D surface.</p></div><Link href="/mini-studios/sculpt" className="button-primary">Open sculpt studio <Sparkles size={15}/></Link></div><MiniStudioLoader />
    <section className="mini-studio-feature-strip">{studios.map((item, index) => <article key={item.title}><span><item.icon size={19}/></span><small>STUDIO 0{index + 1}</small><h3>{item.title}</h3><p>{item.desc}</p></article>)}</section>
    <div className="mini-studio-phase-note"><Sparkles size={17}/><p>Phase 4 includes primitive scene editing, materials, lighting, model import/export and turntable preview. Advanced sculpting and texture painting are now available in the Digital Clay Studio.</p></div>
  </div>;
}
