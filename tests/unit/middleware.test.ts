import { afterEach, beforeEach, test } from 'node:test';
import assert from 'node:assert/strict';
import middleware, { basicPassword } from '../../middleware.ts';

const SITE = 'https://ovidius.example';
const PASSWORD = 'laurel and lyre';

const passedThrough = (res: Response) => res.headers.get('x-middleware-next') === '1';
const basic = (user: string, pass: string) => `Basic ${Buffer.from(`${user}:${pass}`, 'utf8').toString('base64')}`;
const get = (path: string, authorization?: string) =>
  new Request(`${SITE}${path}`, authorization ? { headers: { authorization } } : undefined);

let saved: string | undefined;
beforeEach(() => {
  saved = process.env.SITE_PASSWORD;
  process.env.SITE_PASSWORD = PASSWORD;
});
afterEach(() => {
  if (saved === undefined) delete process.env.SITE_PASSWORD;
  else process.env.SITE_PASSWORD = saved;
});

test('without credentials, every path gets the browser prompt and a blank page (401, not cached, not indexed)', async () => {
  for (const path of ['/', '/?work=context-essay', '/assets/index.js', '/art/thisbe.jpg', '/no-such-file']) {
    const res = await middleware(get(path));
    assert.equal(res.status, 401, path);
    assert.equal(passedThrough(res), false, path);
    assert.match(res.headers.get('www-authenticate') ?? '', /^Basic realm="Private", charset="UTF-8"$/);
    assert.equal(res.headers.get('cache-control'), 'no-store');
    assert.match(res.headers.get('x-robots-tag') ?? '', /noindex/);
    const body = await res.text();
    assert.ok(!/OVIDIUS|Ovid|<title|<script|<link|<img/i.test(body), 'the blank page says and loads nothing');
  }
});

test('the right password lets the request through, whatever the username', async () => {
  for (const user of ['', 'guest', 'Ovid']) {
    const res = await middleware(get('/art/thisbe.jpg', basic(user, PASSWORD)));
    assert.equal(passedThrough(res), true, JSON.stringify(user));
  }
});

test('a wrong password gets the prompt again', async () => {
  for (const wrong of ['', 'laurel', `${PASSWORD} `, PASSWORD.toUpperCase()]) {
    const res = await middleware(get('/', basic('guest', wrong)));
    assert.equal(res.status, 401, JSON.stringify(wrong));
    assert.equal(passedThrough(res), false);
    assert.ok(res.headers.get('www-authenticate'));
  }
});

test('malformed or non-Basic credentials are refused', async () => {
  for (const header of ['Basic', 'Basic !!!', `Bearer ${PASSWORD}`, `Basic ${Buffer.from(PASSWORD).toString('base64')}`, PASSWORD]) {
    const res = await middleware(get('/', header));
    assert.equal(res.status, 401, header);
  }
});

test('a password with a colon or non-ASCII letters works', async () => {
  process.env.SITE_PASSWORD = 'arma: virumque — cano';
  assert.equal(passedThrough(await middleware(get('/', basic('', 'arma: virumque — cano')))), true);
});

test('with SITE_PASSWORD unset the site stays closed, even to a once-valid password', async () => {
  delete process.env.SITE_PASSWORD;
  for (const req of [get('/'), get('/', basic('', PASSWORD)), get('/', basic('', ''))]) {
    const res = await middleware(req);
    assert.equal(res.status, 503);
    assert.equal(passedThrough(res), false);
    assert.equal(res.headers.get('www-authenticate'), null);
  }
});

test('basicPassword reads only the password part', () => {
  assert.equal(basicPassword(basic('guest', 'a:b')), 'a:b');
  assert.equal(basicPassword(`basic ${Buffer.from(':p').toString('base64')}`), 'p');
  assert.equal(basicPassword(null), undefined);
  assert.equal(basicPassword(`Basic ${Buffer.from([0xff, 0x3a, 0x41]).toString('base64')}`), undefined);
});
