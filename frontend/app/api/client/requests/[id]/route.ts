import { NextResponse } from 'next/server';
import { proxyClient } from '@/lib/api-proxy';

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const res = await proxyClient(`/requests/${id}`);
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
