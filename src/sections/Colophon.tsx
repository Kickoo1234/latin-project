import { scenes } from '../content/scenes.ts';
import styles from './Paper.module.css';

export function Colophon() {
  return (
    <footer className={`${styles.paper} ${styles.colophon}`}>
      <p>
        <span lang="la">OVIDIUS · Amor et Metamorphosis</span>. Advanced Latin Literature · December 2026
      </p>
      <p>Image credits (full citations in <a href="#fontes">Fontes</a>):</p>
      <ul className={styles.credits}>
        {scenes.map(({ id, painting }) => (
          <li key={id}>
            {painting.artist}, <i>{painting.title}</i>, {painting.date}. {painting.collection}.{' '}
            <a href={`#source-${painting.sourceId}`} aria-label={`Source: ${painting.title}`}>
              Source
            </a>
          </li>
        ))}
        <li>
          Antioch mosaic: courtesy of the Princeton University Art Museum.{' '}
          <a href="#source-princeton-mosaic" aria-label="Source: Antioch mosaic">
            Source
          </a>
        </li>
      </ul>
      <p>Typefaces: Cormorant Garamond and EB Garamond (SIL Open Font License).</p>
      <p>
        <a href="#top">Back to top ↑</a>
      </p>
    </footer>
  );
}
