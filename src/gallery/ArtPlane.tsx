import { useState, type RefObject } from 'react';
import { motion, type MotionValue } from 'motion/react';
import type { Scene } from '../content/types.ts';
import { getWork } from '../content/works.ts';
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
        {scene.hotspots.map((h) => {
          const title = getWork(h.work).title;
          const align = h.x < 0.2 ? 'start' : h.x > 0.8 ? 'end' : undefined;
          return (
            <button
              key={h.numeral}
              type="button"
              className={styles.hotspot}
              style={{ left: `${h.x * 100}%`, top: `${h.y * 100}%` }}
              data-work={h.work}
              data-align={align}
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
  );
}
