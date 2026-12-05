import styles from './Hero.module.css';

/** The cover (spec §5): static while scrolling. It scrolls away as one solid noon page; only the load entrance moves it. */
export function Hero() {
  return (
    <header className={styles.hero} data-day="0" data-tone="day">
      <div className={styles.inner}>
        <h1 className={styles.title}>OVIDIUS</h1>
        <div className={styles.rule} aria-hidden="true" />
        <p className={styles.subtitle} lang="la">
          Amor et Metamorphosis
        </p>
        <p className={styles.desc}>
          An exhibition in three rooms: love as an art, love as a force, love as a tragedy. Select the numbered
          objects in each painting to read the works.
        </p>
        <div className={styles.actions}>
          <a className={styles.primary} href="#ars-amatoria">
            Enter the exhibition
          </a>
          <a className={styles.secondary} href="#bibliotheca">
            Go to the archive
          </a>
        </div>
      </div>
    </header>
  );
}
