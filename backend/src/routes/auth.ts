import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { loginSchema, registerSchema, updateProfileSchema } from '@am/shared';
import User from '../models/User.js';
import { clearAuthCookies, hashToken, issueTokens, verifyRefreshToken, type AuthenticatedRequest } from '../auth.js';
import { requireAuth } from '../middleware/require-auth.js';

const router = Router();

function publicUser(user: { _id: unknown; name: string; email: string; role: string; preferredLocale: 'bn' | 'en'; theme: 'paper' | 'night'; createdAt: Date }) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    preferredLocale: user.preferredLocale || 'bn',
    theme: user.theme || 'paper',
    createdAt: user.createdAt.toISOString(),
  };
}

router.post('/register', async (request, response, next) => {
  try {
    const body = registerSchema.parse(request.body);
    if (Buffer.byteLength(body.password, 'utf8') > 72) return response.status(400).json({ error: 'Password must be 72 UTF-8 bytes or fewer.' });
    const email = body.email.toLowerCase();
    const exists = await User.exists({ email });
    if (exists) return response.status(409).json({ error: 'এই ইমেইল দিয়ে আগে থেকেই অ্যাকাউন্ট আছে।' });

    const user = await User.create({
      name: body.name,
      email,
      passwordHash: await bcrypt.hash(body.password, 12),
      preferredLocale: 'bn',
      theme: 'paper',
    });
    await issueTokens(user, response);
    return response.status(201).json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.post('/login', async (request, response, next) => {
  try {
    const body = loginSchema.parse(request.body);
    if (Buffer.byteLength(body.password, 'utf8') > 72) return response.status(400).json({ error: 'Invalid email or password.' });
    const user = await User.findOne({ email: body.email.toLowerCase() }).select('+passwordHash +refreshTokenHash');
    if (!user || !(await bcrypt.compare(body.password, user.passwordHash))) {
      return response.status(401).json({ error: 'ইমেইল অথবা পাসওয়ার্ড সঠিক নয়।' });
    }
    await issueTokens(user, response);
    return response.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.post('/refresh', async (request, response) => {
  const refreshToken = request.cookies?.am_refresh;
  if (!refreshToken) {
    clearAuthCookies(response);
    return response.status(401).json({ error: 'No refresh session found.' });
  }

  try {
    const payload = await verifyRefreshToken(refreshToken);
    const user = await User.findById(payload.sub).select('+refreshTokenHash');
    if (!user?.refreshTokenHash || user.refreshTokenHash !== hashToken(refreshToken)) {
      clearAuthCookies(response);
      return response.status(401).json({ error: 'This session is no longer valid.' });
    }
    await issueTokens(user, response);
    return response.json({ user: publicUser(user) });
  } catch {
    clearAuthCookies(response);
    return response.status(401).json({ error: 'Please sign in again.' });
  }
});

router.post('/logout', async (request, response) => {
  const refreshToken = request.cookies?.am_refresh;
  if (refreshToken) {
    try {
      const payload = await verifyRefreshToken(refreshToken);
      await User.findByIdAndUpdate(payload.sub, { $set: { refreshTokenHash: null } });
    } catch {
      // A malformed or expired refresh cookie is still cleared below.
    }
  }
  clearAuthCookies(response);
  return response.json({ ok: true });
});

router.get('/me', requireAuth, async (request: AuthenticatedRequest, response, next) => {
  try {
    const user = await User.findById(request.auth?.id);
    if (!user) return response.status(404).json({ error: 'Account not found.' });
    return response.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

router.patch('/me', requireAuth, async (request: AuthenticatedRequest, response, next) => {
  try {
    const body = updateProfileSchema.parse(request.body);
    const user = await User.findByIdAndUpdate(request.auth?.id, { $set: body }, { new: true, runValidators: true });
    if (!user) return response.status(404).json({ error: 'Account not found.' });
    return response.json({ user: publicUser(user) });
  } catch (error) {
    return next(error);
  }
});

export default router;
