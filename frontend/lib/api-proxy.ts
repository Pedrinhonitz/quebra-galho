import { cookies } from 'next/headers';
import { ACCESS_COOKIE } from './auth';
import { getServerApiBaseUrl } from './config';

export async function proxyClient(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const store = await cookies();
  const token = store.get(ACCESS_COOKIE)?.value;
  return fetch(`${getServerApiBaseUrl()}/api/client${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: 'no-store',
  });
}

export async function proxyProvider(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const store = await cookies();
  const token = store.get(ACCESS_COOKIE)?.value;
  return fetch(`${getServerApiBaseUrl()}/api/provider${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init?.headers,
    },
    cache: 'no-store',
  });
}
