import type { Scene } from '../content/types.ts';
import { getWork } from '../content/works.ts';
import styles from './Legend.module.css';
import type { OpenWork } from './open-work.ts';

export function Legend({ scene, onOpen }: { scene: Scene; onOpen: OpenWork }) {
  return (
    <ol className={styles.legend} role="list" aria-label={`Works in ${scene.title}`}>
      {scene.hotspots.map((h) => {
        const work = getWork(h.work);
        return (
          <li key={h.numeral}>
            <button
              type="button"
              className={styles.item}
              data-legend-work={h.work}
              onClick={(event) => onOpen(h.work, event.currentTarget)}
            >
              <span className={styles.numeral} aria-hidden="true">
                {h.numeral}
              </span>
              <span>
                <span className={styles.object}>{h.object}</span>
                <span className={styles.work}>
                  {work.title} · {work.kind}
                </span>
              </span>
            </button>
          </li>
        );
      })}
    </ol>
  );
}
