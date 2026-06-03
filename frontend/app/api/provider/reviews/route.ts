import { NextResponse } from 'next/server';
import { proxyProvider } from '@/lib/api-proxy';

export async function GET() {
  const res = await proxyProvider('/reviews');
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
