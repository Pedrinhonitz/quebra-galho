import { NextRequest, NextResponse } from 'next/server';
import { proxyClient } from '@/lib/api-proxy';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: NextRequest, { params }: Params) {
  const { id } = await params;
  const body = await request.json();
  const res = await proxyClient(`/requests/${id}/proposal`, {
    method: 'PATCH',
    body: JSON.stringify(body),
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
