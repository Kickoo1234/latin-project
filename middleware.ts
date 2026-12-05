/**
 * Site password (Vercel Routing Middleware). Runs on Vercel before every request (pages, scripts, images, content),
 * so nothing is sent to a visitor without the password. `npm run dev` and `npm run preview` do not run it.
 *
 * It uses the browser's own sign-in prompt (HTTP Basic auth): any username, and the password is the SITE_PASSWORD
 * environment variable, set in Vercel → Project → Settings → Environment Variables (see .env.example). Without the
 * right password the response is a blank page. With SITE_PASSWORD unset the site stays closed.
 */
import { next } from '@vercel/functions';

const encoder = new TextEncoder();

async function hmac(key: Uint8Array<ArrayBuffer>, message: string): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, encoder.encode(message)));
}

/** Compares a submitted password with the real one without leaking timing: both are HMACed to equal length first. */
async function passwordMatches(given: string, password: string): Promise<boolean> {
  const salt = crypto.getRandomValues(new Uint8Array(32));
  const [a, b] = await Promise.all([hmac(salt, given), hmac(salt, password)]);
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** The password from an `Authorization: Basic …` header (the username is ignored), or undefined. */
export function basicPassword(header: string | null): string | undefined {
  const match = /^Basic\s+([A-Za-z0-9+/=]+)\s*$/i.exec(header ?? '');
  if (!match) return undefined;
  try {
    const bytes = Uint8Array.from(atob(match[1]), (c) => c.charCodeAt(0));
    const decoded = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    const colon = decoded.indexOf(':');
    return colon === -1 ? undefined : decoded.slice(colon + 1);
  } catch {
    return undefined;
  }
}

const closed = (status: number, extra: Record<string, string> = {}) =>
  new Response('<!doctype html><meta name="robots" content="noindex, nofollow"><body style="margin:0;background:#0f0a0e">', {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
      ...extra,
    },
  });

export default async function middleware(request: Request): Promise<Response> {
  const password = process.env.SITE_PASSWORD;
  if (!password) return closed(503);

  const given = basicPassword(request.headers.get('authorization'));
  if (given !== undefined && (await passwordMatches(given, password))) return next();

  return closed(401, { 'www-authenticate': 'Basic realm="Private", charset="UTF-8"' });
}
