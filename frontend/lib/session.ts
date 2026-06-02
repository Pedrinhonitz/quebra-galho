import { decodeJwt } from 'jose';
import { cookies } from 'next/headers';
import { ACCESS_COOKIE, AuthUser, ROLE_COOKIE, UserRole } from './auth';

export async function getAccessToken(): Promise<string | undefined> {
  const store = await cookies();
  return store.get(ACCESS_COOKIE)?.value;
}

export async function getSessionRole(): Promise<UserRole | undefined> {
  const store = await cookies();
  const role = store.get(ROLE_COOKIE)?.value;
  if (role === 'CLIENT' || role === 'PROVIDER') {
    return role;
  }
  const token = store.get(ACCESS_COOKIE)?.value;
  if (!token) {
    return undefined;
  }
  try {
    const payload = decodeJwt(token);
    if (payload.role === 'CLIENT' || payload.role === 'PROVIDER') {
      return payload.role;
    }
  } catch {
    return undefined;
  }
  return undefined;
}

export function decodeUserFromToken(token: string): AuthUser | null {
  try {
    const payload = decodeJwt(token);
    if (
      typeof payload.sub === 'string' &&
      typeof payload.email === 'string' &&
      (payload.role === 'CLIENT' || payload.role === 'PROVIDER')
    ) {
      return {
        id: payload.sub,
        name: typeof payload.name === 'string' ? payload.name : payload.email,
        email: payload.email,
        role: payload.role,
      };
    }
  } catch {
    return null;
  }
  return null;
}
