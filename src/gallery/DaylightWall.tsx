import { Colonnade } from './Colonnade.tsx';
import styles from './DaylightWall.module.css';

/**
 * The gallery's wall (spec §4.2): one fixed layer behind the page, coloured by the day. Noon underneath, dusk
 * and night over it, which only crossfade (--wall-dusk-o, --wall-night-o from useDaylight), so the wall never
 * repaints. The colonnade light falls on it.
 */
export function DaylightWall() {
  return (
    <div className={styles.wall} aria-hidden="true" data-decorative="" data-daylight-wall="">
      <div className={styles.dusk} />
      <div className={styles.night} />
      <Colonnade variant="wall" />
    </div>
  );
}
