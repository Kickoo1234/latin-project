import { useState, type RefObject } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll, useTransform, type MotionValue } from 'motion/react';
import { REST_FRAME, sceneFrame, type SceneFrame } from '../lib/motion-math.ts';

export interface SceneMotion {
  scale: MotionValue<number>;
  shade: MotionValue<number>;
  glow: MotionValue<number>;
  textT: MotionValue<number>;
  far: MotionValue<string>;
  near: MotionValue<string>;
  drift: MotionValue<string>;
  settled: boolean;
}

/** Scroll-linked values for one scene. No React renders per frame: only `settled` is state. */
export function useSceneMotion(target: RefObject<HTMLElement | null>, zoom: number): SceneMotion {
  const reduced = useReducedMotion() ?? false;
  const { scrollYProgress } = useScroll({ target, offset: ['start end', 'end start'] });
  const frame = useTransform(scrollYProgress, (v): SceneFrame => (reduced ? REST_FRAME : sceneFrame(v, zoom)));
  const scale = useTransform(frame, (f) => f.scale);
  const shade = useTransform(frame, (f) => 0.9 * (1 - f.light));
  const glow = useTransform(frame, (f) => 0.55 * f.light);
  const textT = useTransform(frame, (f) => f.textT);
  const far = useTransform(frame, (f) => `${f.farVh}vh`);
  const near = useTransform(frame, (f) => `${f.nearVh}vh`);
  const drift = useTransform(frame, (f) => `${f.driftVh}vh`);
  // Listen to a boolean, not to `frame`: `frame` holds a fresh object on every render, so its
  // 'change' event fires during render and the setState below loops ("Too many re-renders").
  const settledValue = useTransform(frame, (f) => f.settled);
  const [settled, setSettled] = useState(false);
  useMotionValueEvent(settledValue, 'change', setSettled);
  return { scale, shade, glow, textT, far, near, drift, settled: reduced || settled };
}
