import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { rgbChannels } from '../lib/colour.ts';
import { dayAt, daylightVars, navTone, wallAt, type DayRegion, type Tone } from '../lib/daylight.ts';

function measureRegions(): DayRegion[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-day]'), (el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height, day: Number(el.dataset.day) };
  }).sort((a, b) => a.top - b.top);
}

/**
 * The day, from scroll: once per scroll frame, writes daylightVars to <html>, and the nav's backdrop
 * and tone. No React state. Under reduced motion the colours and the lamp still follow the day;
 * daylightVars holds the stripe and shadow geometry at rest.
 */
export function useDaylight(): void {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  const regions = useRef<DayRegion[]>([]);
  const navToneNow = useRef<Tone | null>(null);

  const paint = useCallback(
    (top: number) => {
      const root = document.documentElement;
      const vh = window.innerHeight;
      const day = dayAt(top + vh / 2, regions.current);
      for (const [name, value] of Object.entries(daylightVars(day, reduced))) root.style.setProperty(name, value);

      const nav = document.querySelector<HTMLElement>('[data-nav]');
      if (nav) {
        const { bg, tone } = navTone(wallAt(top + nav.offsetHeight / 2, regions.current, vh / 100));
        root.style.setProperty('--nav-bg', rgbChannels(bg));
        if (tone !== navToneNow.current) {
          navToneNow.current = tone;
          nav.dataset.tone = tone;
        }
      }
    },
    [reduced],
  );

  useEffect(() => {
    const measure = () => {
      regions.current = measureRegions();
      paint(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    return () => observer.disconnect();
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
}
