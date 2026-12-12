import { jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const fallbackSecret = 'am-art-academia-local-access-secret-change-before-deploy-2026';
const secret = new TextEncoder().encode(process.env.JWT_ACCESS_SECRET || fallbackSecret);

export type AppSession = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export async function getSession(): Promise<AppSession | null> {
  const jar = await cookies();
  const token = jar.get('am_access')?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, secret);
    if (payload.typ !== 'access' || typeof payload.sub !== 'string') return null;
    return {
      id: payload.sub,
      email: typeof payload.email === 'string' ? payload.email : '',
      name: typeof payload.name === 'string' ? payload.name : '',
      role: typeof payload.role === 'string' ? payload.role : 'user',
    };
  } catch {
    return null;
  }
}
