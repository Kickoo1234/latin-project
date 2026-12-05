import { alphaOver, contrastRatio, mixRgb, rgbChannels, type Rgb } from './colour.ts';
import { clamp, lerp, smoothstep } from './motion-math.ts';

/** The day runs 0 (noon) → 0.5 (dusk) → 1 (night). */
export type Day = number;
export type Tone = 'day' | 'night';

export const WALL = {
  noon: [200, 186, 158],
  dusk: [70, 38, 22],
  night: [15, 10, 14],
} as const satisfies Record<string, Rgb>;

export const INK: Rgb = [37, 35, 30]; // #25231e
export const MARBLE: Rgb = [233, 223, 201]; // #e9dfc9
export const BRASS: Rgb = [182, 154, 100]; // #b69a64
export const BRASS_DAY: Rgb = [84, 64, 32]; // #544020

/** Text roles per tone: full text, dimmed text (alpha of fg) and the accent (kickers, numerals). */
export const TONES: Record<Tone, { fg: Rgb; dim: number; accent: Rgb }> = {
  day: { fg: INK, dim: 0.78, accent: BRASS_DAY },
  night: { fg: MARBLE, dim: 0.68, accent: BRASS },
};

/** Nav links are drawn at this opacity of the tone's fg. */
export const NAV_LINK_ALPHA = 0.85;
/** WCAG AA for normal-size text. */
export const AA = 4.5;

export const toneFor = (day: Day): Tone => (day < 0.25 ? 'day' : 'night');

/**
 * Where the day runs (spec §4.1), as the viewport's top edge in document px: noon at `start` (Room I's top
 * reaches the viewport's top: the cover has gone), dusk at `mid` (Room II centred), night at `end` (Room III's
 * bottom reaches the viewport's bottom).
 */
export interface DaySpan {
  start: number;
  mid: number;
  end: number;
}

/** The day for a scroll position: never resting between start and end, one steady rate in each half. */
export function dayFromScroll(top: number, { start, mid, end }: DaySpan): Day {
  if (top <= start) return 0;
  if (top >= end) return 1;
  if (top <= mid) return 0.5 * clamp((top - start) / (mid - start));
  return 0.5 + 0.5 * clamp((top - mid) / (end - mid));
}

/**
 * Below this day, in the rooms and the scroll guide, dim text and accents take the full text colour (spec §4.2):
 * sunlit bronze is too dark for dim ink or the day-tone brass to pass AA, and the light then passes through the
 * middle browns. The hero is not a room: it keeps its brass.
 */
export const PLAIN_TO = 0.44;
export const plainFor = (day: Day): boolean => day < PLAIN_TO;

/** The weakest text contrast allowed anywhere in the day: the dip the owner accepted (spec §4.4). AA holds outside it. */
export const TEXT_FLOOR = 3;

const s1 = (day: Day) => smoothstep(day / 0.5);
const s2 = (day: Day) => smoothstep((day - 0.5) / 0.5);
/** Eased three-point curve: a at noon, b at dusk, c at night. */
const arc = (a: number, b: number, c: number, day: Day) => (day < 0.5 ? lerp(a, b, s1(day)) : lerp(b, c, s2(day)));

/** Wall colour for any point in the day. Rooms use 0, 0.5 and 1 exactly. */
export function wallColor(day: Day): Rgb {
  return day < 0.5 ? mixRgb(WALL.noon, WALL.dusk, s1(day)) : mixRgb(WALL.dusk, WALL.night, s2(day));
}

/** The bronze placards' faces (spec §4.4, §4.5). */
export const BRONZE = {
  noon: [180, 152, 104], // #b49868, sunlit
  dusk: [66, 38, 20], // #422614
  night: [42, 23, 12], // #2a170c
} as const satisfies Record<string, Rgb>;

/** The light leaves the placards between these days (spec §4.4): short, so their text's dip below AA is short. */
export const PLACARD_DIM_FROM = 0.2;
export const PLACARD_DIM_TO = 0.32;

