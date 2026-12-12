import mongoose from 'mongoose';
const URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/artverse';
type Cache = { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
const g = globalThis as typeof globalThis & { mongooseCache?: Cache };
const cache = g.mongooseCache || (g.mongooseCache = { conn: null, promise: null });
export async function connectDB() {
  if (cache.conn) return cache.conn;
  if (!cache.promise) cache.promise = mongoose.connect(URI, { dbName: 'artverse' });
  try { cache.conn = await cache.promise; } catch (e) { cache.promise = null; throw e; }
  return cache.conn;
}
