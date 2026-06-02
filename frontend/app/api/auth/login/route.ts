import { NextRequest, NextResponse } from 'next/server';
import { LoginResponse } from '@/lib/auth';
import { applyAuthCookies } from '@/lib/cookies';
import { getServerApiBaseUrl } from '@/lib/config';
import { roleHomePath } from '@/lib/auth';

export async function POST(request: NextRequest) {
  const body = await request.json();
  const apiRes = await fetch(`${getServerApiBaseUrl()}/api/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await apiRes.json();
  if (!apiRes.ok) {
    return NextResponse.json(data, { status: apiRes.status });
  }

  const login = data as LoginResponse;
  const response = NextResponse.json({
    user: login.user,
    redirectTo: roleHomePath(login.user.role),
  });
  applyAuthCookies(response, login);
  return response;
}
