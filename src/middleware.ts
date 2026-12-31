import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

const intlMiddleware = createMiddleware(routing);

function getSecretKey() {
  const secret = process.env.AUTH_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('AUTH_SECRET environment variable is required in production');
    }
    return new TextEncoder().encode('dev-secret-key-do-not-use-in-production-min-32-chars');
  }
  if (secret.length < 32) {
    throw new Error('AUTH_SECRET must be at least 32 characters');
  }
  return new TextEncoder().encode(secret);
}

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  console.log('[MIDDLEWARE] pathname:', pathname);

  // Protect /admin/* routes (except /admin/login) - handle locale prefix
  // Pathname includes locale prefix (e.g., /fr/admin/login), so check for /admin/ anywhere
  const isAdminPath = pathname.includes('/admin/') || pathname === '/admin';
  const isLoginPath = pathname.includes('/admin/login');
  console.log('[MIDDLEWARE] isAdminPath:', isAdminPath, 'isLoginPath:', isLoginPath);
  
  if (isAdminPath && !isLoginPath) {
    const cookieHeader = request.headers.get('cookie') || '';
    const token = cookieHeader
      .split(';')
      .map((c: string) => c.trim())
      .find((c: string) => c.startsWith('admin_session='))
      ?.split('=')[1];

    if (!token) {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Verify JWT server-side
    try {
      await jwtVerify(token, getSecretKey());
    } catch {
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
};