/** A placard's face at any point in the day: sunlit bronze, dusk bronze once the light has left, then night bronze on the wall's own night curve. */
export function placardColor(day: Day): Rgb {
  if (day < 0.5) {
    return mixRgb(BRONZE.noon, BRONZE.dusk, smoothstep((day - PLACARD_DIM_FROM) / (PLACARD_DIM_TO - PLACARD_DIM_FROM)));
  }
  return mixRgb(BRONZE.dusk, BRONZE.night, s2(day));
}

export interface Hour {
  latin: string;
  english: string;
}

/** Roman hours, matched so each room's hour agrees with its kicker (MERIDIES, VESPER, NOX). */
export function hourAt(day: Day): Hour {
  if (day < 0.2) return { latin: 'HORA SEXTA', english: 'noon' };
  if (day < 0.4) return { latin: 'HORA NONA', english: 'mid-afternoon' };
  if (day < 0.75) return { latin: 'VESPER', english: 'evening' };
  return { latin: 'PRIMA VIGILIA', english: 'first watch' };
}

export interface NavTone {
  bg: Rgb;
  tone: Tone;
}

/** The nav's backdrop: the wall under it, darkened toward night only as far as its links need for AA. */
export function navTone(wall: Rgb): NavTone {
  const passes = (tone: Tone, bg: Rgb) => contrastRatio(alphaOver(TONES[tone].fg, NAV_LINK_ALPHA, bg), bg) >= AA;
  if (passes('day', wall)) return { bg: wall, tone: 'day' };
  for (let k = 0; k <= 1; k += 0.05) {
    const bg = mixRgb(wall, WALL.night, k);
    if (passes('night', bg)) return { bg, tone: 'night' };
  }
  return { bg: WALL.night, tone: 'night' };
}

/** Geometry the colonnade and cast shadow hold under reduced motion (also the CSS defaults). */
export const REST_GEOMETRY = {
  '--col-y': '20%',
  '--col-skew': '16deg',
  '--col-sx': '1',
  '--cast-x': '1.5rem',
  '--cast-y': '1.25rem',
} as const;

const fixed = (v: number, digits = 4) => (+v.toFixed(digits)).toString();

/**
 * Every per-frame CSS custom property the daylight drives, for one point in the day. Two colours change per
 * frame: `--placard` (the placard faces) and the nav backdrop, written by useDaylight. The wall itself and the
 * colonnade crossfade fixed layers.
 */
export function daylightVars(day: Day, reduced: boolean): Record<string, string> {
  const strength = arc(0.4, 0.44, 0.11, day);
  const moon = smoothstep((day - 0.7) / 0.2);
  const vars: Record<string, string> = {
    // A test hook: the e2e specs read it, and no CSS does.
    '--day': fixed(day),
    // The wall: noon under dusk (opacity s1) under night (opacity s2) paints exactly wallColor (DaylightWall).
    '--wall-dusk-o': fixed(s1(day)),
    '--wall-night-o': fixed(s2(day)),
    // The same colour as channels: a test hook (the e2e specs read it); no CSS reads it.
    '--wall': rgbChannels(wallColor(day)),
    '--placard': rgbChannels(placardColor(day)),
    '--col-noon': fixed(strength * (1 - s1(day))),
    '--col-dusk': fixed(strength * s1(day) * (1 - s2(day))),
    '--col-night': fixed(strength * s2(day)),
    '--cast-o': fixed(arc(0.35, 0.5, 0.6, day)),
    '--lamp': fixed(smoothstep((day - 0.7) / 0.25)),
    '--sun': fixed(1 - moon),
    '--moon': fixed(moon),
  };
  if (reduced) return { ...vars, ...REST_GEOMETRY };
  return {
    ...vars,
    '--col-y': `${fixed(arc(52, 4, 30, day), 2)}%`,
    '--col-skew': `${fixed(arc(8, 38, -12, day), 2)}deg`,
    '--col-sx': fixed(arc(0.875, 1.375, 1.125, day), 3),
    '--cast-x': `${fixed(arc(1.5, 6, 0, day), 3)}rem`,
    '--cast-y': `${fixed(arc(1.25, 1, 2, day), 3)}rem`,
  };
}
