import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hrefWithWork, hrefWithoutWork, readWorkLocation } from '../../src/lib/work-url.ts';

test('readWorkLocation reads work and part from a query string', () => {
  assert.deepEqual(readWorkLocation('?work=art-critique&part=audio'), { work: 'art-critique', part: 'audio' });
  assert.deepEqual(readWorkLocation(''), { work: null, part: null });
});

test('hrefWithWork adds work while keeping other params and the hash', () => {
  assert.equal(hrefWithWork('https://x.test/?mode=a#ars', 'dear-venus'), 'https://x.test/?mode=a&work=dear-venus#ars');
});

test('hrefWithWork sets a part, or clears a stale one', () => {
  assert.equal(hrefWithWork('https://x.test/', 'art-critique', 'audio'), 'https://x.test/?work=art-critique&part=audio');
  assert.equal(hrefWithWork('https://x.test/?work=a&part=b', 'c'), 'https://x.test/?work=c');
});

test('hrefWithoutWork strips work and part and leaves a clean URL', () => {
  assert.equal(hrefWithoutWork('https://x.test/?work=a&part=b'), 'https://x.test/');
  assert.equal(hrefWithoutWork('https://x.test/?mode=a&work=b#x'), 'https://x.test/?mode=a#x');
});
