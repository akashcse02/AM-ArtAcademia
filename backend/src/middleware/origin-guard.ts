import type { NextFunction, Request, Response } from 'express';
import { config } from '../config.js';

const safeMethods = new Set(['GET', 'HEAD', 'OPTIONS']);

export function originGuard(request: Request, response: Response, next: NextFunction) {
  if (safeMethods.has(request.method)) return next();
  const origin = request.get('origin');
  if (origin && !config.frontendOrigins.includes(origin)) {
    return response.status(403).json({ error: 'Request origin is not allowed.' });
  }
  return next();
}
