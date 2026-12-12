export type GameId = 'memory' | 'colour';
export type GameStats = { plays: number; wins: number; bestScore: number; bestTime: number | null };
export type GameProgress = {
  xp: number;
  coins: number;
  level: number;
  streak: number;
  lastPlayed: string | null;
  dailyCompletedOn: string | null;
  achievements: string[];
  games: Record<GameId, GameStats>;
};
export type GameResult = { score: number; timeSeconds: number; difficulty: 'easy' | 'normal' | 'hard'; perfect?: boolean };
export const GAME_PROGRESS_KEY = 'am-art-game-progress-v1';
export const EMPTY_GAME_PROGRESS: GameProgress = {
  xp: 0, coins: 0, level: 1, streak: 0, lastPlayed: null, dailyCompletedOn: null, achievements: [],
  games: { memory: { plays: 0, wins: 0, bestScore: 0, bestTime: null }, colour: { plays: 0, wins: 0, bestScore: 0, bestTime: null } },
};
export function localDateKey(date = new Date()): string {
  const y = date.getFullYear(); const m = String(date.getMonth() + 1).padStart(2, '0'); const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function previousDateKey(date = new Date()): string { const previous = new Date(date); previous.setDate(previous.getDate() - 1); return localDateKey(previous); }
export function recordGameResult(current: GameProgress, game: GameId, result: GameResult, isDaily = false): GameProgress {
  const today = localDateKey();
  const oldStats = current.games[game];
  const xp = Math.max(10, Math.round(result.score * .45) + (result.difficulty === 'hard' ? 35 : result.difficulty === 'normal' ? 20 : 10));
  const coins = Math.max(5, Math.round(result.score / 10) + (result.perfect ? 12 : 0));
  const streak = current.lastPlayed === today ? current.streak : current.lastPlayed === previousDateKey() ? current.streak + 1 : 1;
  const achievements = new Set(current.achievements);
  achievements.add('first-steps');
  if (game === 'memory' && result.score >= 850) achievements.add('memory-artist');
  if (game === 'colour' && result.score >= 900) achievements.add('colour-eye');
  if (isDaily) achievements.add('daily-maker');
  if (streak >= 3) achievements.add('three-day-streak');
  const nextGames = {
    ...current.games,
    [game]: {
      plays: oldStats.plays + 1,
      wins: oldStats.wins + 1,
      bestScore: Math.max(oldStats.bestScore, result.score),
      bestTime: oldStats.bestTime === null ? result.timeSeconds : Math.min(oldStats.bestTime, result.timeSeconds),
    },
  };
  const nextXp = current.xp + xp;
  return { xp: nextXp, coins: current.coins + coins, level: Math.floor(nextXp / 250) + 1, streak, lastPlayed: today, dailyCompletedOn: isDaily ? today : current.dailyCompletedOn, achievements: [...achievements], games: nextGames };
}
