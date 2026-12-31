// eslint-disable-next-line @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-var-requires
const DOMPurify = require('isomorphic-dompurify') as DOMPurifyInstance;

interface DOMPurifyInstance {
  (window?: Window & typeof globalThis): DOMPurifyInstance;
  sanitize: (html: string, config?: DOMPurifyConfig) => string;
  version: string;
  removed: unknown[];
  isSupported: boolean;
  setConfig: (config: DOMPurifyConfig) => void;
  clearConfig: () => void;
  isValidAttribute: (tag: string, attr: string, value: string) => boolean;
  addHook: (hook: string, fn: Function) => void;
  removeHook: (hook: string, fn: Function) => void;
  removeHooks: (hook: string) => void;
  removeAllHooks: () => void;
}

interface DOMPurifyConfig {
  ALLOWED_TAGS?: string[];
  ALLOWED_ATTR?: string[];
  FORBID_TAGS?: string[];
  FORBID_ATTR?: string[];
  KEEP_CONTENT?: boolean;
  RETURN_DOM?: boolean;
  RETURN_DOM_FRAGMENT?: boolean;
}

const ALLOWED_TAGS = [
  'p', 'br', 'strong', 'em', 'u', 'code', 'pre',
  'ul', 'ol', 'li', 'a', 'h1', 'h2', 'h3', 'blockquote',
];

const ALLOWED_ATTRS = ['href', 'target', 'rel', 'class'];

const FORBID_TAGS = ['script', 'iframe', 'object', 'embed', 'form', 'input'];
const FORBID_ATTRS = ['onerror', 'onload', 'onclick', 'onmouseover', 'style', 'on*'];

// eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment
const serverPurify = DOMPurify();

let clientPurify: DOMPurifyInstance | null = null;

function getClientPurify() {
  if (typeof window !== 'undefined' && !clientPurify) {
    // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-assignment
    clientPurify = DOMPurify(window);
  }
  return clientPurify;
}

export function sanitizeHtml(html: string): string {
  if (!html || typeof html !== 'string') return '';

  const purify = typeof window === 'undefined' ? serverPurify : getClientPurify();

  if (!purify) {
    return html
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/on\w+\s*=/gi, 'data-on=')
      .replace(/javascript:/gi, 'blocked:');
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-return
  return purify.sanitize(html, {
    ALLOWED_TAGS,
    ALLOWED_ATTR: ALLOWED_ATTRS,
    FORBID_TAGS,
    FORBID_ATTR: FORBID_ATTRS,
    KEEP_CONTENT: true,
    RETURN_DOM: false,
    RETURN_DOM_FRAGMENT: false,
  });
}

export function sanitizeText(text: string): string {
  if (!text || typeof text !== 'string') return '';

  return text
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, 'blocked:')
    .replace(/on\w+\s*=/gi, 'blocked=')
    .trim();
}