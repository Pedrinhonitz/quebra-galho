import { NextResponse } from 'next/server';
import { proxyClient } from '@/lib/api-proxy';

type Params = { params: Promise<{ requestId: string }> };

export async function POST(_request: Request, { params }: Params) {
  const { requestId } = await params;
  const res = await proxyClient(`/notifications/${requestId}/dismiss`, {
    method: 'POST',
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
