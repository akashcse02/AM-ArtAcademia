'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, CircleHelp, Gamepad2, Pause, Play, RotateCcw, Sparkles, Trophy, Volume2, VolumeX, X } from 'lucide-react';
import { useI18n, useAuth } from '@/components/Providers';
import { ARCADE_GAMES, createArcadeChallenge, type ArcadeChallenge, type ArcadeGame } from '@/lib/games/arcade-catalog';
import { playUiTone } from '@/lib/games/sound';

type GameStats = { best: number; plays: number };
type ArcadeProfile = { xp: number; coins: number; level: number; streak: number; lastPlayed: string | null; games: Record<string, GameStats> };
type LeaderboardRow = { rank: number; userId: string; name: string; score: number };
const STORAGE_KEY = 'am-art-academia-arcade-profile-v2';
const EMPTY_PROFILE: ArcadeProfile = { xp: 0, coins: 0, level: 1, streak: 0, lastPlayed: null, games: {} };

export default function CreativeArcade() {
  const { locale } = useI18n(); const { user } = useAuth(); const isBn = locale === 'bn';
  const [selected, setSelected] = useState<ArcadeGame | null>(null);
  const [round, setRound] = useState(0);
  const [challenge, setChallenge] = useState<ArcadeChallenge | null>(null);
  const [score, setScore] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [paused, setPaused] = useState(false);
  const [sound, setSound] = useState(false);
  const [profile, setProfile] = useState<ArcadeProfile>(EMPTY_PROFILE);
  const [loaded, setLoaded] = useState(false);
  const [showLeaderboard, setShowLeaderboard] = useState(false);
  const [leaderboardPeriod, setLeaderboardPeriod] = useState<'daily'|'weekly'|'all'>('all');
  const [leaderboard, setLeaderboard] = useState<LeaderboardRow[]>([]);
  const [leaderboardMessage, setLeaderboardMessage] = useState('');
  const [leaderboardBusy, setLeaderboardBusy] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setProfile({ ...EMPTY_PROFILE, ...(JSON.parse(raw) as Partial<ArcadeProfile>) });
      const old = localStorage.getItem('am-art-academia-arcade-v1');
      if (!raw && old) { const legacy = JSON.parse(old) as Record<string, GameStats>; setProfile({ ...EMPTY_PROFILE, games: legacy }); }
      setSound(localStorage.getItem('am-arcade-sound') === 'true');
    } catch { /* start with a clean local score sheet */ }
    setLoaded(true);
  }, []);
  useEffect(() => { if (loaded) { localStorage.setItem(STORAGE_KEY, JSON.stringify(profile)); localStorage.setItem('am-arcade-sound', String(sound)); } }, [profile, sound, loaded]);
  useEffect(() => {
    if (!showLeaderboard) return;
    let active = true; setLeaderboardBusy(true); setLeaderboardMessage('');
    const query = new URLSearchParams({ period: leaderboardPeriod, ...(selected ? { gameId: selected.id } : {}) });
    fetch(`/api/arcade/leaderboard?${query.toString()}`).then(async (response) => { const data = await response.json(); if (!response.ok) throw new Error(data.error || 'Leaderboard unavailable.'); if (active) setLeaderboard(data.leaderboard ?? []); }).catch((error) => { if (active) setLeaderboardMessage(error instanceof Error ? error.message : 'Leaderboard unavailable.'); }).finally(() => { if (active) setLeaderboardBusy(false); });
    return () => { active = false; };
  }, [showLeaderboard, leaderboardPeriod, selected]);

  const title = (game: ArcadeGame) => isBn ? game.bangla : game.title;
  const grouped = useMemo(() => ARCADE_GAMES.reduce<Record<string, ArcadeGame[]>>((acc, game) => { (acc[game.category] ??= []).push(game); return acc; }, {}), []);
  const startGame = (game: ArcadeGame) => {
    setSelected(game); setRound(0); setScore(0); setAnswers([]); setChosen(null); setDone(false); setPaused(false); setShowLeaderboard(false);
    setChallenge(createArcadeChallenge(game.id, 0));
  };
  const answer = (index: number) => {
    if (chosen !== null || !challenge || !selected || paused) return;
    setChosen(index);
    const correct = index === challenge.answer;
    const nextScore = score + (correct ? 100 : 0);
    setScore(nextScore); setAnswers((old) => [...old, correct ? 1 : 0]);
    playUiTone(sound, correct ? 'match' : 'wrong');
  };
  const complete = () => {
    if (!selected) return;
    const today = new Date().toISOString().slice(0,10);
    const yesterdayDate = new Date(); yesterdayDate.setDate(yesterdayDate.getDate()-1); const yesterday = yesterdayDate.toISOString().slice(0,10);
    const correct = answers.filter(Boolean).length;
    const xpEarned = 35 + correct * 7;
    const coinsEarned = 5 + correct * 2;
    setProfile((old) => {
      const previous = old.games[selected.id] ?? { best: 0, plays: 0 };
      const streak = old.lastPlayed === today ? old.streak : old.lastPlayed === yesterday ? old.streak + 1 : 1;
      return { xp: old.xp + xpEarned, coins: old.coins + coinsEarned, level: Math.floor((old.xp + xpEarned) / 250) + 1, streak, lastPlayed: today, games: { ...old.games, [selected.id]: { best: Math.max(previous.best, score), plays: previous.plays + 1 } } };
    });
    if (user) void fetch('/api/arcade/leaderboard', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ gameId: selected.id, score, difficulty: selected.difficulty }) }).catch(() => undefined);
    setDone(true); playUiTone(sound, 'win');
  };
  const nextRound = () => {
    if (!selected) return;
    if (round >= 9) { complete(); return; }
    const next = round + 1; setRound(next); setChosen(null); setChallenge(createArcadeChallenge(selected.id, next));
  };
  const backToLibrary = () => { setSelected(null); setChallenge(null); setDone(false); setPaused(false); };
  const profileBest = (id: string) => profile.games[id]?.best ?? 0;

  return <section className="page-wrap arcade-page">
    <header className="arcade-heading"><div><div className="eyebrow">AM ARTACADEMIA · 25 CREATIVE CHALLENGES</div><h1>{isBn ? 'ক্রিয়েটিভ আর্কেড' : 'Creative arcade'}</h1><p>{isBn ? 'রঙ, আকৃতি, স্মৃতি ও কম্পোজিশনের ২৫টি ছোট্ট খেলা।' : 'Twenty-five small games for colour, shape, memory and composition.'}</p></div><div className="arcade-heading-actions"><button className="button-secondary" onClick={() => setShowLeaderboard((value) => !value)}><Trophy size={15}/>{showLeaderboard ? 'Hide leaderboard' : 'Leaderboard'}</button><Link href="/games" className="button-secondary"><ArrowLeft size={15}/>{isBn ? 'গেমিং জোন' : 'Games zone'}</Link></div></header>
    <section className="arcade-profile-strip"><div><small>LEVEL</small><b>{profile.level}</b></div><div><small>EXPERIENCE</small><b>{profile.xp.toLocaleString()} XP</b></div><div><small>COINS</small><b>{profile.coins}</b></div><div><small>STREAK</small><b>{profile.streak} days</b></div></section>
    {showLeaderboard && <section className="arcade-leaderboard"><div className="arcade-leaderboard-head"><div><span className="eyebrow">COMMUNITY SCOREBOARD</span><h2>{selected ? title(selected) : 'All creative games'}</h2></div><select value={leaderboardPeriod} onChange={(event) => setLeaderboardPeriod(event.target.value as 'daily'|'weekly'|'all')}><option value="daily">Daily</option><option value="weekly">Weekly</option><option value="all">All time</option></select></div>{leaderboardBusy ? <p>Loading scores…</p> : leaderboardMessage ? <p>{leaderboardMessage}</p> : leaderboard.length ? <div className="arcade-leaderboard-list">{leaderboard.map((row)=><div key={row.userId}><b>#{row.rank}</b><span>{row.name}</span><strong>{row.score} pts</strong></div>)}</div> : <p>No scores have been submitted for this period yet. Sign in to add your result.</p>}<small>Signed-in scores are stored in MongoDB; Redis sorted sets are used when REDIS_URL is configured.</small></section>}
    {!selected && <div className="arcade-library">{Object.entries(grouped).map(([category, games]) => <section className="arcade-category" key={category}><div className="arcade-category-title"><span>{category}</span><small>{games.length} {isBn ? 'টি খেলা' : 'games'}</small></div><div className="arcade-game-grid">{games.map((game) => <button className="arcade-game-card" key={game.id} onClick={() => startGame(game)}><span className="arcade-game-number">{String(ARCADE_GAMES.findIndex((item) => item.id === game.id) + 1).padStart(2,'0')}</span><span className="arcade-game-icon"><Gamepad2 size={19}/></span><b>{title(game)}</b><small>{game.description}</small><span className="arcade-game-meta"><em>{game.difficulty} · {profile.games[game.id]?.plays ?? 0} plays</em><strong>{profileBest(game.id) ? `${profileBest(game.id)} pts` : isBn ? 'শুরু করো' : 'Play now'}</strong></span></button>)}</div></section>)}</div>}
    {selected && challenge && !done && <section className="arcade-play-card">
      <div className="arcade-play-top"><button className="arcade-back-button" onClick={backToLibrary}><ArrowLeft size={15}/>{isBn ? 'সব খেলা' : 'All games'}</button><span>{title(selected)}</span><span>{round + 1}/10</span><button className="arcade-control-button" onClick={() => setPaused((value) => !value)}>{paused ? <Play size={14}/> : <Pause size={14}/>} {paused ? 'Resume' : 'Pause'}</button><button className="arcade-control-button" onClick={() => setSound((value) => !value)}>{sound ? <Volume2 size={14}/> : <VolumeX size={14}/>} Sound</button></div>
      <div className="arcade-progress"><span style={{ width: `${(round + 1) * 10}%` }}/></div>
      {paused ? <div className="arcade-paused"><Pause size={30}/><b>{isBn ? 'খেলা বিরতিতে আছে' : 'Game paused'}</b><button className="button-primary" onClick={() => setPaused(false)}><Play size={15}/> Resume challenge</button></div> : <>
        <div className="arcade-question"><span className="eyebrow">{selected.category.toUpperCase()} · ROUND {round + 1}</span><h2>{challenge.prompt}</h2>{challenge.targetColor && <div className="arcade-target-swatch" style={{ background: challenge.targetColor }}/>}{challenge.sequence && <div className="arcade-sequence">{challenge.sequence.map((item, index) => item.startsWith('#') || item.startsWith('rgb') || item.startsWith('hsl') ? <span key={`${item}-${index}`} style={{ background: item }}/> : <b key={`${item}-${index}`}>{item}</b>)}</div>}</div>
        <div className="arcade-options">{challenge.options.map((option, index) => <button key={`${option.label}-${index}`} className={`arcade-option ${chosen === index ? (index === challenge.answer ? 'correct' : 'wrong') : ''} ${chosen !== null && index === challenge.answer ? 'answer-reveal' : ''}`} onClick={() => answer(index)} disabled={chosen !== null}>{option.color && <span className="arcade-option-swatch" style={{ background: option.color }}/>}{option.motif && <span className="arcade-option-motif">{option.motif}</span>}<span>{option.label}</span>{chosen !== null && index === challenge.answer && <Check size={17}/>}{chosen === index && index !== challenge.answer && <X size={17}/>}</button>)}</div>
        {chosen !== null && <div className={`arcade-feedback ${chosen === challenge.answer ? 'good' : 'try-again'}`}><div><b>{chosen === challenge.answer ? (isBn ? 'সঠিক উত্তর!' : 'That’s right!') : (isBn ? 'চেষ্টা ভালো হয়েছে।' : 'Good try.')}</b><p>{challenge.explanation}</p></div><button className="button-primary" onClick={nextRound}>{round === 9 ? (isBn ? 'ফলাফল দেখো' : 'See results') : (isBn ? 'পরের রাউন্ড' : 'Next round')}</button></div>}
      </>}
      <div className="arcade-play-footer"><span><Trophy size={15}/> {score} points</span><span><Sparkles size={15}/> {answers.filter(Boolean).length} correct</span><span><CircleHelp size={15}/> {selected.difficulty}</span></div>
    </section>}
    {selected && done && <section className="arcade-result-card"><div className="arcade-result-seal"><Trophy size={34}/></div><div className="eyebrow">CHALLENGE COMPLETE</div><h2>{isBn ? 'চমৎকার অনুশীলন!' : 'A fine little practice.'}</h2><strong>{score} <small> / 1000</small></strong><p>{answers.filter(Boolean).length} / 10 {isBn ? 'টি সঠিক উত্তর' : 'correct answers'}</p><p className="arcade-reward-line">+{35 + answers.filter(Boolean).length * 7} XP · +{5 + answers.filter(Boolean).length * 2} coins</p><div className="arcade-result-actions"><button className="button-secondary" onClick={backToLibrary}><ArrowLeft size={15}/>{isBn ? 'অন্য খেলা' : 'Choose another game'}</button><button className="button-primary" onClick={() => startGame(selected)}><RotateCcw size={15}/>{isBn ? 'আবার খেলো' : 'Play again'}</button></div></section>}
  </section>;
}
