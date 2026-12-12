import express from 'express';
import { createServer } from 'node:http';
import { Server as SocketIOServer } from 'socket.io';
import { jwtVerify } from 'jose';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { rateLimit } from 'express-rate-limit';
import { ZodError } from 'zod';
import mongoose from 'mongoose';
import { config } from './config.js';
import { connectDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import { originGuard } from './middleware/origin-guard.js';

const app = express();
const httpServer = createServer(app);
const io = new SocketIOServer(httpServer, { cors: { origin: config.frontendOrigins, credentials: true }, maxHttpBufferSize: 1e6 });
const accessKey = new TextEncoder().encode(config.accessSecret);

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'same-site' } }));
app.use(cors({
  origin(origin, callback) {
    if (!origin || config.frontendOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin is not allowed by CORS.'));
  },
  credentials: true,
}));
app.use(express.json({ limit: '1mb' }));
app.use(cookieParser());
app.use(originGuard);

const apiLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 180,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'অনেক অনুরোধ করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 15,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।' },
});

app.get('/api/v1/health', async (_request, response) => {
  try {
    await connectDatabase();
    return response.json({ status: 'ok', database: 'connected', service: 'am-art-academia-api' });
  } catch {
    return response.status(503).json({ status: 'degraded', database: 'disconnected', service: 'am-art-academia-api' });
  }
});

app.use('/api/v1', apiLimiter);
app.use('/api/v1/auth', authLimiter, authRoutes);

io.use(async (socket, next) => {
  const cookie = socket.handshake.headers.cookie || '';
  const token = cookie.split(';').map((part) => part.trim()).find((part) => part.startsWith('am_access='))?.slice('am_access='.length);
  if (!token) return next(new Error('Sign in required for live studio rooms.'));
  try {
    const { payload } = await jwtVerify(decodeURIComponent(token), accessKey);
    if (payload.typ !== 'access' || typeof payload.sub !== 'string') return next(new Error('Invalid session.'));
    socket.data.userId = payload.sub;
    next();
  } catch { next(new Error('Your session has expired. Sign in again.')); }
});

io.on('connection', (socket) => {
  let eventWindowStartedAt = Date.now();
  let eventCount = 0;
  const allowEvent = () => {
    const now = Date.now();
    if (now - eventWindowStartedAt >= 10_000) { eventWindowStartedAt = now; eventCount = 0; }
    eventCount += 1;
    return eventCount <= 120;
  };
  const validRoom = (value: unknown) => typeof value === 'string' && /^[a-zA-Z0-9_-]{4,48}$/.test(value);
  socket.on('collab:join', (payload: { roomId?: unknown }) => {
    if (!allowEvent() || !validRoom(payload?.roomId)) return;
    const roomId = `canvas:${payload.roomId}`;
    void socket.join(roomId);
    io.to(roomId).emit('collab:presence', { roomId: payload.roomId, count: io.sockets.adapter.rooms.get(roomId)?.size || 1 });
  });
  socket.on('collab:stroke', (payload: any) => {
    if (!allowEvent() || !validRoom(payload?.roomId) || !socket.rooms.has(`canvas:${payload.roomId}`) || !/^#[0-9a-fA-F]{6}$/.test(payload?.color || '') || !Number.isFinite(payload?.width) || payload.width < 1 || payload.width > 48) return;
    const points = [payload.from, payload.to];
    if (points.some((point) => !point || !Number.isFinite(point.x) || !Number.isFinite(point.y) || point.x < 0 || point.x > 1000 || point.y < 0 || point.y > 620)) return;
    socket.to(`canvas:${payload.roomId}`).emit('collab:stroke', { color: payload.color, width: payload.width, from: payload.from, to: payload.to, userId: socket.data.userId });
  });
  socket.on('collab:clear', (payload: { roomId?: unknown }) => { if (allowEvent() && validRoom(payload?.roomId) && socket.rooms.has(`canvas:${payload.roomId}`)) socket.to(`canvas:${payload.roomId}`).emit('collab:clear'); });
  socket.on('game:join', (payload: { roomId?: unknown }) => { if (allowEvent() && validRoom(payload?.roomId)) void socket.join(`game:${payload.roomId}`); });
  socket.on('game:action', (payload: any) => {
    if (!allowEvent() || !validRoom(payload?.roomId) || !socket.rooms.has(`game:${payload.roomId}`) || !['challenge','answer','result'].includes(payload?.type)) return;
    const safe = { type: payload.type, challengeId: String(payload.challengeId || '').slice(0,48), playerId: socket.data.userId, targetColor: /^#[0-9a-fA-F]{6}$/.test(payload.targetColor || '') ? payload.targetColor : undefined, options: Array.isArray(payload.options) ? payload.options.slice(0,4).map((item: unknown) => String(item).slice(0,32)) : undefined, choice: Number.isInteger(payload.choice) && payload.choice >= 0 && payload.choice < 4 ? payload.choice : undefined, score: Number.isInteger(payload.score) && payload.score >= 0 && payload.score <= 1000 ? payload.score : undefined };
    socket.to(`game:${payload.roomId}`).emit('game:action', safe);
  });
  socket.on('disconnect', () => { for (const room of socket.rooms) { if (room.startsWith('canvas:')) io.to(room).emit('collab:presence', { roomId: room.slice(7), count: Math.max(0, (io.sockets.adapter.rooms.get(room)?.size || 1) - 1) }); } });
});

app.use((error: unknown, _request: express.Request, response: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) {
    return response.status(400).json({ error: error.issues[0]?.message || 'Please check the submitted information.' });
  }
  if (error instanceof SyntaxError) {
    return response.status(400).json({ error: 'Invalid JSON request.' });
  }
  if (error instanceof Error && error.message.includes('CORS')) {
    return response.status(403).json({ error: 'Request origin is not allowed.' });
  }
  console.error('[api]', error);
  return response.status(500).json({ error: 'Something went wrong. Please try again.' });
});

if (process.env.NODE_ENV !== 'test') {
  void connectDatabase()
    .then(() => {
      httpServer.listen(config.port, () => {
        console.log(`AM ArtAcademia API + live rooms listening on http://localhost:${config.port}`);
      });
    })
    .catch((error) => {
      console.error('[api] MongoDB connection failed. Check MONGODB_URI.', error);
      process.exitCode = 1;
    });

  const shutdown = async (signal: string) => {
    console.log(`[api] ${signal} received; closing live rooms and database connection.`);
    await new Promise<void>((resolve) => io.close(() => resolve()));
    await mongoose.disconnect();
  };
  process.once('SIGTERM', () => { void shutdown('SIGTERM').finally(() => process.exit(0)); });
  process.once('SIGINT', () => { void shutdown('SIGINT').finally(() => process.exit(0)); });
}

export { io };
export default app;
