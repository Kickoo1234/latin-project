/**
 * Site password (Vercel Routing Middleware). Runs on Vercel before every request (pages, scripts, images, content),
 * so nothing is sent to a visitor without the password. `npm run dev` and `npm run preview` do not run it.
 *
 * The password is the SITE_PASSWORD environment variable, set in Vercel → Project → Settings → Environment
 * Variables (see .env.example). The cookie holds an HMAC of a fixed label keyed by the password, never the password
 * itself, so changing SITE_PASSWORD signs everyone out. With SITE_PASSWORD unset the site stays closed.
 */
import { next } from '@vercel/functions';

export const COOKIE = 'ovidius_auth';
export const LOGIN_PATH = '/__login';
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days
const LABEL = 'ovidius-site-v1';

const encoder = new TextEncoder();

async function hmac(key: string, message: string): Promise<Uint8Array> {
  const k = await crypto.subtle.importKey('raw', encoder.encode(key), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return new Uint8Array(await crypto.subtle.sign('HMAC', k, encoder.encode(message)));
}

const hex = (bytes: Uint8Array) => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

/** Equal-length comparison that does not stop at the first difference. */
function sameBytes(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

/** The cookie value that proves the password was given. */
export async function token(password: string): Promise<string> {
  return hex(await hmac(password, LABEL));
}

/** Compares a submitted password with the real one without leaking timing: both are HMACed to equal length first. */
async function passwordMatches(given: string, password: string): Promise<boolean> {
  const salt = crypto.getRandomValues(new Uint8Array(16)).join('.');
  return sameBytes(await hmac(salt, given), await hmac(salt, password));
}

function readCookie(request: Request, name: string): string | undefined {
  for (const part of (request.headers.get('cookie') ?? '').split(';')) {
    const [k, ...v] = part.trim().split('=');
    if (k === name) return v.join('=');
  }
  return undefined;
}

/** Only a same-site path may be the place to return to: never `//host`, `/\host` or a full URL. */
export function safeNext(value: unknown): string {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') || value.startsWith('/\\')) return '/';
  if (value.startsWith(LOGIN_PATH)) return '/';
  return value;
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!);

function page(status: number, nextPath: string, error: boolean): Response {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>OVIDIUS</title>
<style>
  :root { color-scheme: dark; }
  * { box-sizing: border-box; }
  body { margin: 0; min-height: 100svh; display: grid; place-items: center; padding: 2rem;
    background: #0f0a0e; color: #e9dfc9; font-family: 'EB Garamond', 'Iowan Old Style', Georgia, serif; }
  main { width: min(22rem, 100%); text-align: center; }
  h1 { font: 400 clamp(2.2rem, 9vw, 3rem)/1 'Cormorant Garamond', 'Iowan Old Style', Georgia, serif;
    letter-spacing: .3em; margin: 0 0 0 .3em; }
  .rule { height: 1px; background: #b69a64; opacity: .6; margin: 1.4rem auto 1.8rem; width: 6rem; }
  label { display: block; font-size: .8rem; letter-spacing: .25em; text-transform: uppercase; color: #b69a64; margin-bottom: .7rem; }
  input { width: 100%; padding: .7rem .9rem; font: inherit; font-size: 1.05rem; color: #e9dfc9; background: #1a1217;
    border: 1px solid rgb(182 154 100 / .5); border-radius: 2px; text-align: center; }
  button { margin-top: 1rem; padding: .6rem 1.8rem; font: inherit; font-size: .85rem; letter-spacing: .25em;
    text-transform: uppercase; color: #0f0a0e; background: #b69a64; border: 0; border-radius: 2px; cursor: pointer; }
  input:focus-visible, button:focus-visible { outline: 2px solid #e9dfc9; outline-offset: 3px; }
  .error { color: #e9b8a0; margin: 1rem 0 0; }
</style>
</head>
<body>
<main>
  <h1>OVIDIUS</h1>
  <div class="rule"></div>
  <form method="post" action="${LOGIN_PATH}">
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required autofocus${error ? ' aria-describedby="error" aria-invalid="true"' : ''}>
    <input type="hidden" name="next" value="${escapeHtml(nextPath)}">
    <button type="submit">Enter</button>
    ${error ? '<p class="error" id="error" role="alert">That isn’t the password.</p>' : ''}
  </form>
</main>
</body>
</html>`;
  return new Response(html, {
    status,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'no-store',
      'x-robots-tag': 'noindex, nofollow',
    },
  });
}

export default async function middleware(request: Request): Promise<Response> {
  const password = process.env.SITE_PASSWORD;
  if (!password) {
    return new Response('This site is not configured yet.', {
      status: 503,
      headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' },
    });
  }

  const url = new URL(request.url);

  if (url.pathname === LOGIN_PATH && request.method === 'POST') {
    const form = await request.formData().catch(() => null);
    const given = form?.get('password');
    const back = safeNext(form?.get('next'));
    if (typeof given === 'string' && (await passwordMatches(given, password))) {
      return new Response(null, {
        status: 303,
        headers: {
          location: back,
          'cache-control': 'no-store',
          'set-cookie': `${COOKIE}=${await token(password)}; Path=/; Max-Age=${MAX_AGE}; HttpOnly; Secure; SameSite=Lax`,
        },
      });
    }
    return page(401, back, true);
  }

  const cookie = readCookie(request, COOKIE);
  if (cookie && sameBytes(encoder.encode(cookie), encoder.encode(await token(password)))) return next();

  return page(401, safeNext(url.pathname === LOGIN_PATH ? '/' : url.pathname + url.search), false);
}
