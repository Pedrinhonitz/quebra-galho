import { getAccessToken } from './session';
import { getServerApiBaseUrl } from './config';

export async function providerFetch(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  const token = await getAccessToken();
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

export async function clientProviderFetch(
  path: string,
  init?: RequestInit,
): Promise<Response> {
  return fetch(`/api/provider${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init?.headers,
    },
  });
}
