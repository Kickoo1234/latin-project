import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { alphaOver, contrastRatio, hexToRgb, mixRgb, relativeLuminance, rgbChannels, type Hex, type Rgb } from '../../src/lib/colour.ts';
import {
  AA,
  BRASS,
  BRASS_DAY,
  BRONZE,
  INK,
  MARBLE,
  NAV_LINK_ALPHA,
  PLACARD_DIM_FROM,
  PLACARD_DIM_TO,
  PLAIN_TO,
  REST_GEOMETRY,
  TEXT_FLOOR,
  TONES,
  WALL,
  dayFromScroll,
  daylightVars,
  hourAt,
  navTone,
  placardColor,
  plainFor,
  toneFor,
  wallColor,
} from '../../src/lib/daylight.ts';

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
  assert.deepEqual(token('wall-dusk'), WALL.dusk);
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

test('hourAt names the Roman hour, matched to the room kickers', () => {
  assert.deepEqual(hourAt(0), { latin: 'HORA SEXTA', english: 'noon' });
  assert.equal(hourAt(0.19).latin, 'HORA SEXTA');
  assert.equal(hourAt(0.2).latin, 'HORA NONA');
  assert.equal(hourAt(0.5).latin, 'VESPER');
  assert.equal(hourAt(0.75).latin, 'PRIMA VIGILIA');
  assert.deepEqual(hourAt(1), { latin: 'PRIMA VIGILIA', english: 'first watch' });
});

