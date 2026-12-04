import { alphaOver, contrastRatio, mixRgb, rgbChannels, type Rgb } from './colour.ts';
import { lerp, smoothstep } from './motion-math.ts';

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

/** Each room's wall band (where its colour fades in over the room before), in svh from the room's top edge. */
export const BAND_START_SVH = 6;
export const BAND_END_SVH = 16;

export const toneFor = (day: Day): Tone => (day < 0.25 ? 'day' : 'night');

const s1 = (day: Day) => smoothstep(day / 0.5);
const s2 = (day: Day) => smoothstep((day - 0.5) / 0.5);
/** Eased three-point curve: a at noon, b at dusk, c at night. */
const arc = (a: number, b: number, c: number, day: Day) => (day < 0.5 ? lerp(a, b, s1(day)) : lerp(b, c, s2(day)));

/** Wall colour for any point in the day. Rooms use 0, 0.5 and 1 exactly. */
export function wallColor(day: Day): Rgb {
  return day < 0.5 ? mixRgb(WALL.noon, WALL.dusk, s1(day)) : mixRgb(WALL.dusk, WALL.night, s2(day));
}

/** CSS background for a room: transparent above the band, the room's wall below it, smoothstep-eased between. */
export function wallBand(c: Rgb): string {
  const ch = rgbChannels(c);
  const span = BAND_END_SVH - BAND_START_SVH;
  const stops = [0, 0.25, 0.5, 0.75, 1].map((k) => {
    const a = smoothstep(k);
    const at = +(BAND_START_SVH + span * k).toFixed(2);
    return `rgb(${ch} / ${+a.toFixed(3)}) ${at}svh`;
  });
  return `linear-gradient(to bottom, ${stops.join(', ')})`;
}

export interface DayRegion {
  /** Document y of the region's top edge, in px. */
  top: number;
  height: number;
  day: Day;
}

/** The day at document position y: eased between the centres of the regions that bracket it. */
export function dayAt(y: number, regions: readonly DayRegion[]): Day {
  if (regions.length === 0) return 0;
  const centre = (r: DayRegion) => r.top + r.height / 2;
  if (y <= centre(regions[0])) return regions[0].day;
  for (let i = 1; i < regions.length; i++) {
    const a = regions[i - 1];
    const b = regions[i];
    if (y <= centre(b)) {
      const span = centre(b) - centre(a);
      return span > 0 ? lerp(a.day, b.day, smoothstep((y - centre(a)) / span)) : b.day;
    }
  }
  return regions[regions.length - 1].day;
}

/** The wall colour actually painted at document y (mirrors wallBand: each room fades in over the one before). */
export function wallAt(y: number, regions: readonly DayRegion[], svhPx: number): Rgb {
  let c: Rgb = WALL.noon;
  for (const r of regions) {
    const start = r.top + BAND_START_SVH * svhPx;
    const span = (BAND_END_SVH - BAND_START_SVH) * svhPx;
    c = mixRgb(c, wallColor(r.day), smoothstep((y - start) / span));
  }
  return c;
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
 * Every per-frame CSS custom property the daylight drives, for one point in the day.
 * Colours are never animated: the three colonnade layers (noon, dusk, night) are fixed and crossfade.
 */
export function daylightVars(day: Day, reduced: boolean): Record<string, string> {
  const strength = arc(0.4, 0.44, 0.11, day);
  const moon = smoothstep((day - 0.7) / 0.2);
  const angle = (day * Math.PI) / 2;
  const vars: Record<string, string> = {
    // A test hook: the e2e specs read it, and no CSS does (the dial uses --dial-p).
    '--day': fixed(day),
    '--col-noon': fixed(strength * (1 - s1(day))),
    '--col-dusk': fixed(strength * s1(day) * (1 - s2(day))),
    '--col-night': fixed(strength * s2(day)),
    '--cast-o': fixed(arc(0.35, 0.5, 0.6, day)),
    '--lamp': fixed(smoothstep((day - 0.7) / 0.25)),
    '--dial-x': fixed(16 * Math.sin(angle), 3),
    '--dial-y': fixed(16 - 16 * Math.cos(angle), 3),
    '--dial-p': fixed(day),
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
