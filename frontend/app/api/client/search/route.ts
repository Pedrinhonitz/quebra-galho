import { NextRequest, NextResponse } from 'next/server';
import { proxyClient } from '@/lib/api-proxy';

export async function GET(request: NextRequest) {
  const q = request.nextUrl.searchParams.get('q') ?? '';
  const city = request.nextUrl.searchParams.get('city') ?? '';
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (city) params.set('city', city);
  const res = await proxyClient(`/search?${params.toString()}`);
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
