import { test } from 'node:test';
import assert from 'node:assert/strict';
import { alphaOver, contrastRatio, hexToRgb, mixRgb, relativeLuminance, rgbChannels } from '../../src/lib/colour.ts';

test('hexToRgb parses #rrggbb in either case', () => {
  assert.deepEqual(hexToRgb('#ff8000'), [255, 128, 0]);
  assert.deepEqual(hexToRgb('#1B261E'), [27, 38, 30]);
});

test('hexToRgb rejects malformed colours', () => {
  assert.throws(() => hexToRgb('#fff'), /Invalid hex colour/);
});

test('mixRgb blends each channel, rounds, and clamps t', () => {
  assert.deepEqual(mixRgb([0, 0, 0], [255, 255, 255], 0.5), [128, 128, 128]);
  assert.deepEqual(mixRgb([0, 0, 0], [255, 255, 255], -1), [0, 0, 0]);
  assert.deepEqual(mixRgb([0, 0, 0], [255, 255, 255], 2), [255, 255, 255]);
});

test('rgbChannels formats space-separated integers', () => {
  assert.equal(rgbChannels([200, 186.4, 158]), '200 186 158');
});

test('relativeLuminance and contrastRatio match WCAG reference values', () => {
  assert.equal(relativeLuminance([0, 0, 0]), 0);
  assert.equal(relativeLuminance([255, 255, 255]), 1);
  assert.equal(contrastRatio([0, 0, 0], [255, 255, 255]), 21);
  assert.equal(contrastRatio([255, 255, 255], [0, 0, 0]), 21);
  assert.equal(contrastRatio([118, 118, 118], [255, 255, 255]).toFixed(2), '4.54');
});

test('alphaOver composites a translucent foreground', () => {
  assert.deepEqual(alphaOver([255, 255, 255], 0.5, [0, 0, 0]), [128, 128, 128]);
  assert.deepEqual(alphaOver([10, 20, 30], 1, [0, 0, 0]), [10, 20, 30]);
});
