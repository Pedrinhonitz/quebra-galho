import { AuthUser } from './auth';
import { getServerApiBaseUrl } from './config';
import { getAccessToken } from './session';

export async function getCurrentUser(): Promise<AuthUser | null> {
  const accessToken = await getAccessToken();
  if (!accessToken) {
    return null;
  }

  const res = await fetch(`${getServerApiBaseUrl()}/api/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });

  if (!res.ok) {
    return null;
  }

  return res.json();
}