test('daylightVars at noon: noon colonnade only, lamp off, the sun showing', () => {
  const v = daylightVars(0, false);
  assert.equal(v['--day'], '0');
  assert.equal(v['--col-noon'], '0.4');
  assert.equal(v['--col-dusk'], '0');
  assert.equal(v['--col-night'], '0');
  assert.equal(v['--lamp'], '0');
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

test('daylightVars at night: moonlight, lamp on, the moon showing', () => {
  const v = daylightVars(1, false);
  assert.equal(v['--col-night'], '0.11');
  assert.equal(v['--col-dusk'], '0');
  assert.equal(v['--lamp'], '1');
  assert.equal(v['--moon'], '1');
  assert.equal(v['--sun'], '0');
  assert.equal(v['--cast-x'], '0rem');
  assert.equal(v['--cast-y'], '2rem');
});

test('daylightVars no longer writes the old dial (the scroll guide replaced it)', () => {
  for (const day of [0, 0.5, 1]) {
    for (const key of Object.keys(daylightVars(day, false))) assert.ok(!key.startsWith('--dial'), key);
  }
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

test('dayFromScroll: noon until start, dusk at mid, night from end', () => {
  const span = { start: 1000, mid: 2000, end: 4000 };
  assert.equal(dayFromScroll(0, span), 0);
  assert.equal(dayFromScroll(1000, span), 0);
  assert.equal(dayFromScroll(1500, span), 0.25);
  assert.equal(dayFromScroll(2000, span), 0.5);
  assert.equal(dayFromScroll(3000, span), 0.75);
  assert.equal(dayFromScroll(4000, span), 1);
  assert.equal(dayFromScroll(9000, span), 1);
});

test('dayFromScroll never rests between start and end: each half moves at one steady rate', () => {
  const span = { start: 900, mid: 1660, end: 2718 };
  const step = 20;
  for (const [from, to] of [
    [span.start, span.mid],
    [span.mid, span.end],
  ]) {
    const rate = dayFromScroll(from + step, span) - dayFromScroll(from, span);
    assert.ok(rate > 0, `no movement after ${from}`);
    for (let top = from; top + step <= to; top += step) {
      const delta = dayFromScroll(top + step, span) - dayFromScroll(top, span);
      assert.ok(Math.abs(delta - rate) < 1e-9, `at ${top}: ${delta} vs ${rate}`);
    }
  }
});

test('dayFromScroll on a page too short to scroll is a step, never NaN', () => {
  const span = { start: 100, mid: 100, end: 100 };
  assert.equal(dayFromScroll(99, span), 0);
  assert.equal(dayFromScroll(100, span), 0);
  assert.equal(dayFromScroll(101, span), 1);
});

test('plainFor: plain from noon until PLAIN_TO (exclusive)', () => {
  assert.equal(plainFor(0), true);
  assert.equal(plainFor(0.25), true);
  assert.equal(plainFor(0.4399), true);
  assert.equal(plainFor(PLAIN_TO), false);
  assert.equal(plainFor(0.5), false);
  assert.equal(plainFor(1), false);
});

/** Every text role as drawn at this point of the day, on a background: the placard's face, or the bare wall. */
function roleContrasts(day: number, bg: Rgb): Record<string, number> {
  const tone = TONES[toneFor(day)];
  const plain = plainFor(day);
  const dim = plain ? tone.fg : alphaOver(tone.fg, tone.dim, bg);
  const accent = plain ? tone.fg : tone.accent;
  return { fg: contrastRatio(tone.fg, bg), dim: contrastRatio(dim, bg), accent: contrastRatio(accent, bg) };
}

test('on the placard, every text role meets AA at every point of the day outside its dip [0.23, 0.26]', () => {
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    if (day >= 0.23 && day <= 0.26) continue;
    for (const [role, ratio] of Object.entries(roleContrasts(day, placardColor(day)))) {
      assert.ok(ratio >= AA, `day ${day} ${role}: ${ratio.toFixed(2)} < ${AA}`);
    }
  }
});

test('on the placard, no text role ever drops below 3.29, even in the dip', () => {
  let min = Infinity;
  for (let i = 0; i <= 1000; i++) {
    for (const ratio of Object.values(roleContrasts(i / 1000, placardColor(i / 1000)))) min = Math.min(min, ratio);
  }
  assert.ok(min >= TEXT_FLOOR, `minimum ${min.toFixed(3)}`);
  // Measured while planning: 3.294, at day 0.249, where the day tone gives way to the night tone.
  assert.ok(min >= 3.29, `minimum ${min.toFixed(3)}`);
});

test('on the bare wall (the scroll guide labels), every text role meets AA outside the dip [0.2, 0.29)', () => {
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    if (day >= 0.2 && day < 0.29) continue;
    for (const [role, ratio] of Object.entries(roleContrasts(day, wallColor(day)))) {
      assert.ok(ratio >= AA, `day ${day} ${role}: ${ratio.toFixed(2)} < ${AA}`);
    }
  }
});

test('on the bare wall, no text role ever drops below TEXT_FLOOR, even in the dip', () => {
  for (let i = 0; i <= 1000; i++) {
    for (const [role, ratio] of Object.entries(roleContrasts(i / 1000, wallColor(i / 1000)))) {
      assert.ok(ratio >= TEXT_FLOOR, `day ${i / 1000} ${role}: ${ratio.toFixed(2)} < ${TEXT_FLOOR}`);
    }
  }
});

/** The focus ring as tokens.css resolves --focus in a room: --fg (the tone's text colour) while plain (day < PLAIN_TO), then the tone's accent.
 *  The day tone ends at 0.25, well inside the plain window, so in a room only the night tone's brass ever reaches the accent branch
 *  (brass-day shows only on the cover, which is not in a room and is not measured here). */
function focusColour(day: number) {
  const tone = TONES[toneFor(day)];
  return plainFor(day) ? tone.fg : tone.accent;
}

test('--focus resolves to the tone accent (brass / brass-day), or --fg while plain', () => {
  const css = readSrc('src/styles/tokens.css');
  assert.equal(declared(css, ':root', 'focus'), 'var(--brass)');
  assert.equal(declared(css, "[data-tone='day']", 'focus'), 'var(--ink-brass-day)');
  assert.equal(declared(css, '[data-plain]', 'focus'), 'var(--fg)');
  assert.deepEqual(TONES.night.accent, BRASS);
  assert.deepEqual(TONES.day.accent, BRASS_DAY);
});

test('the focus ring stays above 3:1 against the wall at every point of the day (WCAG 2.2 non-text)', () => {
  let min = Infinity;
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    const ratio = contrastRatio(focusColour(day), wallColor(day));
    min = Math.min(min, ratio);
    assert.ok(ratio >= 3, `day ${day}: focus ring ${ratio.toFixed(2)} < 3`);
  }
  // The reviewer measured a minimum of 3.36 (at day 0.249, where the day tone gives way to the night tone).
  assert.ok(min >= 3.3, `minimum ${min.toFixed(2)}`);
});

test('the focus ring stays above 3:1 on the placard at every point of the day (the legend buttons sit on it)', () => {
  let min = Infinity;
  for (let i = 0; i <= 1000; i++) {
    const day = i / 1000;
    const ratio = contrastRatio(focusColour(day), placardColor(day));
    min = Math.min(min, ratio);
    assert.ok(ratio >= 3, `day ${day}: focus ring ${ratio.toFixed(2)} < 3`);
  }
  assert.ok(min >= 3.29, `minimum ${min.toFixed(3)}`);
});

test('placardColor: sunlit bronze until the light leaves, dusk bronze from PLACARD_DIM_TO, night bronze at night', () => {
  assert.deepEqual(placardColor(0), BRONZE.noon);
  assert.deepEqual(placardColor(PLACARD_DIM_FROM), BRONZE.noon);
  assert.deepEqual(placardColor(PLACARD_DIM_TO), BRONZE.dusk);
  assert.deepEqual(placardColor(0.5), BRONZE.dusk);
  assert.deepEqual(placardColor(1), BRONZE.night);
  assert.equal(PLACARD_DIM_FROM, 0.2);
  assert.equal(PLACARD_DIM_TO, 0.32);
});

test('placardColor only ever darkens as the day goes on', () => {
  let last = Infinity;
  for (let i = 0; i <= 1000; i++) {
    const l = relativeLuminance(placardColor(i / 1000));
    assert.ok(l <= last + 1e-12, `day ${i / 1000}: ${l} > ${last}`);
    last = l;
  }
});

test('daylightVars writes the placard face as --placard, with or without reduced motion', () => {
  for (let i = 0; i <= 100; i++) {
    const day = i / 100;
    assert.equal(daylightVars(day, false)['--placard'], rgbChannels(placardColor(day)));
    assert.equal(daylightVars(day, true)['--placard'], rgbChannels(placardColor(day)));
  }
});

test('the bronze tokens match BRONZE, and --bronze-noon-ch is the noon face as channels', () => {
  const css = readSrc('src/styles/tokens.css');
  assert.deepEqual(hexToRgb(declared(css, ':root', 'bronze-noon') as Hex), BRONZE.noon);
  assert.deepEqual(hexToRgb(declared(css, ':root', 'bronze-dusk') as Hex), BRONZE.dusk);
  assert.deepEqual(hexToRgb(declared(css, ':root', 'bronze-night') as Hex), BRONZE.night);
  assert.equal(declared(css, ':root', 'bronze-noon-ch').replace(/\s*\/\*.*$/, ''), rgbChannels(BRONZE.noon));
  assert.deepEqual(BRONZE, { noon: [180, 152, 104], dusk: [66, 38, 20], night: [42, 23, 12] });
});

test('the wall crossfade paints wallColor', () => {
  for (let i = 0; i <= 100; i++) {
    const day = i / 100;
    const v = daylightVars(day, false);
    const painted = mixRgb(mixRgb(WALL.noon, WALL.dusk, Number(v['--wall-dusk-o'])), WALL.night, Number(v['--wall-night-o']));
    const want = wallColor(day);
    for (let c = 0; c < 3; c++) assert.ok(Math.abs(painted[c] - want[c]) <= 1, `day ${day}: ${painted.join(' ')} vs ${want.join(' ')}`);
  }
  assert.equal('--wall' in daylightVars(0.3, true), false, 'the wall is two crossfading layers; nothing reads a --wall channel property');
});

test('[data-plain] gives dim text, accents and focus rings the full text colour, and wins over [data-tone=day]', () => {
  const css = readSrc('src/styles/tokens.css');
  assert.equal(declared(css, '[data-plain]', 'fg-dim'), 'var(--fg)');
  assert.equal(declared(css, '[data-plain]', 'accent'), 'var(--fg)');
  assert.equal(declared(css, '[data-plain]', 'focus'), 'var(--fg)');
  assert.ok(css.indexOf('[data-plain] {') > css.indexOf("[data-tone='day'] {"), '[data-plain] must come after [data-tone=day]');
});
