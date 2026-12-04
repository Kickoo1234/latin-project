import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alphaOver, contrastRatio, hexToRgb, rgbChannels, type Hex } from '../../src/lib/colour.ts';
import {
  AA,
  BAND_END_SVH,
  BAND_START_SVH,
  BRASS,
  BRASS_DAY,
  INK,
  MARBLE,
  NAV_LINK_ALPHA,
  REST_GEOMETRY,
  TONES,
  WALL,
  dayAt,
  daylightVars,
  hourAt,
  navTone,
  toneFor,
  wallAt,
  wallBand,
  wallColor,
  type DayRegion,
} from '../../src/lib/daylight.ts';

const ROOM_DAYS = [0, 0.5, 1] as const;

test('wallColor hits the three walls exactly at noon, dusk and night', () => {
  assert.deepEqual(wallColor(0), WALL.noon);
  assert.deepEqual(wallColor(0.5), WALL.dusk);
  assert.deepEqual(wallColor(1), WALL.night);
});

test('toneFor: noon is the day tone; dusk and night are the night tone', () => {
  assert.equal(toneFor(0), 'day');
  assert.equal(toneFor(0.5), 'night');
  assert.equal(toneFor(1), 'night');
});

test('every text role meets AA on its own room wall', () => {
  for (const day of ROOM_DAYS) {
    const wall = wallColor(day);
    const tone = TONES[toneFor(day)];
    const roles = {
      fg: tone.fg,
      dim: alphaOver(tone.fg, tone.dim, wall),
      accent: tone.accent,
    };
    for (const [role, colour] of Object.entries(roles)) {
      const ratio = contrastRatio(colour, wall);
      assert.ok(ratio >= AA, `day ${day} ${role}: ${ratio.toFixed(2)} < ${AA}`);
    }
  }
});

test('the nav links meet AA over their backdrop at every point in the day', () => {
  for (let i = 0; i <= 100; i++) {
    const { bg, tone } = navTone(wallColor(i / 100));
    const link = alphaOver(TONES[tone].fg, NAV_LINK_ALPHA, bg);
    const ratio = contrastRatio(link, bg);
    assert.ok(ratio >= AA, `day ${i / 100}: ${ratio.toFixed(2)}`);
  }
});

test('navTone keeps the wall untouched wherever the wall already passes', () => {
  assert.deepEqual(navTone(WALL.noon), { bg: WALL.noon, tone: 'day' });
  assert.deepEqual(navTone(WALL.night), { bg: WALL.night, tone: 'night' });
});

test('the CSS tokens match the colours the contrast tests check', () => {
  const css = readFileSync(new URL('../../src/styles/tokens.css', import.meta.url), 'utf8');
  const token = (name: string) => {
    const match = new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, 'i').exec(css);
    assert.ok(match, `--${name} missing from tokens.css`);
    return hexToRgb(match[1] as Hex);
  };
  assert.deepEqual(token('wall-noon'), WALL.noon);
  assert.deepEqual(token('wall-night'), WALL.night);
  assert.deepEqual(token('ink'), INK);
  assert.deepEqual(token('marble'), MARBLE);
  assert.deepEqual(token('brass'), BRASS);
  assert.deepEqual(token('ink-brass-day'), BRASS_DAY);
});

const readSrc = (path: string) => readFileSync(new URL(`../../${path}`, import.meta.url), 'utf8');

/** The alpha a token declares: either `rgb(r g b / a)` or `color-mix(in srgb, <colour> P%, transparent)`. */
function alphaOf(value: string): number {
  const mix = /^color-mix\(\s*in srgb\s*,\s*[^,]+?\s+([\d.]+)%\s*,\s*transparent\s*\)$/.exec(value);
  if (mix) return Number(mix[1]) / 100;
  const rgb = /^rgb\(\s*\d+\s+\d+\s+\d+\s*\/\s*([\d.]+)\s*\)$/.exec(value);
  assert.ok(rgb, `cannot read an alpha from "${value}"`);
  return Number(rgb[1]);
}

