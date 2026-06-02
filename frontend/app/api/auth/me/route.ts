import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ACCESS_COOKIE } from '@/lib/auth';
import { getServerApiBaseUrl } from '@/lib/config';

export async function GET() {
  const store = await cookies();
  const accessToken = store.get(ACCESS_COOKIE)?.value;

  if (!accessToken) {
    return NextResponse.json({ message: 'Não autenticado' }, { status: 401 });
  }

  const apiRes = await fetch(`${getServerApiBaseUrl()}/api/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
    cache: 'no-store',
  });

  const data = await apiRes.json();
  return NextResponse.json(data, { status: apiRes.status });
}
