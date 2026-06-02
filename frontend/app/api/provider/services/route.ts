import { NextRequest, NextResponse } from 'next/server';
import { proxyProvider } from '@/lib/api-proxy';

export async function GET() {
  const res = await proxyProvider('/services');
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const res = await proxyProvider('/services', {
    method: 'POST',
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
