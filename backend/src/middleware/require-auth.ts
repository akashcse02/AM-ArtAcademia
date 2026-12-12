import type { NextFunction, Request, Response } from 'express';
import { verifyAccessToken } from '../auth.js';

export async function requireAuth(request: Request, response: Response, next: NextFunction) {
  const token = request.cookies?.am_access;
  if (!token) return response.status(401).json({ error: 'Please sign in to continue.' });
  try {
    const payload = await verifyAccessToken(token);
    request.auth = {
      id: String(payload.sub),
      email: String(payload.email || ''),
      name: String(payload.name || ''),
      role: String(payload.role || 'user'),
    };
    return next();
  } catch {
    return response.status(401).json({ error: 'Your session has expired. Please sign in again.' });
  }
}
