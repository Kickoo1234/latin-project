import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useReducedMotion, useScroll } from 'motion/react';
import { rgbChannels } from '../lib/colour.ts';
import { dayFromScroll, daylightVars, hourAt, navTone, plainFor, toneFor, wallColor, type DaySpan, type Tone } from '../lib/daylight.ts';

/** Where the day runs (spec §4.1): Room I's top at the viewport's top, Room II centred, Room III's bottom at the viewport's bottom. */
function measureSpan(rooms: readonly HTMLElement[]): DaySpan {
  if (rooms.length === 0) return { start: 0, mid: 0, end: 0 };
  const box = (el: HTMLElement) => {
    const r = el.getBoundingClientRect();
    return { top: r.top + window.scrollY, height: r.height };
  };
  const vh = window.innerHeight;
  const first = box(rooms[0]);
  const middle = box(rooms[Math.floor(rooms.length / 2)]);
  const last = box(rooms[rooms.length - 1]);
  return { start: first.top, mid: middle.top + middle.height / 2 - vh / 2, end: last.top + last.height - vh };
}

/** Writes the hour beside the scroll guide's marker, only when it changes, and replays its fade-in (no reflow: see ScrollGuide.module.css). */
function showHour(latin: string, english: string): void {
  const label = document.querySelector<HTMLElement>('[data-hour]');
  if (!label) return;
  label.querySelector('[data-hour-latin]')!.textContent = latin;
  label.querySelector('[data-hour-english]')!.textContent = english;
  label.dataset.changed = label.dataset.changed === 'a' ? 'b' : 'a';
}

/**
 * The day, from scroll (spec §4.1): once per scroll frame, writes daylightVars to <html>, the text tone of the rooms and
 * the scroll guide, the nav's backdrop and tone, and the guide's hour. No React state. Under reduced motion the colours, the tone and
 * the lamp still follow the day; daylightVars holds the stripe and shadow geometry at rest.
 */
export function useDaylight(): void {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  // Measured in measure() (on resize), so paint never reads layout.
  const span = useRef<DaySpan>({ start: 0, mid: 0, end: 0 });
  const rooms = useRef<HTMLElement[]>([]);
  // The elements that take the day's text tone: the rooms and the scroll guide.
  const toned = useRef<HTMLElement[]>([]);
  const navEl = useRef<HTMLElement | null>(null);
  const textTone = useRef<Tone | null>(null);
  const textPlain = useRef<boolean | null>(null);
  const navToneNow = useRef<Tone | null>(null);
  const hourNow = useRef<string | null>(null);

  const paint = useCallback(
    (top: number) => {
      const root = document.documentElement;
      const day = dayFromScroll(top, span.current);
      for (const [name, value] of Object.entries(daylightVars(day, reduced))) root.style.setProperty(name, value);

      const tone = toneFor(day);
      const plain = plainFor(day);
      if (tone !== textTone.current || plain !== textPlain.current) {
        textTone.current = tone;
        textPlain.current = plain;
        for (const el of toned.current) {
          el.dataset.tone = tone;
          el.toggleAttribute('data-plain', plain);
        }
      }

      const nav = navEl.current;
      if (nav) {
        const { bg, tone: backdropTone } = navTone(wallColor(day));
        root.style.setProperty('--nav-bg', rgbChannels(bg));
        if (backdropTone !== navToneNow.current) {
          navToneNow.current = backdropTone;
          nav.dataset.tone = backdropTone;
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
      rooms.current = Array.from(document.querySelectorAll<HTMLElement>('[data-scene]'));
      toned.current = [...rooms.current, ...document.querySelectorAll<HTMLElement>('[data-guide]')];
      span.current = measureSpan(rooms.current);
      navEl.current = document.querySelector<HTMLElement>('[data-nav]');
      // Re-apply the tone to the (possibly new) room elements.
      textTone.current = null;
      paint(window.scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    // The span depends on the viewport height too (the mobile URL bar), which does not resize the body.
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
}
