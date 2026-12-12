'use client';

import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Pause, Play, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { playUiTone } from '@/lib/games/sound';
import { useI18n } from '@/components/Providers';
import type { GameResult } from '@/lib/games/progress';

type Difficulty = 'easy' | 'normal' | 'hard';
const roundsByDifficulty: Record<Difficulty, number> = { easy: 4, normal: 6, hard: 8 };
const pigments = ['#d85b48','#3d83b4','#e5aa3f','#57916c','#9871b6','#d47d9d','#293b52','#bd875d','#6c9c9d','#a8a34f','#df7657','#5d6f8e'];
function rgb(hex: string) { return [1,3,5].map((index) => parseInt(hex.slice(index,index+2),16)); }
function similarity(a: string, b: string) { const x=rgb(a),y=rgb(b); const distance=Math.sqrt(x.reduce((sum,value,index)=>sum+(value-y[index])**2,0)); return Math.max(0,Math.round(100-distance/4.42)); }
function formatTime(seconds: number) { return `${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`; }

export default function ColorMatchGame({ onComplete, isDaily = false }: { onComplete: (result: GameResult, isDaily: boolean) => void; isDaily?: boolean }) {
  const { locale } = useI18n();
  const isBn = locale === 'bn';
  const [difficulty,setDifficulty]=useState<Difficulty>('normal');
  const [round,setRound]=useState(0);
  const [target,setTarget]=useState('#d85b48');
  const [choice,setChoice]=useState('#3d83b4');
  const [results,setResults]=useState<number[]>([]);
  const [checked,setChecked]=useState(false);
  const [seconds,setSeconds]=useState(0);
  const [started,setStarted]=useState(false);
  const [paused,setPaused]=useState(false);
  const [sound,setSound]=useState(false);
  const [finished,setFinished]=useState(false);
  const total=roundsByDifficulty[difficulty];
  const lastScore=similarity(target,choice);
  const average=results.length?Math.round(results.reduce((sum,value)=>sum+value,0)/results.length):0;
  const finalScore=Math.round((results.reduce((sum,value)=>sum+value,0)/Math.max(1,results.length))*10);
  useEffect(()=>{if(!started||paused||finished||checked)return;const timer=window.setInterval(()=>setSeconds(value=>value+1),1000);return()=>window.clearInterval(timer)},[started,paused,finished,checked]);
  const nextTarget=()=>{let next=pigments[Math.floor(Math.random()*pigments.length)];while(next===target)next=pigments[Math.floor(Math.random()*pigments.length)];return next};
  const restart=(nextDifficulty=difficulty)=>{setDifficulty(nextDifficulty);setRound(0);setTarget('#d85b48');setChoice('#3d83b4');setResults([]);setChecked(false);setSeconds(0);setStarted(false);setPaused(false);setFinished(false)};
  const check=()=>{if(checked||paused||finished)return;setStarted(true);setChecked(true);setResults(old=>[...old,lastScore]);playUiTone(sound,lastScore>=85?'match':'tap');};
  const advance=()=>{
    if(!checked)return;
    if(round+1>=total){setFinished(true);playUiTone(sound,'win');const finalAverage=Math.round([...results].reduce((sum,value)=>sum+value,0)/Math.max(1,results.length));onComplete({score:finalAverage*10,timeSeconds:seconds,difficulty,perfect:finalAverage>=95},isDaily);return;}
    setRound(value=>value+1);const next=nextTarget();setTarget(next);setChoice(pigments[(round+2)%pigments.length]);setChecked(false);
  };
  const resultLabel=useMemo(()=>isBn?(lastScore>=95?'অসাধারণ মিল!':lastScore>=85?'খুব কাছাকাছি!':lastScore>=65?'ভালো চেষ্টা!':'আরেকটু অনুশীলন করো'):(lastScore>=95?'Perfect match!':lastScore>=85?'Very close!':lastScore>=65?'Good attempt!':'Keep practising'), [lastScore,isBn]);

  return <div className="game-play-panel">
    <div className="game-control-row"><div className="game-difficulty-switch">{(['easy','normal','hard'] as const).map(level=><button key={level} className={difficulty===level?'active':''} onClick={()=>restart(level)}>{isBn?(level==='easy'?'সহজ':level==='normal'?'মাঝারি':'কঠিন'):level[0].toUpperCase()+level.slice(1)}</button>)}</div><div className="game-control-actions"><button onClick={()=>setSound(value=>!value)} title={sound?'Mute sounds':'Enable sounds'}>{sound?<Volume2 size={16}/>:<VolumeX size={16}/>}</button><button onClick={()=>setPaused(value=>!value)} disabled={!started||finished} title={paused?'Resume':'Pause'}>{paused?<Play size={16}/>:<Pause size={16}/>}</button><button onClick={()=>restart()} title="Restart"><RefreshCw size={16}/></button></div></div>
    <div className="game-stat-strip"><div><b>{Math.min(round+1,total)}/{total}</b><small>{isBn?'রাউন্ড':'Round'}</small></div><div><b>{formatTime(seconds)}</b><small>{isBn?'সময়':'Time'}</small></div><div><b>{results.length?average+'%':'—'}</b><small>{isBn?'গড় মিল':'Average match'}</small></div><div><b>{results.length?finalScore:'—'}</b><small>{isBn?'স্কোর':'Score'}</small></div></div>
    <div className="color-match-board"><div className="color-match-target"><small>{isBn?'লক্ষ্য রঙ':'TARGET COLOUR'}</small><div className="color-match-swatch" style={{background:target}}/><b>{target.toUpperCase()}</b></div><div className="color-match-choice"><small>{isBn?'তোমার রঙ':'YOUR COLOUR'}</small><label className="color-picker-large" style={{background:choice}}><input type="color" value={choice} onChange={(event: ChangeEvent<HTMLInputElement>)=>setChoice(event.target.value)} disabled={checked||paused||finished} aria-label="Choose a colour"/></label><b>{choice.toUpperCase()}</b></div></div>
    <div className="color-match-pigments">{pigments.slice(0,8).map(color=><button key={color} className={choice===color?'selected':''} style={{background:color}} onClick={()=>setChoice(color)} disabled={checked||paused||finished} aria-label={`Select ${color}`}/>)}</div>
    {paused&&<div className="game-paused-inline"><span>{isBn?'বিরতি চলছে':'Game paused'}</span><button className="button-primary small-button" onClick={()=>setPaused(false)}>{isBn?'আবার শুরু':'Resume'}</button></div>}
    {checked&&!finished&&<div className="color-match-result"><b>{resultLabel}</b><strong>{lastScore}%</strong><small>{target===choice?(isBn?'একদম সঠিক রঙ!':'Exact colour match!'):(isBn?'লক্ষ্য রঙের সঙ্গে তোমার রঙের দূরত্ব হিসাব করা হয়েছে।':'Your colour has been compared with the target.')}</small></div>}
    {finished?<div className="game-win-banner"><span className="game-win-medal">✦</span><div><b>{isBn?'চ্যালেঞ্জ শেষ!':'Challenge complete!'}</b><small>{average}% গড় মিল · {formatTime(seconds)} · {finalScore} পয়েন্ট</small></div><button className="button-primary small-button" onClick={()=>restart()}>{isBn?'আবার খেলি':'Play again'}</button></div>:<div className="color-match-actions">{!checked?<button className="button-primary" onClick={check} disabled={paused}>{isBn?'রঙ যাচাই করো':'Check colour'}</button>:<button className="button-primary" onClick={advance}>{isBn?'পরের রাউন্ড':'Next round'} <span aria-hidden="true">→</span></button>}</div>}
    {!started&&<p className="game-footnote">{isBn?'লক্ষ্য রঙটি দেখে যতটা সম্ভব কাছাকাছি রঙ বেছে নাও।':'Look at the target and choose the closest pigment you can.'}</p>}
  </div>;
}
