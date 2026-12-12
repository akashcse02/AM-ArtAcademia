import Redis from 'ioredis';
let redis: Redis | null = null;
export function getRedis() {
  if (!process.env.REDIS_URL) return null;
  if (!redis) { redis = new Redis(process.env.REDIS_URL, { lazyConnect: true, maxRetriesPerRequest: 1, enableOfflineQueue: false }); redis.on('error', () => {}); }
  return redis;
}
export async function redisStatus() {
  const client = getRedis(); if (!client) return 'not-configured';
  try { if (client.status === 'wait') await client.connect(); await client.ping(); return 'connected'; } catch { return 'unavailable'; }
}
