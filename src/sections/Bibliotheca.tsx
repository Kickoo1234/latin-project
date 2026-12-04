import { sceneForWork } from '../content/scenes.ts';
import type { Work, WorkCategory } from '../content/types.ts';
import { works } from '../content/works.ts';
import type { OpenWork } from '../gallery/open-work.ts';
import styles from './Paper.module.css';

const GROUPS: { category: WorkCategory; heading: string; id?: string }[] = [
  { category: 'academic', heading: 'New academic work' },
  { category: 'previous', heading: 'Previous projects' },
  { category: 'creative', heading: 'Creative additions', id: 'creative' },
];

export function Bibliotheca({ onOpen }: { onOpen: OpenWork }) {
  return (
    <section id="bibliotheca" className={`${styles.paper} ${styles.rise}`} aria-labelledby="bibliotheca-title">
      <h2 id="bibliotheca-title" className={styles.heading} lang="la">
        Bibliotheca
      </h2>
      <p className={styles.kicker}>The archive: every work in one place</p>
      {GROUPS.map((group) => (
        <div key={group.category} className={styles.group}>
          <h3 id={group.id} className={styles.groupHeading}>
            {group.heading}
          </h3>
          <ul className={styles.rows}>
            {works
              .filter((w) => w.category === group.category)
              .map((w) => (
                <WorkRow key={w.id} work={w} onOpen={onOpen} />
              ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

function WorkRow({ work, onOpen }: { work: Work; onOpen: OpenWork }) {
  const numeral = sceneForWork(work.id)?.numeral ?? '✦';
  return (
    <li className={styles.row}>
      <button type="button" className={styles.rowMain} onClick={(event) => onOpen(work.id, event.currentTarget)}>
        <span className={styles.numeral} aria-hidden="true">
          {numeral}
        </span>
        <span className={styles.rowTitle}>
          {work.title}
          {work.status === 'placeholder' && <span className={styles.flag}> · placeholder</span>}
        </span>
        <span className={styles.rowMeta}>
          {work.text} · {work.kind}
        </span>
      </button>
      {work.parts.length > 0 && (
        <ul className={styles.parts} aria-label={`Parts of ${work.title}`}>
          {work.parts.map((part) => (
            <li key={part.id}>
              <button type="button" className={styles.part} onClick={(event) => onOpen(work.id, event.currentTarget, part.id)}>
                {part.label}
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
