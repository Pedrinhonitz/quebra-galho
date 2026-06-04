import { NextResponse } from 'next/server';
import { proxyClient } from '@/lib/api-proxy';

export async function GET() {
  const res = await proxyClient('/notifications');
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
