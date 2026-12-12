'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, PointerEvent } from 'react';
import { RotateCcw, Sparkles } from 'lucide-react';

type LessonId = 'shapes' | 'palette' | 'gradients' | 'light' | 'composition';
type ShapeKind = 'circle' | 'square' | 'triangle' | 'line';
type SizeKind = 'small' | 'medium' | 'large';
type Mark = { x: number; y: number; color: string; shape: ShapeKind; size: SizeKind };
const pigments = ['#c85b3d','#d5a441','#55725a','#4c78a8','#a66b82','#4b4140'];
const sizeValue: Record<SizeKind, number> = { small: 22, medium: 36, large: 54 };

export default function LessonPractice({ lessonId, onPracticeComplete, alreadyComplete, isBn }: { lessonId: LessonId; onPracticeComplete: () => void; alreadyComplete: boolean; isBn: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [marks, setMarks] = useState<Mark[]>([]);
  const [shape, setShape] = useState<ShapeKind>('circle');
  const [size, setSize] = useState<SizeKind>('medium');
  const [color, setColor] = useState(pigments[0]);
  const [stopCount, setStopCount] = useState(4);
  const [angle, setAngle] = useState(25);
  const [lightDirection, setLightDirection] = useState('none');
  const [shadowStrength, setShadowStrength] = useState(35);
  const [checked, setChecked] = useState(false);
  const uniqueColors = useMemo(() => new Set(marks.map((mark) => mark.color)).size, [marks]);
  const uniqueShapes = useMemo(() => new Set(marks.map((mark) => mark.shape)).size, [marks]);
  const largeObjects = marks.filter((mark) => mark.size === 'large').length;
  const ready = lessonId === 'shapes' ? marks.length >= 3 && uniqueShapes >= 2
    : lessonId === 'palette' ? marks.length >= 4 && uniqueColors >= 3
    : lessonId === 'gradients' ? stopCount >= 4
    : lessonId === 'light' ? shadowStrength >= 50 && lightDirection !== 'none'
    : marks.length >= 3 && largeObjects === 1;
  const score = lessonId === 'shapes' ? Math.min(100, marks.length * 15 + uniqueShapes * 22)
    : lessonId === 'palette' ? Math.min(100, uniqueColors * 25 + marks.length * 5)
    : lessonId === 'gradients' ? Math.min(100, 35 + stopCount * 16)
    : lessonId === 'light' ? Math.min(100, 45 + shadowStrength * .55)
    : Math.min(100, marks.length * 16 + (largeObjects === 1 ? 38 : 0));

  const draw = useCallback(() => {
    const canvas = canvasRef.current; const context = canvas?.getContext('2d');
    if (!canvas || !context) return;
    const width = canvas.width; const height = canvas.height;
    context.clearRect(0,0,width,height); context.fillStyle = '#fffdf8'; context.fillRect(0,0,width,height);
    context.strokeStyle = 'rgba(90,75,55,.09)'; context.lineWidth = 1;
    for (let x=30;x<width;x+=30) { context.beginPath();context.moveTo(x,0);context.lineTo(x,height);context.stroke(); }
    for (let y=30;y<height;y+=30) { context.beginPath();context.moveTo(0,y);context.lineTo(width,y);context.stroke(); }
    if (lessonId === 'gradients') {
      const radians = angle * Math.PI / 180; const dx = Math.cos(radians) * width * .65; const dy = Math.sin(radians) * height * .65;
      const gradient = context.createLinearGradient(width/2-dx,height/2-dy,width/2+dx,height/2+dy);
      const stops = pigments.slice(0,stopCount); stops.forEach((pigment,index)=>gradient.addColorStop(index/Math.max(1,stops.length-1),pigment));
      context.fillStyle = gradient; context.fillRect(35,35,width-70,height-70);
      context.strokeStyle = '#403a34';context.lineWidth=2;context.strokeRect(35,35,width-70,height-70);
      context.fillStyle = '#fffdf8';context.font='600 16px sans-serif';context.fillText(`${stopCount} pigment stops · ${angle}°`,55,height-55);
    } else if (lessonId === 'light') {
      const lightPoints: Record<string,[number,number]> = {'top-left':[190,105],'top':[360,70],'top-right':[535,105],'left':[95,215],'right':[625,215]};
      const [lx,ly]=lightPoints[lightDirection]??lightPoints['top-left'];
      context.fillStyle=`rgba(52,43,35,${shadowStrength/180})`;context.beginPath();context.ellipse(390,310,150,35,0,0,Math.PI*2);context.fill();
      const gradient=context.createRadialGradient(lx,ly,8,360,220,165);gradient.addColorStop(0,'#fff8d7');gradient.addColorStop(.24,'#e4bd80');gradient.addColorStop(.66,'#9c755d');gradient.addColorStop(1,'#332f38');
      context.fillStyle=gradient;context.beginPath();context.arc(350,205,145,0,Math.PI*2);context.fill();
      context.fillStyle='#c85b3d';context.beginPath();context.arc(lx,ly,9,0,Math.PI*2);context.fill();
      context.fillStyle='#5b5348';context.font='600 15px sans-serif';context.fillText('LIGHT SOURCE',lx+15,ly-12);
    } else if (lessonId === 'composition') {
      context.strokeStyle='rgba(80,100,90,.25)';context.setLineDash([6,6]);context.beginPath();context.moveTo(width/3,20);context.lineTo(width/3,height-20);context.moveTo(width*2/3,20);context.lineTo(width*2/3,height-20);context.moveTo(20,height/3);context.lineTo(width-20,height/3);context.moveTo(20,height*2/3);context.lineTo(width-20,height*2/3);context.stroke();context.setLineDash([]);
    }
    marks.forEach((mark)=>{
      const radius=sizeValue[mark.size];context.fillStyle=mark.color;context.strokeStyle='#302d29';context.lineWidth=3;
      if(mark.shape==='circle'){context.beginPath();context.arc(mark.x,mark.y,radius/2,0,Math.PI*2);context.fill();context.stroke();}
      else if(mark.shape==='square'){context.beginPath();context.roundRect(mark.x-radius/2,mark.y-radius/2,radius,radius,5);context.fill();context.stroke();}
      else if(mark.shape==='triangle'){context.beginPath();context.moveTo(mark.x,mark.y-radius/2);context.lineTo(mark.x+radius/2,mark.y+radius/2);context.lineTo(mark.x-radius/2,mark.y+radius/2);context.closePath();context.fill();context.stroke();}
      else {context.beginPath();context.moveTo(mark.x-radius/2,mark.y);context.lineTo(mark.x+radius/2,mark.y);context.stroke();}
    });
  },[lessonId,marks,stopCount,angle,lightDirection,shadowStrength]);
  useEffect(()=>{draw()},[draw]);

  const placeMark = (event: PointerEvent<HTMLCanvasElement>) => {
    if (lessonId==='gradients'||lessonId==='light') return;
    const canvas=event.currentTarget;const rect=canvas.getBoundingClientRect();
    const x=(event.clientX-rect.left)/rect.width*canvas.width;const y=(event.clientY-rect.top)/rect.height*canvas.height;
    setMarks((old)=>[...old,{x,y,color,shape:lessonId==='palette'?'circle':shape,size}]);setChecked(false);
  };
  const reset=()=>{setMarks([]);setChecked(false);};
  const check=()=>{setChecked(true);if(ready)onPracticeComplete()};
  const guidance=lessonId==='shapes'?`${marks.length}/3 shapes · ${uniqueShapes}/2 shape types`:lessonId==='palette'?`${uniqueColors}/3 different pigments · ${marks.length}/4 swatches`:lessonId==='gradients'?`${stopCount}/4 colour stops`:lessonId==='light'?`${shadowStrength}% shadow strength · ${lightDirection} light`: `${marks.length}/3 objects · ${largeObjects}/1 focal object`;

  return <div className="academy-practice-card">
    <div className="academy-practice-heading"><div><span className="eyebrow">{isBn?'নিজে চেষ্টা করো':'TRY IT YOURSELF'}</span><b>{isBn?'অনুশীলনের ক্যানভাস':'Practice canvas'}</b><small>{isBn?(lessonId==='shapes'?'কাগজে ট্যাপ করে আকৃতি বসাও।':lessonId==='palette'?'কমপক্ষে তিনটি আলাদা রঙ দিয়ে প্যালেট তৈরি করো।':lessonId==='gradients'?'রঙের স্টপ ও দিক বদলে মসৃণ গ্রেডিয়েন্ট তৈরি করো।':lessonId==='light'?'আলোর উৎস ও ছায়ার মাত্রা ঠিক করো।':'একটি মূল আকর্ষণ রেখে তিনটি অবজেক্ট সাজাও।'):(lessonId==='shapes'?'Tap the paper to place shapes.':lessonId==='palette'?'Build a palette with at least three different pigments.':lessonId==='gradients'?'Adjust stops and direction to build a smooth blend.':lessonId==='light'?'Move the light source and tune the cast shadow.':'Arrange three objects with one clear focal point.')}</small></div><button className="button-ghost small-button" onClick={reset}><RotateCcw size={14}/> {isBn?'রিসেট':'Reset'}</button></div>
    {lessonId==='shapes'&&<div className="practice-controls"><span>{isBn?'আকৃতি':'Shape'}</span>{(['circle','square','triangle','line'] as const).map((item)=><button key={item} className={shape===item?'active':''} onClick={()=>setShape(item)}>{item}</button>)}<span>{isBn?'আকার':'Size'}</span>{(['small','medium','large'] as const).map(item=><button key={item} className={size===item?'active':''} onClick={()=>setSize(item)}>{item}</button>)}</div>}
    {lessonId==='palette'&&<div className="practice-controls"><span>{isBn?'রঙ বেছে নাও':'Choose pigment'}</span>{pigments.map((pigment)=><button key={pigment} className={`practice-pigment ${color===pigment?'active':''}`} style={{background:pigment}} onClick={()=>setColor(pigment)} aria-label={`Choose ${pigment}`}/>)}</div>}
    {lessonId==='gradients'&&<div className="practice-controls practice-range-controls"><label>{isBn?'রঙের স্টপ':'Colour stops'} <input type="range" min="2" max="6" value={stopCount} onChange={(event: ChangeEvent<HTMLInputElement>)=>setStopCount(Number(event.target.value))}/><b>{stopCount}</b></label><label>{isBn?'কোণ':'Angle'} <input type="range" min="0" max="360" value={angle} onChange={(event: ChangeEvent<HTMLInputElement>)=>setAngle(Number(event.target.value))}/><b>{angle}°</b></label></div>}
    {lessonId==='light'&&<div className="practice-controls practice-range-controls"><label>{isBn?'আলোর দিক':'Light direction'} <select value={lightDirection} onChange={(event: ChangeEvent<HTMLSelectElement>)=>setLightDirection(event.target.value)}><option value="none">{isBn?'দিক বেছে নাও':'Choose a direction'}</option><option value="top-left">Top left</option><option value="top">Top</option><option value="top-right">Top right</option><option value="left">Left</option><option value="right">Right</option></select></label><label>{isBn?'ছায়া':'Shadow'} <input type="range" min="0" max="100" value={shadowStrength} onChange={(event: ChangeEvent<HTMLInputElement>)=>setShadowStrength(Number(event.target.value))}/><b>{shadowStrength}%</b></label></div>}
    {lessonId==='composition'&&<div className="practice-controls"><span>{isBn?'অবজেক্টের আকার':'Object size'}</span>{(['small','medium','large'] as const).map(item=><button key={item} className={size===item?'active':''} onClick={()=>setSize(item)}>{item}</button>)}<span>{isBn?'আকৃতি':'Shape'}</span>{(['circle','square','triangle'] as const).map(item=><button key={item} className={shape===item?'active':''} onClick={()=>setShape(item)}>{item}</button>)}</div>}
    <div className="academy-practice-canvas-wrap"><canvas ref={canvasRef} width={720} height={420} onPointerDown={placeMark} aria-label="Interactive art practice canvas"/></div>
    <div className="academy-practice-footer"><span className={ready?'practice-ready':'practice-pending'}><Sparkles size={15}/>{ready?(isBn?'অনুশীলনের লক্ষ্য পূরণ হয়েছে':'Practice goal reached'):guidance}</span><button className="button-primary small-button" onClick={check} disabled={alreadyComplete}>{alreadyComplete?(isBn?'অনুশীলন সংরক্ষিত':'Practice saved'):ready?(isBn?'অনুশীলন যাচাই':'Check my practice'):(isBn?'অনুশীলন চালিয়ে যাও':'Keep practising')}</button></div>
    {checked&&<p className={`practice-feedback ${ready?'success':'needs-work'}`}>{ready?(isBn?`চমৎকার! তোমার অনুশীলনের স্কোর ${Math.round(score)}%। এই ধাপ সম্পন্ন হয়েছে।`:`Great work — your practice score is ${Math.round(score)}%. This lesson step is complete.`):(isBn?'এখনো লক্ষ্য পূরণ হয়নি। উপরের নির্দেশনা অনুসরণ করে আবার চেষ্টা করো।':'Not quite there yet. Follow the small goal above and try again.')}</p>}
  </div>;
}
