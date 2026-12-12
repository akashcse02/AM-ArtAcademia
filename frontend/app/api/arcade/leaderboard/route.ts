import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { z } from 'zod';
import { getSession } from '@/lib/auth';
import { connectDB } from '@/lib/db';
import { getRedis } from '@/lib/redis';
import User from '@/models/User';
import GameScore from '@/models/GameScore';

const ScoreSchema = z.object({ gameId: z.string().regex(/^[a-z0-9-]{3,48}$/), score: z.number().int().min(0).max(1000), difficulty: z.enum(['easy','medium','hard']) });
function dayKey(date = new Date()) { return date.toISOString().slice(0,10); }
function weekKey(date = new Date()) { const d = new Date(Date.UTC(date.getUTCFullYear(),date.getUTCMonth(),date.getUTCDate())); const day = d.getUTCDay() || 7; d.setUTCDate(d.getUTCDate() + 4 - day); const yearStart = new Date(Date.UTC(d.getUTCFullYear(),0,1)); const week = Math.ceil((((d.getTime()-yearStart.getTime())/86400000)+1)/7); return `${d.getUTCFullYear()}-W${String(week).padStart(2,'0')}`; }
async function redisClient() { const client = getRedis(); if (!client) return null; try { if (client.status === 'wait') await client.connect(); await client.ping(); return client; } catch { return null; } }

export async function POST(request: NextRequest) {
  const session = await getSession(); if (!session) return NextResponse.json({ error: 'Sign in to submit a leaderboard score.' }, { status: 401 });
  const parsed = ScoreSchema.safeParse(await request.json().catch(() => null)); if (!parsed.success) return NextResponse.json({ error: 'Invalid game score.' }, { status: 400 });
  try {
    await connectDB();
    await GameScore.create({ userId: new mongoose.Types.ObjectId(session.id), userName: session.name || 'Artist', ...parsed.data });
    const redis = await redisClient();
    if (redis) {
      try {
        const member = session.id;
        const keys = [
          { key: `arcade:leaderboard:all:${parsed.data.gameId}`, ttl: 0 },
          { key: `arcade:leaderboard:daily:${dayKey()}:${parsed.data.gameId}`, ttl: 60 * 60 * 24 * 10 },
          { key: `arcade:leaderboard:weekly:${weekKey()}:${parsed.data.gameId}`, ttl: 60 * 60 * 24 * 45 },
        ];
        for (const item of keys) { const old = await redis.zscore(item.key, member); if (old === null || Number(old) < parsed.data.score) await redis.zadd(item.key, parsed.data.score, member); if (item.ttl) await redis.expire(item.key, item.ttl); }
      } catch { /* MongoDB remains the durable leaderboard fallback. */ }
    }
    return NextResponse.json({ ok: true });
  } catch { return NextResponse.json({ error: 'Could not save leaderboard score.' }, { status: 503 }); }
}

export async function GET(request: NextRequest) {
  const period = request.nextUrl.searchParams.get('period') || 'all';
  const gameId = request.nextUrl.searchParams.get('gameId') || '';
  if (!['daily','weekly','all'].includes(period)) return NextResponse.json({ error: 'Invalid leaderboard period.' }, { status: 400 });
  try {
    await connectDB();
    const redis = await redisClient();
    if (redis && gameId) {
      const suffix = period === 'daily' ? `${dayKey()}:${gameId}` : period === 'weekly' ? `${weekKey()}:${gameId}` : gameId;
      const ids = await redis.zrevrange(`arcade:leaderboard:${period}:${suffix}`, 0, 19, 'WITHSCORES');
      const userIds = ids.filter((_item, index) => index % 2 === 0);
      const scoreMap = new Map(userIds.map((id,index) => [id, Number(ids[index*2+1])]));
      if (userIds.length) {
        const users = await User.find({ _id: { $in: userIds } }).select('name').lean() as any[];
        const names = new Map(users.map((user) => [String(user._id), user.name]));
        return NextResponse.json({ leaderboard: userIds.map((id, index) => ({ rank: index+1, userId: id, name: names.get(id) || 'Artist', score: scoreMap.get(id) || 0 })), period, source: 'redis' });
      }
    }
    const match: Record<string, unknown> = gameId ? { gameId } : {};
    if (period === 'daily') { const since = new Date(); since.setUTCHours(0,0,0,0); match.createdAt = { $gte: since }; }
    if (period === 'weekly') { const since = new Date(); since.setUTCDate(since.getUTCDate()-7); match.createdAt = { $gte: since }; }
    const rows = await GameScore.aggregate([{ $match: match }, { $group: { _id: '$userId', name: { $last: '$userName' }, score: { $max: '$score' } } }, { $sort: { score: -1 } }, { $limit: 20 }]);
    return NextResponse.json({ leaderboard: rows.map((row: any,index:number)=>({rank:index+1,userId:String(row._id),name:row.name||'Artist',score:row.score})),period,source:'mongodb' });
  } catch { return NextResponse.json({ error: 'Leaderboard is unavailable.' }, { status: 503 }); }
}
