'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Award, Flame, Gamepad2, Palette, Sparkles, Star, Trophy, Zap } from 'lucide-react';
import MemoryGame from '@/components/games/MemoryGame';
import ColorMatchGame from '@/components/games/ColorMatchGame';
import { EMPTY_GAME_PROGRESS, GAME_PROGRESS_KEY, localDateKey, recordGameResult } from '@/lib/games/progress';
import type { GameId, GameProgress, GameResult } from '@/lib/games/progress';
import { useI18n } from '@/components/Providers';

const achievementMeta = [
  { id: 'first-steps', title: 'প্রথম পদক্ষেপ', description: 'প্রথম গেম সম্পন্ন', icon: '✦' },
  { id: 'memory-artist', title: 'স্মৃতির শিল্পী', description: 'মেমোরিতে ৮৫০+ স্কোর', icon: '◈' },
  { id: 'colour-eye', title: 'রঙের চোখ', description: 'কালার ম্যাচে ৯০০+ স্কোর', icon: '●' },
  { id: 'daily-maker', title: 'দৈনিক স্রষ্টা', description: 'আজকের চ্যালেঞ্জ সম্পন্ন', icon: '✧' },
  { id: 'three-day-streak', title: 'তিন দিনের ধারা', description: 'টানা ৩ দিন খেলেছো', icon: '♨' },
];

