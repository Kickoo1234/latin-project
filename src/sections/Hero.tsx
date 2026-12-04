import { motion, useReducedMotion, useScroll, useTransform } from 'motion/react';
import { HERO_WALL } from '../content/scenes.ts';
import { heroFrame } from '../lib/motion-math.ts';
import styles from './Hero.module.css';

export function Hero() {
  const reduced = useReducedMotion() ?? false;
  const { scrollY } = useScroll();
  const frame = useTransform(scrollY, (y) => heroFrame(reduced ? 0 : y / window.innerHeight));
  const y = useTransform(frame, (f) => `${f.liftVh}vh`);
  const opacity = useTransform(frame, (f) => f.opacity);

  return (
    <header className={styles.hero} data-wall={HERO_WALL}>
      <motion.div className={styles.inner} style={{ y, opacity }}>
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
      </motion.div>
    </header>
  );
}
