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

function getClientIp(request: NextRequest): string {
  return request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() 
    || request.headers.get('x-real-ip') 
    || 'unknown';
}

function logSecurityEvent(event: string, details: Record<string, unknown>, request: NextRequest) {
  const ip = getClientIp(request);
  const userAgent = request.headers.get('user-agent') || 'unknown';
  const timestamp = new Date().toISOString();
  
  // Structured log for security monitoring (can be sent to external service)
  console.warn(JSON.stringify({
    level: 'SECURITY',
    event,
    timestamp,
    ip,
    userAgent,
    path: request.nextUrl.pathname,
    method: request.method,
    ...details,
  }));
}

export default async function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname;

  // Protect /admin/* routes (except /admin/login) - handle locale prefix
  // Pathname includes locale prefix (e.g., /fr/admin/login), so check for /admin/ anywhere
  const isAdminPath = pathname.includes('/admin/') || pathname === '/admin';
  const isLoginPath = pathname.includes('/admin/login');
  
  if (isAdminPath && !isLoginPath) {
    const cookieHeader = request.headers.get('cookie') || '';
    const token = cookieHeader
      .split(';')
      .map((c: string) => c.trim())
      .find((c: string) => c.startsWith('admin_session='))
      ?.split('=')[1];

    if (!token) {
      logSecurityEvent('ADMIN_AUTH_MISSING_TOKEN', { reason: 'no_token_cookie' }, request);
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }

    // Verify JWT server-side
    try {
      await jwtVerify(token, getSecretKey());
    } catch (err) {
      logSecurityEvent('ADMIN_AUTH_INVALID_TOKEN', { reason: err instanceof Error ? err.message : 'invalid_jwt' }, request);
      const loginUrl = new URL('/admin/login', request.url);
      loginUrl.searchParams.set('redirect', pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // Detect suspicious patterns on all routes
  const userAgent = request.headers.get('user-agent') || '';
  const isBotUA = /^(curl|wget|python|go-http|java|php|node|axios|fetch|bot|crawler|spider|scraper)/i.test(userAgent);
  if (isBotUA && !/mozilla|webkit|chrome|safari|firefox|edge/i.test(userAgent)) {
    logSecurityEvent('SUSPICIOUS_UA_DETECTED', { userAgent }, request);
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.png$).*)'],
};