export default function GamesHub() {
  const { locale } = useI18n();
  const isBn = locale === 'bn';
  const [progress, setProgress] = useState<GameProgress>(EMPTY_GAME_PROGRESS);
  const [loaded, setLoaded] = useState(false);
  const [activeGame, setActiveGame] = useState<GameId>('memory');
  const [dailyGame, setDailyGame] = useState<GameId>('memory');
  const [notice, setNotice] = useState('');
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(GAME_PROGRESS_KEY);
      if (stored) {
        const parsed = JSON.parse(stored) as Partial<GameProgress>;
        setProgress({ ...EMPTY_GAME_PROGRESS, ...parsed, games: { ...EMPTY_GAME_PROGRESS.games, ...(parsed.games ?? {}) } });
      }
    } catch { /* reset to a clean local profile if storage is invalid */ }
    const day = new Date().getDate();
    const game: GameId = day % 2 === 0 ? 'colour' : 'memory';
    setDailyGame(game); setActiveGame(game); setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) { try { window.localStorage.setItem(GAME_PROGRESS_KEY, JSON.stringify(progress)); } catch { setNotice('ব্রাউজারের স্টোরেজে জায়গা নেই।'); } } }, [progress, loaded]);
  useEffect(() => { if (!notice) return; const timer = window.setTimeout(() => setNotice(''), 3200); return () => window.clearTimeout(timer); }, [notice]);

  const completeGame = useCallback((game: GameId, result: GameResult, isDaily: boolean) => {
    setProgress((current) => recordGameResult(current, game, result, isDaily));
    setNotice(isBn ? `চমৎকার! ${result.score} পয়েন্ট অর্জন করেছো।` : `Nice work — ${result.score} points earned.`);
  }, [isBn]);
  const xpInLevel = progress.xp % 250;
  const xpPercent = Math.round(xpInLevel / 250 * 100);
  const dailyDone = progress.dailyCompletedOn === localDateKey();

  return <div className="page-wrap games-page games-hub-v3">
    <div className="page-title-row"><div><div className="eyebrow">{isBn ? 'খেলো · শিখো · দক্ষতা বাড়াও' : 'PLAY · LEARN · LEVEL UP'}</div><h1>{isBn ? 'গেমিং জোন' : 'Art game zone'}</h1><p>{isBn ? 'ছোট ছোট চ্যালেঞ্জে স্মৃতি আর রঙ চেনার দক্ষতা ঝালিয়ে নাও।' : 'Small creative challenges for visual memory and colour perception.'}</p></div><span className="pill">AM Creative playground</span></div>
    <section className="game-progress-overview">
      <div className="game-level-seal"><span>LEVEL</span><b>{progress.level}</b><small>ART PLAYER</small></div>
      <div className="game-xp-block"><div className="game-xp-title"><div><small>{isBn ? 'তোমার অগ্রগতি' : 'YOUR PROGRESS'}</small><b>{progress.xp.toLocaleString()} XP</b></div><span>{xpInLevel}/250 XP</span></div><div className="game-xp-track"><span style={{width:`${xpPercent}%`}}/></div><div className="game-xp-foot"><span><Zap size={14}/> {isBn ? 'পরের লেভেলে যেতে XP সংগ্রহ করো' : 'Earn XP to reach the next level'}</span><span><Star size={14}/> {progress.coins} coins</span></div></div>
      <div className="game-streak-card"><Flame size={22}/><b>{progress.streak}</b><small>{isBn ? 'দিনের স্ট্রিক' : 'DAY STREAK'}</small></div>
      <div className="game-wins-card"><Trophy size={22}/><b>{progress.games.memory.wins + progress.games.colour.wins}</b><small>{isBn ? 'জয়' : 'WINS'}</small></div>
    </section>
    <section className="daily-challenge-banner"><div className="daily-challenge-icon"><Sparkles size={23}/></div><div><small>{isBn ? 'আজকের চ্যালেঞ্জ' : 'TODAY’S DAILY CHALLENGE'}</small><b>{dailyGame === 'memory' ? (isBn ? 'মেমোরি কার্ড ম্যাচ' : 'Memory card match') : (isBn ? 'কালার ম্যাচ চ্যালেঞ্জ' : 'Colour match challenge')}</b><span>{dailyDone ? (isBn ? 'আজকের খেলায় অংশ নিয়েছো।' : 'You have played today.') : (isBn ? 'আজকের চ্যালেঞ্জ শেষ করে একটি ব্যাজ অর্জন করো।' : 'Complete today’s challenge to earn a badge.')}</span></div><button className="button-primary small-button" onClick={()=>setActiveGame(dailyGame)}>{isBn ? 'খেলা শুরু' : 'Play today'} <span aria-hidden="true">→</span></button></section>
    <div className="arcade-promo-strip"><div><span className="eyebrow">PHASE 5 · CREATIVE ARCADE</span><h2>Explore 25 creative mini-games</h2><p>Colour theory, visual puzzles, pattern, memory and composition challenges.</p></div><Link href="/games/arcade" className="button-primary">Open the arcade <span aria-hidden="true">→</span></Link></div>
    <div className="games-v3-layout">
      <section className="game-stage-column">
        <div className="game-selector-tabs"><button className={activeGame==='memory'?'active':''} onClick={()=>setActiveGame('memory')}><Gamepad2 size={17}/><span><b>Memory match</b><small>{progress.games.memory.plays} {isBn?'বার খেলা':'plays'}</small></span></button><button className={activeGame==='colour'?'active':''} onClick={()=>setActiveGame('colour')}><Palette size={17}/><span><b>Colour match</b><small>{progress.games.colour.plays} {isBn?'বার খেলা':'plays'}</small></span></button></div>
        <div className="game-stage-heading"><div><span className="eyebrow">{activeGame==='memory'?'GAME 01 · VISUAL MEMORY':'GAME 02 · COLOUR SENSE'}</span><h2>{activeGame==='memory'?(isBn?'মেমোরি কার্ড ম্যাচ':'Memory card match'):(isBn?'কালার ম্যাচ চ্যালেঞ্জ':'Colour match challenge')}</h2><p>{activeGame==='memory'?(isBn?'একই ছবির জোড়া খুঁজে যত কম চালে সম্ভব বোর্ড শেষ করো।':'Find matching art pairs using as few moves as possible.'):(isBn?'লক্ষ্য রঙের সবচেয়ে কাছাকাছি পিগমেন্ট খুঁজে বের করো।':'Find the pigment that comes closest to the target colour.')}</p></div><div className="game-stage-icon">{activeGame==='memory'?<Gamepad2 size={27}/>:<Palette size={27}/>}</div></div>
        {activeGame==='memory'?<MemoryGame onComplete={(result: GameResult,isDaily: boolean)=>completeGame('memory',result,isDaily)} isDaily={dailyGame==='memory'}/>:<ColorMatchGame onComplete={(result: GameResult,isDaily: boolean)=>completeGame('colour',result,isDaily)} isDaily={dailyGame==='colour'}/>}
        {notice&&<div className="game-toast"><Sparkles size={16}/>{notice}</div>}
      </section>
      <aside className="game-side-column">
        <div className="game-record-card"><div className="game-side-heading"><b>{isBn?'তোমার রেকর্ড':'Personal records'}</b><Trophy size={17}/></div><div className="game-record-row"><span><Gamepad2 size={16}/> Memory match</span><b>{progress.games.memory.bestScore || '—'}</b></div><div className="game-record-row"><span><Palette size={16}/> Colour match</span><b>{progress.games.colour.bestScore || '—'}</b></div><div className="game-record-row"><span><Zap size={16}/> {isBn?'মোট XP':'Total XP'}</span><b>{progress.xp}</b></div></div>
        <div className="game-achievement-card"><div className="game-side-heading"><b>{isBn?'অর্জনের ব্যাজ':'Achievement badges'}</b><Award size={17}/></div><div className="achievement-grid">{achievementMeta.map((item)=>{const earned=progress.achievements.includes(item.id);return <div key={item.id} className={`achievement-pin ${earned?'earned':''}`} title={item.description}><span>{item.icon}</span><b>{item.title}</b><small>{earned?(isBn?'অর্জিত':'EARNED'):(isBn?'লক':'LOCKED')}</small></div>})}</div></div>
        <div className="game-tip-card"><span className="eyebrow">A LITTLE STUDIO TIP</span><h3>{activeGame==='memory'?(isBn?'ছবির অবস্থান মনে রাখো':'Remember the positions'):(isBn?'রঙের উষ্ণতা খেয়াল করো':'Notice the undertone')}</h3><p>{activeGame==='memory'?(isBn?'একবারে দুইটি কার্ড উল্টাও। প্রতিটি ছবির অবস্থান মনে রাখলে চাল কমবে।':'Flip two cards at a time. Remembering their positions helps reduce your moves.'):(isBn?'রঙটি লাল, নীল, হলুদ—কোন দিকে বেশি ঝুঁকছে তা দেখে পছন্দ ঠিক করো।':'Notice whether a colour leans warmer, cooler, lighter or deeper before choosing.')}</p></div>
      </aside>
    </div>
  </div>;
}
