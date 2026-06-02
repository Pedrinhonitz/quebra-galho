import { NextResponse } from 'next/server';
import {
  ACCESS_COOKIE,
  LoginResponse,
  REFRESH_COOKIE,
  ROLE_COOKIE,
} from './auth';

const secure = process.env.NODE_ENV === 'production';

export function applyAuthCookies(
  response: NextResponse,
  data: LoginResponse,
): void {
  response.cookies.set(ACCESS_COOKIE, data.accessToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 15,
  });
  response.cookies.set(REFRESH_COOKIE, data.refreshToken, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
  response.cookies.set(ROLE_COOKIE, data.user.role, {
    httpOnly: true,
    secure,
    sameSite: 'lax',
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
  });
}

export function clearAuthCookies(response: NextResponse): void {
  response.cookies.set(ACCESS_COOKIE, '', { path: '/', maxAge: 0 });
  response.cookies.set(REFRESH_COOKIE, '', { path: '/', maxAge: 0 });
  response.cookies.set(ROLE_COOKIE, '', { path: '/', maxAge: 0 });
}
