import styles from './DayDial.module.css';

/**
 * The sun's path from noon (top of the arc) to night (the horizon), with the Roman hour beside it.
 * Decorative: each room's heading already names its hour. useDaylight moves it and sets the hour.
 *
 * The two hour spans hold stable initial text (the noon hour). useDaylight's showHour() writes their
 * textContent directly, so React must never own or re-render that text: keep these literals static
 * and never feed them props or state.
 */
export function DayDial() {
  return (
    <span className={styles.dial} aria-hidden="true" data-dial="">
      <svg className={styles.svg} viewBox="0 0 40 22" width="40" height="22">
        <line className={styles.horizon} x1="1" y1="20" x2="39" y2="20" />
        <path className={styles.track} d="M4 20 A16 16 0 0 1 36 20" />
        <path className={styles.travelled} d="M20 4 A16 16 0 0 1 36 20" pathLength={1} />
        <g className={styles.body}>
          <circle className={styles.sun} cx="20" cy="4" r="2.6" />
          <path className={styles.moon} d="M21.4 1.58 A2.8 2.8 0 1 0 21.4 6.42 A2.6 2.6 0 0 1 21.4 1.58 Z" />
        </g>
      </svg>
      <span className={styles.hour} data-hour="">
        <span lang="la" data-hour-latin="">
          HORA SEXTA
        </span>
        <span className={styles.gloss}>
          {' · '}
          <span data-hour-english="">noon</span>
        </span>
      </span>
    </span>
  );
}
