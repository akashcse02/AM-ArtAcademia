'use client';

import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { io, type Socket } from 'socket.io-client';
import { Brush, Copy, Gamepad2, Link2, Radio, Trash2, Users } from 'lucide-react';

type Point = { x: number; y: number };
type Duel = { id: string; target: string; options: string[] };
const WIDTH=1000, HEIGHT=620;
const SOCKET_URL = process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:4000';
function randomRoom(){return Math.random().toString(36).slice(2,10);}
function draw(ctx:CanvasRenderingContext2D,from:Point,to:Point,color:string,width:number){ctx.save();ctx.strokeStyle=color;ctx.lineWidth=width;ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(from.x,from.y);ctx.lineTo(to.x,to.y);ctx.stroke();ctx.restore();}

export default function CollaborationStudio(){
  const canvasRef=useRef<HTMLCanvasElement>(null);const socketRef=useRef<Socket|null>(null);const drawingRef=useRef(false);const lastRef=useRef<Point|null>(null);
  const [roomId,setRoomId]=useState('');const [roomInput,setRoomInput]=useState('');const [connected,setConnected]=useState(false);const [presence,setPresence]=useState(0);const [color,setColor]=useState('#c85b3d');const [size,setSize]=useState(8);const [message,setMessage]=useState('Create a room or enter a room code to begin.');const [duel,setDuel]=useState<Duel|null>(null);const [duelResult,setDuelResult]=useState('');
  const pointFrom=(event:ReactPointerEvent<HTMLCanvasElement>):Point=>{const rect=event.currentTarget.getBoundingClientRect();return{x:(event.clientX-rect.left)/rect.width*WIDTH,y:(event.clientY-rect.top)/rect.height*HEIGHT};};
  useEffect(()=>{
    if(!roomId)return;
    const socket=io(SOCKET_URL,{withCredentials:true,transports:['websocket','polling']});socketRef.current=socket;
    socket.on('connect',()=>{setConnected(true);setMessage(`Connected to room ${roomId}.`);socket.emit('collab:join',{roomId});socket.emit('game:join',{roomId});});
    socket.on('connect_error',(error)=>{setConnected(false);setMessage(error.message||'Sign in to join a live studio room.');});
    socket.on('disconnect',()=>setConnected(false));
    socket.on('collab:presence',(payload:{count:number})=>setPresence(payload.count));
    socket.on('collab:stroke',(payload:{from:Point;to:Point;color:string;width:number})=>{const ctx=canvasRef.current?.getContext('2d');if(ctx)draw(ctx,payload.from,payload.to,payload.color,payload.width);});
    socket.on('collab:clear',()=>{const ctx=canvasRef.current?.getContext('2d');ctx?.clearRect(0,0,WIDTH,HEIGHT);});
    socket.on('game:action',(payload:any)=>{if(payload.type==='challenge'&&payload.targetColor&&Array.isArray(payload.options)){setDuel({id:payload.challengeId,target:payload.targetColor,options:payload.options});setDuelResult('A friend started a pigment duel. Pick the matching swatch.');}else if(payload.type==='answer'){setDuelResult(`Another artist answered: ${payload.score===100?'correct':'not quite'} · ${payload.score} points.`);}});
    return()=>{socket.disconnect();socketRef.current=null;setConnected(false);setPresence(0);};
  },[roomId]);
  const joinRoom=()=>{const clean=roomInput.trim().toLowerCase();if(!/^[a-z0-9_-]{4,48}$/.test(clean)){setMessage('Room codes must be 4–48 letters, numbers, dashes or underscores.');return;}setRoomId(clean);setDuel(null);setDuelResult('');};
  const createRoom=()=>{const next=randomRoom();setRoomInput(next);setRoomId(next);setDuel(null);setDuelResult('');};
  const pointerDown=(event:ReactPointerEvent<HTMLCanvasElement>)=>{if(!connected||event.button!==0)return;event.preventDefault();event.currentTarget.setPointerCapture(event.pointerId);drawingRef.current=true;const point=pointFrom(event);lastRef.current=point;const ctx=canvasRef.current?.getContext('2d');if(ctx)draw(ctx,point,point,color,size);socketRef.current?.emit('collab:stroke',{roomId,color,width:size,from:point,to:point});};
  const pointerMove=(event:ReactPointerEvent<HTMLCanvasElement>)=>{if(!drawingRef.current||!lastRef.current||!connected)return;const point=pointFrom(event);const from=lastRef.current;const ctx=canvasRef.current?.getContext('2d');if(ctx)draw(ctx,from,point,color,size);socketRef.current?.emit('collab:stroke',{roomId,color,width:size,from,to:point});lastRef.current=point;};
  const pointerUp=()=>{drawingRef.current=false;lastRef.current=null;};
  const clearCanvas=()=>{const ctx=canvasRef.current?.getContext('2d');ctx?.clearRect(0,0,WIDTH,HEIGHT);socketRef.current?.emit('collab:clear',{roomId});};
  const startDuel=()=>{if(!connected)return;const palette=['#c85b3d','#d5a441','#55725a','#4f6c8b','#a66b82','#315e78','#9baf7b','#8f3f46'];const target=palette[Math.floor(Math.random()*palette.length)];const options=[target,...palette.filter((item)=>item!==target).sort(()=>Math.random()-.5).slice(0,3)].sort(()=>Math.random()-.5);const challenge={id:crypto.randomUUID(),target,options};setDuel(challenge);setDuelResult('Pigment duel is live. Choose the swatch matching the target.');socketRef.current?.emit('game:action',{roomId,type:'challenge',challengeId:challenge.id,targetColor:target,options});};
  const answerDuel=(choice:number)=>{if(!duel||!connected)return;const correct=duel.options[choice]===duel.target;const score=correct?100:0;setDuelResult(correct?'Correct! You earned 100 points.':'Not quite — try another round.');socketRef.current?.emit('game:action',{roomId,type:'answer',challengeId:duel.id,choice,score});};
  const copyRoom=()=>{void navigator.clipboard?.writeText(roomId);setMessage('Room code copied. Share it with your collaborator.');};
  return <section className="page-wrap collaboration-page"><header className="collab-heading"><div><div className="eyebrow">PHASE 5 · LIVE COMMUNITY</div><h1>Collaborative studio</h1><p>Draw together in real time and challenge another artist in a quick pigment duel.</p></div><span><Users size={28}/></span></header>
    <section className="collab-room-bar"><div className="collab-room-input"><label>Room code<input value={roomInput} onChange={(event)=>setRoomInput(event.target.value)} placeholder="e.g. paper-ink-24" maxLength={48}/></label><button className="button-secondary" onClick={joinRoom}>Join room <Link2 size={15}/></button><button className="button-primary" onClick={createRoom}>Create room</button></div><div className="collab-room-status"><span className={connected?'connected':''}><Radio size={14}/>{connected?'Live connection':'Not connected'}</span>{roomId&&<button onClick={copyRoom}><Copy size={14}/> {roomId}</button>}<span><Users size={14}/> {presence} in room</span></div></section>
    <div className="collab-layout"><section className="collab-canvas-card"><div className="collab-canvas-toolbar"><span><Brush size={15}/> Shared canvas</span><label>Ink<input type="color" value={color} onChange={(event)=>setColor(event.target.value)}/></label><label>Size<input type="range" min="2" max="36" value={size} onChange={(event)=>setSize(Number(event.target.value))}/></label><button onClick={clearCanvas} disabled={!connected}><Trash2 size={15}/> Clear for everyone</button></div><div className="collab-canvas-stage"><canvas ref={canvasRef} width={WIDTH} height={HEIGHT} onPointerDown={pointerDown} onPointerMove={pointerMove} onPointerUp={pointerUp} onPointerCancel={pointerUp} aria-label="Collaborative drawing canvas"/></div><p className="collab-message" role="status">{message}</p></section>
      <aside className="collab-duel-card"><div className="eyebrow">LIVE MINI-GAME</div><h2><Gamepad2 size={20}/> Pigment duel</h2><p>One artist starts a colour challenge. Everyone in the room can choose the matching pigment.</p><button className="button-primary" onClick={startDuel} disabled={!connected}>Start a pigment duel</button>{duel&&<div className="collab-duel-round"><small>Match the target</small><span className="collab-duel-target" style={{background:duel.target}}/><div className="collab-duel-options">{duel.options.map((item,index)=><button key={`${item}-${index}`} style={{background:item}} onClick={()=>answerDuel(index)} aria-label={`Choose pigment ${index+1}`}/>)}</div></div>}{duelResult&&<p className="collab-duel-result">{duelResult}</p>}<small className="collab-security-note">Live rooms require a signed-in account. Room events are validated by the server.</small></aside></div>
  </section>;
}
