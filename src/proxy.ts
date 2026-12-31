import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

const intlMiddleware = createMiddleware(routing);

export default async function proxy(request: Request) {
  const url = new URL(request.url);
  
  if (url.pathname.startsWith('/_next') || 
      url.pathname.startsWith('/api') ||
      /\.[a-z0-9]+$/i.test(url.pathname)) {
    return;
  }
  
  return intlMiddleware(request);
}