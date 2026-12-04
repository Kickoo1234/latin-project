import { clamp, lerp } from './motion-math.ts';

export type Rgb = readonly [number, number, number];
export type Hex = `#${string}`;

export function hexToRgb(hex: Hex): Rgb {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error(`Invalid hex colour: ${hex}`);
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

/** Channel-wise blend from a to b, rounded; t is clamped to [0, 1]. */
export function mixRgb(a: Rgb, b: Rgb, t: number): Rgb {
  const k = clamp(t);
  return [Math.round(lerp(a[0], b[0], k)), Math.round(lerp(a[1], b[1], k)), Math.round(lerp(a[2], b[2], k))];
}

/** "r g b", for use inside rgb(var(--x)) or rgb(var(--x) / a). */
export const rgbChannels = (c: Rgb): string => c.map((v) => Math.round(v)).join(' ');

const linear = (v: number): number => {
  const s = v / 255;
  return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
};

/** WCAG 2 relative luminance. */
export const relativeLuminance = (c: Rgb): number =>
  0.2126 * linear(c[0]) + 0.7152 * linear(c[1]) + 0.0722 * linear(c[2]);

/** WCAG 2 contrast ratio, from 1 to 21. */
export function contrastRatio(a: Rgb, b: Rgb): number {
  const [hi, lo] = [relativeLuminance(a), relativeLuminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/** The colour a translucent foreground shows over an opaque background. */
export const alphaOver = (fg: Rgb, alpha: number, bg: Rgb): Rgb => mixRgb(bg, fg, alpha);
