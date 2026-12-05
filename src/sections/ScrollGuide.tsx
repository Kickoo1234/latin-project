import type { MouseEvent } from 'react';
import styles from './ScrollGuide.module.css';
import { useScrollGuide } from './useScrollGuide.ts';

const STOPS = [
  { href: '#ars-amatoria', label: 'I' },
  { href: '#apollo-daphne', label: 'II' },
  { href: '#pyramus-thisbe', label: 'III' },
  { href: '#bibliotheca', label: 'Bibliotheca' },
  { href: '#fontes', label: 'Fontes' },
] as const;

/** A click jumps without focusing the link, so focus never lands inside the aria-hidden guide. */
function keepFocus(event: MouseEvent<HTMLAnchorElement>) {
  event.preventDefault();
}

/**
 * The soft pool of shade behind a label or the hour (see .glow in ScrollGuide.module.css): the wall in three
 * crossfaded layers, and a paper layer. useScrollGuide measures the element by its data-glow hook.
 */
function Glow({ className = '' }: { className?: string }) {
  return (
    <span className={`${styles.glow} ${className}`} data-glow="">
      <span className={styles.cap}>
        <span className={styles.wall} />
        <span className={styles.paperFill} />
      </span>
    </span>
  );
}

/**
 * The scroll guide (spec §7, Part 4): a line down the right edge, the marker (sun, or moon at night) moving with
 * the scroll, the Roman hour beside it, and a named stop for each place. Decorative: the nav carries the same links.
 * useScrollGuide moves it; useDaylight sets its tone and writes the hour.
 *
 * The two hour spans hold stable initial text (the noon hour). useDaylight's showHour() writes their textContent
 * directly, so React must never own or re-render that text: keep these literals static and never feed them props.
 */
export function ScrollGuide() {
  const ref = useScrollGuide();
  return (
    <div ref={ref} className={styles.guide} aria-hidden="true" data-guide="" data-decorative="" data-tone="day" data-plain="">
      <span className={styles.track} />
      <span className={styles.travelled}>
        <span className={styles.travelledInner} />
      </span>
      <ol className={styles.stops}>
        {STOPS.map((stop) => (
          <li key={stop.href} className={`${styles.stop} ${styles.piece}`} data-stop={stop.href}>
            <Glow />
            <a href={stop.href} tabIndex={-1} onMouseDown={keepFocus}>
              {stop.label}
            </a>
          </li>
        ))}
      </ol>
      <div className={styles.runner} data-runner="">
        <svg className={styles.marker} data-marker="" viewBox="-5 -5 10 10" width="10" height="10">
          <circle className={styles.sun} r="3.2" />
          <path className={styles.moon} d="M1.7 -2.9 A3.4 3.4 0 1 0 1.7 2.9 A3.1 3.1 0 0 1 1.7 -2.9 Z" />
        </svg>
        <span className={`${styles.hourBox} ${styles.piece}`} data-hourbox="">
          <Glow className={styles.hourGlow} />
          <span className={styles.hour} data-hour="">
            <span lang="la" data-hour-latin="">
              HORA SEXTA
            </span>
            <span className={styles.gloss} data-hour-english="">
              noon
            </span>
          </span>
        </span>
      </div>
    </div>
  );
}
