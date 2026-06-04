import { NextResponse } from 'next/server';
import { proxyProvider } from '@/lib/api-proxy';

type Params = { params: Promise<{ id: string }> };

export async function PATCH(_request: Request, { params }: Params) {
  const { id } = await params;
  const res = await proxyProvider(`/requests/${id}/complete`, {
    method: 'PATCH',
  });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
