import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { rgbChannels } from '../lib/colour.ts';
import { dayAt, daylightVars, hourAt, navTone, wallAt, type DayRegion, type Tone } from '../lib/daylight.ts';

function measureRegions(): DayRegion[] {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-day]'), (el) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height, day: Number(el.dataset.day) };
  }).sort((a, b) => a.top - b.top);
}

/** Writes the hour into the dial, only when it changes, and replays its fade-in (no reflow: see DayDial.module.css). */
function showHour(latin: string, english: string): void {
  const label = document.querySelector<HTMLElement>('[data-hour]');
  if (!label) return;
  label.querySelector('[data-hour-latin]')!.textContent = latin;
  label.querySelector('[data-hour-english]')!.textContent = english;
  label.dataset.changed = label.dataset.changed === 'a' ? 'b' : 'a';
}

/**
 * The day, from scroll: once per scroll frame, writes daylightVars to <html>, the nav's backdrop
 * and tone, and the dial's hour. No React state. Under reduced motion the colours and the lamp still
 * follow the day; daylightVars holds the stripe and shadow geometry at rest.
 */
export function useDaylight(): void {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  const regions = useRef<DayRegion[]>([]);
  const navToneNow = useRef<Tone | null>(null);
  const hourNow = useRef<string | null>(null);
  // Measured in measure() (ResizeObserver-driven), so paint never reads layout.
  const navEl = useRef<HTMLElement | null>(null);
  const navHalf = useRef(0);

  const paint = useCallback(
    (top: number) => {
      const root = document.documentElement;
      const vh = window.innerHeight;
      const day = dayAt(top + vh / 2, regions.current);
      for (const [name, value] of Object.entries(daylightVars(day, reduced))) root.style.setProperty(name, value);

      const nav = navEl.current;
      if (nav) {
        const { bg, tone } = navTone(wallAt(top + navHalf.current, regions.current, vh / 100));
        root.style.setProperty('--nav-bg', rgbChannels(bg));
        if (tone !== navToneNow.current) {
          navToneNow.current = tone;
          nav.dataset.tone = tone;
        }
      }

      const hour = hourAt(day);
      if (hour.latin !== hourNow.current) {
        hourNow.current = hour.latin;
        showHour(hour.latin, hour.english);
      }
    },
    [reduced],
  );

  useEffect(() => {
    const measure = () => {
      regions.current = measureRegions();
      navEl.current = document.querySelector<HTMLElement>('[data-nav]');
      navHalf.current = (navEl.current?.offsetHeight ?? 0) / 2;
      paint(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    measure();
    return () => observer.disconnect();
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
}
