import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import { redisStatus } from '@/lib/redis';
export async function GET() {
  let mongo = 'unavailable'; try { await connectDB(); mongo = 'connected'; } catch {}
  return NextResponse.json({ app: 'AM ArtAcademia', status: 'ok', mongo, redis: await redisStatus(), cloudinary: !!(process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET) });
}
