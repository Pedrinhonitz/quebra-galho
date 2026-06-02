import { NextRequest, NextResponse } from 'next/server';
import { proxyProvider } from '@/lib/api-proxy';

export async function GET(request: NextRequest) {
  const from = request.nextUrl.searchParams.get('from');
  const to = request.nextUrl.searchParams.get('to');
  const res = await proxyProvider(`/requests?from=${from}&to=${to}`);
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
