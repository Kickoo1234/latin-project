export const clamp = (v: number, lo = 0, hi = 1): number => Math.min(hi, Math.max(lo, v));

export const smoothstep = (t: number): number => {
  const x = clamp(t);
  return x * x * (3 - 2 * x);
};

export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

export interface SceneFrame {
  scale: number;
  light: number;
  textT: number;
  farVh: number;
  nearVh: number;
  driftVh: number;
  settled: boolean;
}

export const REST_FRAME: SceneFrame = {
  scale: 1,
  light: 1,
  textT: 1,
  farVh: 0,
  nearVh: 0,
  driftVh: 0,
  settled: true,
};

/**
 * v is the painting frame's journey through the viewport:
 * 0 = its top edge is entering at the bottom; 1 = its bottom edge is leaving at the top.
 * zoom is the starting scale of the detail-to-whole reveal.
 */
export function sceneFrame(v: number, zoom: number): SceneFrame {
  const enter = smoothstep((v - 0.03) / 0.42);
  const dim = smoothstep((v - 0.74) / 0.24);
  return {
    scale: lerp(zoom, 1, enter),
    light: clamp(0.08 + 0.92 * enter - 0.55 * dim),
    textT: smoothstep((v - 0.1) / 0.32),
    farVh: (v - 0.5) * 80,
    nearVh: (0.5 - v) * 20,
    driftVh: (v - 0.5) * 10,
    settled: enter > 0.97 && dim < 0.3,
  };
}

/** progress = scrollY / viewport height. */
export function heroFrame(progress: number): { liftVh: number; opacity: number } {
  const p = clamp(progress);
  return { liftVh: 0 - 18 * p, opacity: clamp(1 - 1.3 * p) };
}
