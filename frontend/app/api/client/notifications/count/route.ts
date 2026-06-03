import { NextResponse } from 'next/server';
import { proxyClient } from '@/lib/api-proxy';

export async function GET() {
  const res = await proxyClient('/notifications/count');
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
