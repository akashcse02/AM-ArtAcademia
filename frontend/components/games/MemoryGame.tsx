'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Pause, Play, RefreshCw, Volume2, VolumeX } from 'lucide-react';
import { StudioIcon } from '@/components/StudioIcon';
import { playUiTone } from '@/lib/games/sound';
import { useI18n } from '@/components/Providers';
import type { GameResult } from '@/lib/games/progress';

type Difficulty = 'easy' | 'normal' | 'hard';
type Card = { id: number; value: string };
const symbols = ['flower-2','bird','palette','rainbow','sprout','moon','sun','mountain','shell','butterfly','star','leaf'];
const pairCounts: Record<Difficulty, number> = { easy: 4, normal: 6, hard: 8 };
function shuffledCards(difficulty: Difficulty): Card[] {
  const values = symbols.slice(0, pairCounts[difficulty]);
  const cards = [...values, ...values].map((value, id) => ({ id, value }));
  for (let index = cards.length - 1; index > 0; index -= 1) { const swapIndex = Math.floor(Math.random() * (index + 1)); [cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]]; }
  return cards;
}
function formatTime(seconds: number) { return `${Math.floor(seconds / 60).toString().padStart(2,'0')}:${(seconds % 60).toString().padStart(2,'0')}`; }

export default function MemoryGame({ onComplete, isDaily = false }: { onComplete: (result: GameResult, isDaily: boolean) => void; isDaily?: boolean }) {
  const { locale } = useI18n();
  const isBn = locale === 'bn';
  const [difficulty, setDifficulty] = useState<Difficulty>('normal');
  const [cards, setCards] = useState<Card[]>(() => shuffledCards('normal'));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [started, setStarted] = useState(false);
  const [paused, setPaused] = useState(false);
  const [locked, setLocked] = useState(false);
  const [sound, setSound] = useState(false);
  const completed = useRef(false);
  const mismatchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pairs = pairCounts[difficulty];
  const won = matched.length === cards.length && cards.length > 0;
  const score = useMemo(() => Math.max(100, Math.round(1000 - moves * 24 - seconds * 2)), [moves, seconds]);

  useEffect(() => { if (!started || paused || won) return; const timer = window.setInterval(() => setSeconds((value) => value + 1), 1000); return () => window.clearInterval(timer); }, [started, paused, won]);
  useEffect(() => {
    if (!won || completed.current) return;
    completed.current = true;
    playUiTone(sound, 'win');
    onComplete({ score, timeSeconds: seconds, difficulty, perfect: moves <= pairs + 1 }, isDaily);
  }, [won, onComplete, score, seconds, difficulty, moves, pairs, sound, isDaily]);
  useEffect(() => () => { if (mismatchTimer.current) clearTimeout(mismatchTimer.current); }, []);

  const restart = (nextDifficulty = difficulty) => {
    if (mismatchTimer.current) clearTimeout(mismatchTimer.current);
    setDifficulty(nextDifficulty); setCards(shuffledCards(nextDifficulty)); setOpen([]); setMatched([]); setMoves(0); setSeconds(0); setStarted(false); setPaused(false); setLocked(false); completed.current = false;
  };
  const flip = (id: number) => {
    if (paused || locked || open.includes(id) || matched.includes(id) || won) return;
    setStarted(true); playUiTone(sound);
    const next = [...open, id]; setOpen(next);
    if (next.length !== 2) return;
    setMoves((value) => value + 1);
    const first = cards.find((card) => card.id === next[0]); const second = cards.find((card) => card.id === next[1]);
    if (first?.value === second?.value) { setMatched((value) => [...value, ...next]); setOpen([]); playUiTone(sound, 'match'); }
    else { setLocked(true); playUiTone(sound, 'wrong'); mismatchTimer.current = setTimeout(() => { setOpen([]); setLocked(false); }, 780); }
  };

  return (
    <div className="game-play-panel">
      <div className="game-control-row">
        <div className="game-difficulty-switch" aria-label="Difficulty">
          {(['easy','normal','hard'] as const).map((level) => <button key={level} className={difficulty === level ? 'active' : ''} onClick={() => restart(level)}>{isBn ? (level === 'easy' ? 'সহজ' : level === 'normal' ? 'মাঝারি' : 'কঠিন') : level[0].toUpperCase() + level.slice(1)}</button>)}
        </div>
        <div className="game-control-actions"><button onClick={() => setSound((value) => !value)} title={sound ? 'Mute sounds' : 'Enable sounds'}>{sound ? <Volume2 size={16}/> : <VolumeX size={16}/>}</button><button onClick={() => setPaused((value) => !value)} disabled={!started || won} title={paused ? 'Resume' : 'Pause'}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button><button onClick={() => restart()} title="Restart"><RefreshCw size={16}/></button></div>
      </div>
      <div className="game-stat-strip"><div><b>{matched.length / 2}/{pairs}</b><small>{isBn ? 'জোড়া মিলেছে' : 'Pairs found'}</small></div><div><b>{moves}</b><small>{isBn ? 'চাল' : 'Moves'}</small></div><div><b>{formatTime(seconds)}</b><small>{isBn ? 'সময়' : 'Time'}</small></div><div><b>{score}</b><small>{isBn ? 'সম্ভাব্য স্কোর' : 'Current score'}</small></div></div>
      <div className={`memory-grid memory-grid-${difficulty}`}>
        {cards.map((card) => { const revealed = open.includes(card.id) || matched.includes(card.id); return <button key={card.id} disabled={paused || matched.includes(card.id)} className={`memory-tile ${revealed ? 'revealed' : ''} ${matched.includes(card.id) ? 'matched' : ''}`} onClick={() => flip(card.id)} aria-label={revealed ? `Card ${card.id + 1}: ${card.value}` : `Reveal card ${card.id + 1}`}><span className="memory-card-back">{revealed ? <StudioIcon name={card.value} size={30}/> : <StudioIcon name="sparkles" size={23}/>}</span></button>; })}
      </div>
      {paused && <div className="game-paused-overlay"><span>{isBn ? 'বিরতি চলছে' : 'Game paused'}</span><button className="button-primary" onClick={() => setPaused(false)}>{isBn ? 'আবার শুরু' : 'Resume'}</button></div>}
      {won && <div className="game-win-banner"><span className="game-win-medal">✦</span><div><b>{isBn ? 'দারুণ! সব জোড়া মিলে গেছে।' : 'Beautiful! Every pair is matched.'}</b><small>{formatTime(seconds)} · {moves} চাল · {score} পয়েন্ট</small></div><button className="button-primary small-button" onClick={() => restart()}>{isBn ? 'আবার খেলি' : 'Play again'}</button></div>}
      {!started && <p className="game-footnote">{isBn ? 'কার্ড উল্টে একই ছবির জোড়া খুঁজে বের করো। সহজ, মাঝারি বা কঠিন বেছে নিতে পারো।' : 'Flip cards to find matching art pairs. Choose easy, normal or hard.'}</p>}
    </div>
  );
}
