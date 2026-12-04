import { test } from 'node:test';
import assert from 'node:assert/strict';
import { hexToRgb, mixColor, wallAt, type WallStop } from '../../src/lib/wall.ts';

test('hexToRgb parses #rrggbb in either case', () => {
  assert.deepEqual(hexToRgb('#ff8000'), [255, 128, 0]);
  assert.deepEqual(hexToRgb('#1B261E'), [27, 38, 30]);
});

test('hexToRgb rejects malformed colours', () => {
  assert.throws(() => hexToRgb('#fff'), /Invalid hex colour/);
});

test('mixColor blends each channel, rounds, and clamps t', () => {
  assert.equal(mixColor('#000000', '#ffffff', 0.5), 'rgb(128 128 128)');
  assert.equal(mixColor('#000000', '#ffffff', 0), 'rgb(0 0 0)');
  assert.equal(mixColor('#000000', '#ffffff', 2), 'rgb(255 255 255)');
});

const stops: WallStop[] = [
  { y: 100, color: '#000000' },
  { y: 300, color: '#ffffff' },
  { y: 500, color: '#ff0000' },
];

test('wallAt holds the first colour before the first stop', () => {
  assert.equal(wallAt(0, stops), 'rgb(0 0 0)');
});

test('wallAt holds the last colour after the last stop', () => {
  assert.equal(wallAt(900, stops), 'rgb(255 0 0)');
});

test('wallAt eases between the two stops that bracket y', () => {
  assert.equal(wallAt(200, stops), 'rgb(128 128 128)');
  assert.equal(wallAt(300, stops), 'rgb(255 255 255)');
  assert.equal(wallAt(400, stops), 'rgb(255 128 128)');
});

test('wallAt tolerates coincident stops', () => {
  const same: WallStop[] = [{ y: 100, color: '#000000' }, { y: 100, color: '#ffffff' }];
  assert.equal(wallAt(100, same), 'rgb(0 0 0)');
});

test('wallAt requires at least one stop', () => {
  assert.throws(() => wallAt(0, []), /at least one stop/);
});
