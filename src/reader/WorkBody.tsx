import Markdown from 'react-markdown';
import { Italics } from '../components/Italics.tsx';
import { bodyText } from '../content/bodies.ts';
import type { Block, Work } from '../content/types.ts';
import styles from './WorkBody.module.css';

export function WorkBody({ work }: { work: Work }) {
  return (
    <div className={styles.body}>
      {work.blocks.map((block, i) => (
        <BlockView key={`${work.id}-${i}`} block={block} />
      ))}
    </div>
  );
}

function BlockView({ block }: { block: Block }) {
  const id = block.partId === undefined ? undefined : `part-${block.partId}`;
  switch (block.type) {
    case 'markdown':
      return (
        <div id={id} className={block.verse ? styles.verse : styles.prose}>
          <Markdown>{bodyText(block.body)}</Markdown>
        </div>
      );
    case 'figure':
      return (
        <figure id={id} className={styles.figure}>
          <img src={block.src} width={block.width} height={block.height} alt={block.alt} loading="lazy" decoding="async" />
          <figcaption>
            <Italics text={block.caption} />
          </figcaption>
        </figure>
      );
    case 'audio':
      return (
        <section id={id} className={styles.audio} aria-label={block.title}>
          <p className={styles.audioTitle}>
            {block.title} <span>· {block.duration}</span>
          </p>
          <audio controls preload="none" src={block.src} />
          <a className={styles.download} href={block.src} download>
            Download the recording
          </a>
        </section>
      );
    case 'download':
      return (
        <p id={id}>
          <a className={styles.download} href={block.href}>
            {block.label}
          </a>
        </p>
      );
  }
}
