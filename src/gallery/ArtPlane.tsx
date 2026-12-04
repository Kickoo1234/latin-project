import { useState, type CSSProperties, type RefObject } from 'react';
import { motion, type MotionValue } from 'motion/react';
import type { Scene } from '../content/types.ts';
import { getWork } from '../content/works.ts';
import { Colonnade } from './Colonnade.tsx';
import styles from './ArtPlane.module.css';
import type { OpenWork } from './open-work.ts';

interface ArtPlaneProps {
  scene: Scene;
  frameRef: RefObject<HTMLDivElement | null>;
  scale: MotionValue<number>;
  shade: MotionValue<number>;
  glow: MotionValue<number>;
  onOpen: OpenWork;
}

export function ArtPlane({ scene, frameRef, scale, shade, glow, onOpen }: ArtPlaneProps) {
  const [failed, setFailed] = useState(false);
  const { painting, origin } = scene;

  return (
    <div className={styles.mount} data-mount="">
      <div className={styles.cast} aria-hidden="true" data-cast="" />
      <div className={styles.pool} aria-hidden="true" data-pool="" />
      <span className={styles.lamp} aria-hidden="true" data-lamp="" />
      <div ref={frameRef} className={styles.frame} data-frame="">
        <motion.div className={styles.plane} style={{ scale, transformOrigin: `${origin.x * 100}% ${origin.y * 100}%` }}>
          {failed ? (
            <div className={styles.fallback} role="img" aria-label={painting.alt}>
              <span>{painting.title}</span>
            </div>
          ) : (
            <img
              className={styles.image}
              src={painting.src}
              width={painting.width}
              height={painting.height}
              alt={painting.alt}
              decoding="async"
              onError={() => setFailed(true)}
            />
          )}
          <motion.div className={styles.shade} style={{ opacity: shade }} aria-hidden="true" />
          <motion.div className={styles.glow} style={{ opacity: glow }} aria-hidden="true" />
          <div className={styles.lampDim} aria-hidden="true" data-lamp-light="" />
          <div className={styles.lampWash} aria-hidden="true" data-lamp-light="" />
          <div className={styles.lampScallops} aria-hidden="true" data-lamp-light="scallops" />
          <div className={styles.lampHaze} aria-hidden="true" data-lamp-light="haze" />
          {scene.hotspots.map((h) => {
            const title = getWork(h.work).title;
            return (
              <button
                key={h.numeral}
                type="button"
                className={styles.hotspot}
                style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%`, '--x': h.x } as CSSProperties}
                data-work={h.work}
                aria-label={`${h.numeral}: ${h.object}, ${title}`}
                onClick={(event) => onOpen(h.work, event.currentTarget)}
              >
                <span className={styles.ring} aria-hidden="true">
                  {h.numeral}
                </span>
                <span className={styles.tag} aria-hidden="true">
                  {h.object} · {title}
                </span>
              </button>
            );
          })}
        </motion.div>
      </div>
      <div className={styles.glint} aria-hidden="true" data-glint="" />
      <Colonnade variant="moulding" />
    </div>
  );
}
