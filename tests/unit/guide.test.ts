import { test } from 'node:test';
import assert from 'node:assert/strict';
import { NEAR_PX, nearStop, scrollProgress, stopFraction } from '../../src/lib/guide.ts';

test('scrollProgress is the share of the page scrolled, clamped to 0..1', () => {
  assert.equal(scrollProgress(0, 1000), 0);
  assert.equal(scrollProgress(500, 1000), 0.5);
  assert.equal(scrollProgress(1000, 1000), 1);
  assert.equal(scrollProgress(1200, 1000), 1); // iOS rubber-banding past the end
  assert.equal(scrollProgress(-40, 1000), 0); // and past the top
  assert.equal(scrollProgress(50, 0), 0); // a page that does not scroll
});

test('scrollProgress moves at one steady speed: equal scroll steps make equal marker steps', () => {
  const max = 18_437;
  const steps = Array.from({ length: 50 }, (_, i) => scrollProgress((i + 1) * 300, max) - scrollProgress(i * 300, max));
  for (const step of steps) assert.ok(Math.abs(step - 300 / max) < 1e-12, `step ${step}`);
});

test('stopFraction: where the marker will be once the anchor lands under the nav', () => {
  assert.equal(stopFraction(5060, 60, 10_000), 0.5);
  assert.equal(stopFraction(30, 60, 10_000), 0); // an anchor nearer the top than its margin
  assert.equal(stopFraction(12_000, 60, 10_000), 1); // an anchor the page cannot scroll to the top
});

test('nearStop: true while the marker is within NEAR_PX of a stop, on either side', () => {
  assert.equal(NEAR_PX, 22);
  assert.equal(nearStop(0.25, 0.25, 1000), true);
  assert.equal(nearStop(0.25 + 0.021, 0.25, 1000), true);
  assert.equal(nearStop(0.25 - 0.021, 0.25, 1000), true);
  assert.equal(nearStop(0.25 + 0.023, 0.25, 1000), false);
  assert.equal(nearStop(0.25 - 0.023, 0.25, 1000), false);
  assert.equal(nearStop(0.5, 0.25, 0), false); // a track with no height yet
});
