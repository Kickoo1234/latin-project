import { Italics } from '../components/Italics.tsx';
import { sources } from '../content/sources.ts';
import type { SourceGroup } from '../content/types.ts';
import styles from './Paper.module.css';

const GROUPS: { group: SourceGroup; heading: string }[] = [
  { group: 'texts', heading: 'Primary texts' },
  { group: 'artworks', heading: 'Artworks & images' },
  { group: 'research', heading: 'Research' },
  { group: 'media', heading: 'Media' },
];

export function Fontes() {
  return (
    <section id="fontes" className={`${styles.paper} ${styles.flat}`} aria-labelledby="fontes-title">
      <h2 id="fontes-title" className={styles.heading} lang="la">
        Fontes
      </h2>
      <p className={styles.kicker}>Works cited (MLA)</p>
      {GROUPS.map(({ group, heading }) => {
        const list = sources.filter((s) => s.group === group);
        if (list.length === 0) return null;
        return (
          <div key={group} className={styles.group}>
            <h3 className={styles.groupHeading}>{heading}</h3>
            <ul className={styles.citations}>
              {list.map((source) => (
                <li key={source.id} id={`source-${source.id}`} className={styles.citation}>
                  <Italics text={source.mla} />
                  {source.status !== 'verified' && <span className={styles.flag}> [{source.status}]</span>}
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </section>
  );
}
