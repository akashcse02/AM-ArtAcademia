import { createHash, randomUUID } from 'node:crypto';
import type { Response, Request } from 'express';
import { SignJWT, jwtVerify } from 'jose';
import type { UserDocument } from './models/User.js';
import { config } from './config.js';

const accessKey = new TextEncoder().encode(config.accessSecret);
const refreshKey = new TextEncoder().encode(config.refreshSecret);

export function hashToken(token: string) {
  return createHash('sha256').update(token).digest('hex');
}

export async function issueTokens(user: UserDocument, response: Response) {
  const accessToken = await new SignJWT({
    email: user.email,
    name: user.name,
    role: user.role,
    typ: 'access',
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user._id))
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime('15m')
    .sign(accessKey);

  const refreshToken = await new SignJWT({ typ: 'refresh' })
    .setProtectedHeader({ alg: 'HS256' })
    .setSubject(String(user._id))
    .setJti(randomUUID())
    .setIssuedAt()
    .setExpirationTime('30d')
    .sign(refreshKey);

  user.refreshTokenHash = hashToken(refreshToken);
  await user.save();

  response.cookie('am_access', accessToken, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'lax',
    path: '/',
    maxAge: 15 * 60 * 1000,
  });
  response.cookie('am_refresh', refreshToken, {
    httpOnly: true,
    secure: config.cookieSecure,
    sameSite: 'lax',
    path: '/api/v1/auth',
    maxAge: 30 * 24 * 60 * 60 * 1000,
  });
}

export function clearAuthCookies(response: Response) {
  response.clearCookie('am_access', { httpOnly: true, secure: config.cookieSecure, sameSite: 'lax', path: '/' });
  response.clearCookie('am_refresh', { httpOnly: true, secure: config.cookieSecure, sameSite: 'lax', path: '/api/v1/auth' });
}

export async function verifyAccessToken(token: string) {
  const result = await jwtVerify(token, accessKey);
  if (result.payload.typ !== 'access' || typeof result.payload.sub !== 'string') throw new Error('Invalid access token');
  return result.payload;
}

export async function verifyRefreshToken(token: string) {
  const result = await jwtVerify(token, refreshKey);
  if (result.payload.typ !== 'refresh' || typeof result.payload.sub !== 'string') throw new Error('Invalid refresh token');
  return result.payload;
}

export interface AuthContext { id: string; email: string; name: string; role: string }

declare global {
  namespace Express {
    interface Request { auth?: AuthContext }
  }
}

export type AuthenticatedRequest = Request;
