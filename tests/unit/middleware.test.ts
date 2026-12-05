import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import middleware, { COOKIE, LOGIN_PATH, safeNext, token } from '../../middleware.ts';

const SITE = 'https://ovidius.example';
const PASSWORD = 'laurel and lyre';

const passedThrough = (res: Response) => res.headers.get('x-middleware-next') === '1';

function login(password: string, next = '/') {
  return new Request(`${SITE}${LOGIN_PATH}`, {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ password, next }).toString(),
  });
}

let saved: string | undefined;
beforeEach(() => {
  saved = process.env.SITE_PASSWORD;
  process.env.SITE_PASSWORD = PASSWORD;
});
afterEach(() => {
  if (saved === undefined) delete process.env.SITE_PASSWORD;
  else process.env.SITE_PASSWORD = saved;
});

test('without a cookie, every path gets the password page (401, not cached, not indexed)', async () => {
  for (const path of ['/', '/?work=context-essay', '/assets/index.js', '/art/thisbe.jpg']) {
    const res = await middleware(new Request(`${SITE}${path}`));
    assert.equal(res.status, 401, path);
    assert.equal(passedThrough(res), false, path);
    assert.match(res.headers.get('content-type') ?? '', /text\/html/);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.match(res.headers.get('x-robots-tag') ?? '', /noindex/);
    const html = await res.text();
    assert.match(html, /<form method="post" action="\/__login">/);
    assert.ok(!html.includes(PASSWORD), 'the page never contains the password');
  }
});

test('the password page remembers where the visitor was going', async () => {
  const html = await (await middleware(new Request(`${SITE}/?work=context-essay&x=1`))).text();
  assert.match(html, /name="next" value="\/\?work=context-essay&amp;x=1"/);
});

test('the right password sets an HttpOnly, Secure cookie and returns to the page asked for', async () => {
  const res = await middleware(login(PASSWORD, '/?work=context-essay'));
  assert.equal(res.status, 303);
  assert.equal(res.headers.get('location'), '/?work=context-essay');
  const cookie = res.headers.get('set-cookie') ?? '';
  assert.match(cookie, new RegExp(`^${COOKIE}=[0-9a-f]{64};`));
  for (const flag of ['Path=/', 'HttpOnly', 'Secure', 'SameSite=Lax', 'Max-Age=2592000']) assert.ok(cookie.includes(flag), flag);
  assert.ok(!cookie.includes(PASSWORD), 'the cookie never contains the password');
});

test('a wrong password shows the page again with an error, and sets no cookie', async () => {
  for (const wrong of ['', 'laurel', `${PASSWORD} `, PASSWORD.toUpperCase()]) {
    const res = await middleware(login(wrong));
    assert.equal(res.status, 401, JSON.stringify(wrong));
    assert.equal(res.headers.get('set-cookie'), null);
    assert.match(await res.text(), /That isn’t the password/);
  }
});

test('a valid cookie lets the request through', async () => {
  const res = await middleware(new Request(`${SITE}/art/thisbe.jpg`, { headers: { cookie: `a=1; ${COOKIE}=${await token(PASSWORD)}` } }));
  assert.equal(passedThrough(res), true);
});

test('a forged or stale cookie does not', async () => {
  for (const value of ['', '1', 'a'.repeat(64), await token('old password')]) {
    const res = await middleware(new Request(`${SITE}/`, { headers: { cookie: `${COOKIE}=${value}` } }));
    assert.equal(res.status, 401, value);
  }
});

test('with SITE_PASSWORD unset the site stays closed', async () => {
  delete process.env.SITE_PASSWORD;
  const valid = await token(PASSWORD);
  for (const req of [new Request(`${SITE}/`), new Request(`${SITE}/`, { headers: { cookie: `${COOKIE}=${valid}` } }), login('')]) {
    const res = await middleware(req);
    assert.equal(res.status, 503);
    assert.equal(passedThrough(res), false);
  }
});

test('the return path is always on this site', () => {
  assert.equal(safeNext('/?work=a'), '/?work=a');
  assert.equal(safeNext('/#bibliotheca'), '/#bibliotheca');
  for (const bad of ['//evil.example', '/\\evil.example', 'https://evil.example', 'evil', '', LOGIN_PATH, undefined, null]) {
    assert.equal(safeNext(bad), '/', String(bad));
  }
});

test('a GET of the login path shows the page and returns home afterwards', async () => {
  const html = await (await middleware(new Request(`${SITE}${LOGIN_PATH}`))).text();
  assert.match(html, /name="next" value="\/"/);
});
