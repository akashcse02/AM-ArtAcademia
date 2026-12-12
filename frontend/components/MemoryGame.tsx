'use client';

import { useEffect, useState } from 'react';
import { RefreshCw, Trophy } from 'lucide-react';
import { StudioIcon } from '@/components/StudioIcon';

const faces = ['flower-2', 'bird', 'palette', 'rainbow', 'sprout', 'moon', 'flower-2', 'bird', 'palette', 'rainbow', 'sprout', 'moon'];
type MemoryCard = { id: number; value: string };

function shuffledCards(): MemoryCard[] {
  const cards = faces.map((value, id) => ({ id, value }));
  for (let index = cards.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [cards[index], cards[swapIndex]] = [cards[swapIndex], cards[index]];
  }
  return cards;
}

export default function MemoryGame() {
  const [cards, setCards] = useState<MemoryCard[]>(() => faces.map((value, id) => ({ id, value })));
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);

  useEffect(() => { setCards(shuffledCards()); }, []);

  const flip = (id: number) => {
    if (locked || open.includes(id) || matched.includes(id)) return;
    const next = [...open, id];
    setOpen(next);
    if (next.length === 2) {
      setMoves((value) => value + 1);
      const first = cards.find((card) => card.id === next[0]);
      const second = cards.find((card) => card.id === next[1]);
      if (first?.value === second?.value) {
        setMatched((value) => [...value, ...next]);
        setOpen([]);
      } else {
        setLocked(true);
        window.setTimeout(() => { setOpen([]); setLocked(false); }, 850);
      }
    }
  };

  const restart = () => {
    setCards(shuffledCards());
    setOpen([]);
    setMatched([]);
    setMoves(0);
    setLocked(false);
  };

  return (
    <div className="memory-card">
      <div className="game-stats">
        <span><b>{matched.length / 2}/6</b><small>Pairs</small></span>
        <span><b>{moves}</b><small>Moves</small></span>
        <span><b>{Math.round(matched.length / 12 * 100)}%</b><small>Complete</small></span>
        <button className="icon-button" onClick={restart} aria-label="Restart memory game"><RefreshCw size={17} /></button>
      </div>
      <div className="memory-grid">
        {cards.map((card) => {
          const revealed = open.includes(card.id) || matched.includes(card.id);
          return <button key={card.id} className={`memory-tile ${revealed ? 'revealed' : ''} ${matched.includes(card.id) ? 'matched' : ''}`} onClick={() => flip(card.id)} aria-label={revealed ? `Card ${card.id + 1}: ${card.value}` : `Reveal card ${card.id + 1}`}>
            {revealed ? <StudioIcon name={card.value} size={25} /> : <StudioIcon name="sparkles" size={20} />}
          </button>;
        })}
      </div>
      {matched.length === 12 && <div className="win-message"><Trophy /> Beautiful matching! You found every pair.</div>}
    </div>
  );
}