const escapeRe = (text: string) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The value of `--name` declared inside the first rule whose selector is `selector`. */
function declared(css: string, selector: string, name: string): string {
  const rule = new RegExp(`${escapeRe(selector)}\\s*\\{([^}]*)\\}`).exec(css);
  assert.ok(rule, `${selector} rule missing`);
  const decl = new RegExp(`--${name}:\\s*([^;]+);`).exec(rule[1]);
  assert.ok(decl, `--${name} missing from ${selector}`);
  return decl[1].trim();
}

test('the CSS dim alphas match TONES: --marble-dim (night) and [data-tone=day] --fg-dim', () => {
  const css = readSrc('src/styles/tokens.css');
  assert.equal(alphaOf(declared(css, ':root', 'marble-dim')), TONES.night.dim);
  assert.equal(alphaOf(declared(css, "[data-tone='day']", 'fg-dim')), TONES.day.dim);
  assert.equal(declared(css, ':root', 'fg-dim'), 'var(--marble-dim)');
});

test('the CSS channel token --wall-noon-ch matches WALL.noon', () => {
  const css = readSrc('src/styles/tokens.css');
  assert.equal(declared(css, ':root', 'wall-noon-ch').replace(/\s*\/\*.*$/, ''), rgbChannels(WALL.noon));
});

test('the nav links are drawn at NAV_LINK_ALPHA', () => {
  const css = readSrc('src/sections/Nav.module.css');
  const rule = /\.links a\s*\{([^}]*)\}/.exec(css);
  assert.ok(rule, '.links a rule missing');
  const opacity = /opacity:\s*([\d.]+)/.exec(rule[1]);
  assert.ok(opacity, '.links a has no opacity');
  assert.equal(Number(opacity[1]), NAV_LINK_ALPHA);
});

test('wallBand fades the room colour in between 6svh and 16svh', () => {
  assert.equal(
    wallBand([70, 38, 22]),
    'linear-gradient(to bottom, rgb(70 38 22 / 0) 6svh, rgb(70 38 22 / 0.156) 8.5svh, ' +
      'rgb(70 38 22 / 0.5) 11svh, rgb(70 38 22 / 0.844) 13.5svh, rgb(70 38 22 / 1) 16svh)',
  );
});

const regions: DayRegion[] = [
  { top: 0, height: 1000, day: 0 }, // centre 500
  { top: 1000, height: 1000, day: 0 }, // centre 1500
  { top: 1840, height: 1000, day: 0.5 }, // centre 2340
  { top: 2680, height: 1000, day: 1 }, // centre 3180
];

test('dayAt holds noon until the first room centre and night after the last', () => {
  assert.equal(dayAt(0, regions), 0);
  assert.equal(dayAt(1500, regions), 0);
  assert.equal(dayAt(5000, regions), 1);
  assert.equal(dayAt(100, []), 0);
});

test('dayAt eases between the centres that bracket y', () => {
  assert.equal(dayAt(2340, regions), 0.5);
  assert.equal(dayAt((2340 + 3180) / 2, regions), 0.75);
  const a = dayAt(1600, regions);
  const b = dayAt(1700, regions);
  assert.ok(a > 0 && a < b && b < 0.5);
});

test('wallAt mirrors the CSS bands: constant inside a room, eased across each band', () => {
  const svh = 10; // 1svh = 10px
  assert.deepEqual(wallAt(500, regions, svh), WALL.noon);
  assert.deepEqual(wallAt(1840 + 60, regions, svh), WALL.noon); // band start of room II
  assert.deepEqual(wallAt(1840 + 160, regions, svh), WALL.dusk); // band end of room II
  assert.deepEqual(wallAt(2600, regions, svh), WALL.dusk);
  assert.deepEqual(wallAt(2680 + 160, regions, svh), WALL.night);
  const mid = wallAt(1840 + 110, regions, svh);
  assert.ok(mid[0] < WALL.noon[0] && mid[0] > WALL.dusk[0]);
});

