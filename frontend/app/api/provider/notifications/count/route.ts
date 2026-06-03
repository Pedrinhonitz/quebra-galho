import { NextResponse } from 'next/server';
import { proxyProvider } from '@/lib/api-proxy';

export async function GET() {
  const res = await proxyProvider('/notifications/count');
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
