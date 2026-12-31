import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { NextRequest, NextResponse } from 'next/server';

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const url = new URL(request.url);
  
  if (url.pathname.startsWith('/_next') || 
      url.pathname.startsWith('/api') ||
      /\.[a-z0-9]+$/i.test(url.pathname)) {
    return NextResponse.next();
  }
  
  return intlMiddleware(request);
}