test('hourAt names the Roman hour, matched to the room kickers', () => {
  assert.deepEqual(hourAt(0), { latin: 'HORA SEXTA', english: 'noon' });
  assert.equal(hourAt(0.19).latin, 'HORA SEXTA');
  assert.equal(hourAt(0.2).latin, 'HORA NONA');
  assert.equal(hourAt(0.5).latin, 'VESPER');
  assert.equal(hourAt(0.75).latin, 'PRIMA VIGILIA');
  assert.deepEqual(hourAt(1), { latin: 'PRIMA VIGILIA', english: 'first watch' });
});

test('daylightVars at noon: noon colonnade only, lamp off, sun at the top of the dial', () => {
  const v = daylightVars(0, false);
  assert.equal(v['--day'], '0');
  assert.equal(v['--col-noon'], '0.4');
  assert.equal(v['--col-dusk'], '0');
  assert.equal(v['--col-night'], '0');
  assert.equal(v['--lamp'], '0');
  assert.equal(v['--dial-x'], '0');
  assert.equal(v['--dial-y'], '0');
  assert.equal(v['--sun'], '1');
  assert.equal(v['--moon'], '0');
  assert.equal(v['--col-y'], '52%');
  assert.equal(v['--col-skew'], '8deg');
  assert.equal(v['--cast-x'], '1.5rem');
  assert.equal(v['--cast-y'], '1.25rem');
});

test('daylightVars at dusk: dusk colonnade at full strength, leaning and high', () => {
  const v = daylightVars(0.5, false);
  assert.equal(v['--col-dusk'], '0.44');
  assert.equal(v['--col-noon'], '0');
  assert.equal(v['--col-night'], '0');
  assert.equal(v['--col-skew'], '38deg');
  assert.equal(v['--col-y'], '4%');
  assert.equal(v['--cast-x'], '6rem');
  assert.equal(v['--cast-y'], '1rem');
});

test('daylightVars at night: moonlight, lamp on, crescent moon at the horizon', () => {
  const v = daylightVars(1, false);
  assert.equal(v['--col-night'], '0.11');
  assert.equal(v['--col-dusk'], '0');
  assert.equal(v['--lamp'], '1');
  assert.equal(v['--moon'], '1');
  assert.equal(v['--sun'], '0');
  assert.equal(v['--dial-x'], '16');
  assert.equal(v['--dial-y'], '16');
  assert.equal(v['--cast-x'], '0rem');
  assert.equal(v['--cast-y'], '2rem');
});

test('daylightVars under reduced motion: geometry at rest, colour and lamp still follow the day', () => {
  for (const day of [0, 0.3, 0.5, 0.9, 1]) {
    const v = daylightVars(day, true);
    for (const [key, value] of Object.entries(REST_GEOMETRY)) assert.equal(v[key], value);
  }
  assert.equal(REST_GEOMETRY['--cast-y'], daylightVars(0, false)['--cast-y']);
  assert.equal(daylightVars(1, true)['--lamp'], '1');
  assert.equal(daylightVars(0.5, true)['--col-dusk'], '0.44');
});

test('daylightVars layer strengths never exceed the strongest stripe', () => {
  for (let i = 0; i <= 100; i++) {
    const v = daylightVars(i / 100, false);
    const total = Number(v['--col-noon']) + Number(v['--col-dusk']) + Number(v['--col-night']);
    assert.ok(total <= 0.4401, `day ${i / 100}: ${total}`);
  }
});

test('the colonnade wall mask uses the same band as wallBand', () => {
  const css = readSrc('src/gallery/Colonnade.module.css');
  const m = css.match(/\.wall\s*\{[^}]*?mask-image:\s*linear-gradient\(\s*transparent\s+([\d.]+)svh\s*,\s*#000\s+([\d.]+)svh\s*\)/);
  assert.ok(m, 'the .wall mask stops are no longer "transparent Nsvh, #000 Msvh"');
  assert.equal(Number(m[1]), BAND_START_SVH);
  assert.equal(Number(m[2]), BAND_END_SVH);
});
