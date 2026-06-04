import { NextRequest, NextResponse } from 'next/server';
import { ACCESS_COOKIE, ROLE_COOKIE, roleHomePath, UserRole } from '@/lib/auth';

const protectedPaths = ['/cliente', '/prestador'];

const publicAuthPaths = [
  '/login',
  '/cadastro',
  '/esqueci-senha',
  '/redefinir-senha',
];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get(ACCESS_COOKIE)?.value;
  const role = request.cookies.get(ROLE_COOKIE)?.value as UserRole | undefined;

  if (publicAuthPaths.some((p) => pathname === p || pathname.startsWith(`${p}/`))) {
    if (accessToken && role) {
      return NextResponse.redirect(new URL(roleHomePath(role), request.url));
    }
    return NextResponse.next();
  }

  if (pathname === '/') {
    if (accessToken && role) {
      return NextResponse.redirect(new URL(roleHomePath(role), request.url));
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (!protectedPaths.some((p) => pathname.startsWith(p))) {
    return NextResponse.next();
  }

  if (!accessToken) {
    return NextResponse.redirect(new URL('/login', request.url));
  }

  if (role) {
    const basePath = role === 'CLIENT' ? '/cliente' : '/prestador';
    if (!pathname.startsWith(basePath)) {
      return NextResponse.redirect(new URL(roleHomePath(role), request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/',
    '/login',
    '/cadastro',
    '/esqueci-senha',
    '/redefinir-senha',
    '/cliente',
    '/cliente/:path*',
    '/prestador',
    '/prestador/:path*',
  ],
};
