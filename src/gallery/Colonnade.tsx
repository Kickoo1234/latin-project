import styles from './Colonnade.module.css';

/**
 * Sunlight and column shadow from a portico (Ars 1.67): three fixed layers (noon, dusk, night)
 * that only crossfade and move. Their opacities and geometry come from daylightVars via useDaylight.
 */
export function Colonnade({ variant }: { variant: 'wall' | 'moulding' }) {
  return (
    <div className={styles[variant]} aria-hidden="true" data-decorative="" data-colonnade={variant}>
      <div className={`${styles.stripes} ${styles.noon}`} />
      <div className={`${styles.stripes} ${styles.dusk}`} />
      <div className={`${styles.stripes} ${styles.night}`} />
    </div>
  );
}
