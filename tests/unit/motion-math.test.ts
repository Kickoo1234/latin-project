import { test } from 'node:test';
import assert from 'node:assert/strict';
import { REST_FRAME, clamp, heroFrame, lerp, sceneFrame, smoothstep } from '../../src/lib/motion-math.ts';

const near = (actual: number, expected: number, eps = 1e-9) =>
  assert.ok(Math.abs(actual - expected) < eps, `${actual} is not ≈ ${expected}`);

test('clamp bounds a value to [lo, hi], default [0, 1]', () => {
  assert.equal(clamp(-1), 0);
  assert.equal(clamp(2), 1);
  assert.equal(clamp(0.4), 0.4);
  assert.equal(clamp(5, 0, 10), 5);
});

test('smoothstep is 0 at 0, 0.5 at 0.5, 1 at 1, and clamps outside [0, 1]', () => {
  assert.equal(smoothstep(0), 0);
  near(smoothstep(0.5), 0.5);
  assert.equal(smoothstep(1), 1);
  assert.equal(smoothstep(-3), 0);
  assert.equal(smoothstep(3), 1);
});

test('lerp interpolates linearly', () => {
  assert.equal(lerp(2, 4, 0), 2);
  assert.equal(lerp(2, 4, 1), 4);
  assert.equal(lerp(2, 4, 0.5), 3);
});

test('sceneFrame before entering: zoomed into the detail, dark, text hidden, not settled', () => {
  const f = sceneFrame(0, 1.5);
  assert.equal(f.scale, 1.5);
  near(f.light, 0.08);
  assert.equal(f.textT, 0);
  assert.equal(f.settled, false);
});

test('sceneFrame at the centre of its journey: whole, lit, revealed, settled, no offsets', () => {
  const f = sceneFrame(0.5, 1.5);
  assert.equal(f.scale, 1);
  assert.equal(f.light, 1);
  assert.equal(f.textT, 1);
  assert.equal(f.settled, true);
  assert.equal(f.farVh, 0);
  assert.equal(f.nearVh, 0);
  assert.equal(f.driftVh, 0);
});

test('sceneFrame partway in: still zooming and not settled', () => {
  const f = sceneFrame(0.2, 1.5);
  assert.ok(f.scale > 1 && f.scale < 1.5, `scale ${f.scale}`);
  assert.equal(f.settled, false);
});

test('sceneFrame while leaving: whole but dimmed and no longer settled', () => {
  const f = sceneFrame(0.95, 1.5);
  assert.equal(f.scale, 1);
  assert.ok(f.light < 0.6, `light ${f.light}`);
  assert.equal(f.settled, false);
});

test('sceneFrame parallax offsets: far layer lags, text leads, painting drifts', () => {
  const f = sceneFrame(1, 1);
  assert.equal(f.farVh, 40);
  assert.equal(f.nearVh, -10);
  assert.equal(f.driftVh, 5);
});

test('REST_FRAME is the reduced-motion state', () => {
  assert.deepEqual(REST_FRAME, { scale: 1, light: 1, textT: 1, farVh: 0, nearVh: 0, driftVh: 0, settled: true });
});

test('heroFrame lifts and fades the hero as the first viewport scrolls away', () => {
  assert.deepEqual(heroFrame(0), { liftVh: 0, opacity: 1 });
  const half = heroFrame(0.5);
  near(half.liftVh, -9);
  near(half.opacity, 0.35);
  assert.deepEqual(heroFrame(2), { liftVh: -18, opacity: 0 });
});
