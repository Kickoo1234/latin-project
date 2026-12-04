import { clamp, lerp, smoothstep } from './motion-math.ts';

export type Hex = `#${string}`;

export interface WallStop {
  y: number;
  color: Hex;
}

export function hexToRgb(hex: Hex): [number, number, number] {
  const match = /^#([0-9a-f]{6})$/i.exec(hex);
  if (!match) throw new Error(`Invalid hex colour: ${hex}`);
  const n = Number.parseInt(match[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function mixColor(a: Hex, b: Hex, t: number): string {
  const from = hexToRgb(a);
  const to = hexToRgb(b);
  const k = clamp(t);
  return `rgb(${from.map((v, i) => Math.round(lerp(v, to[i], k))).join(' ')})`;
}

/** Colour of the wall at document position y, eased between the stops that bracket it. */
export function wallAt(y: number, stops: readonly WallStop[]): string {
  if (stops.length === 0) throw new Error('wallAt needs at least one stop');
  const first = stops[0];
  if (y <= first.y) return mixColor(first.color, first.color, 0);
  for (let i = 1; i < stops.length; i++) {
    const a = stops[i - 1];
    const b = stops[i];
    if (y <= b.y) {
      const span = b.y - a.y;
      return mixColor(a.color, b.color, span > 0 ? smoothstep((y - a.y) / span) : 1);
    }
  }
  const last = stops[stops.length - 1];
  return mixColor(last.color, last.color, 0);
}
