import { NextResponse } from 'next/server';
import { proxyProvider } from '@/lib/api-proxy';

type Params = { params: Promise<{ id: string }> };

export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const res = await proxyProvider(`/availability/${id}`, { method: 'DELETE' });
  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}
