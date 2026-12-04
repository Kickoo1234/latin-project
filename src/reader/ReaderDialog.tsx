import { useEffect, useRef, useState } from 'react';
import { sceneForWork } from '../content/scenes.ts';
import type { Work } from '../content/types.ts';
import { getWork } from '../content/works.ts';
import styles from './ReaderDialog.module.css';
import { WorkBody } from './WorkBody.tsx';

interface ReaderDialogProps {
  workId: string | null;
  part: string | null;
  onRequestClose: () => void;
  onClosed: (closedWorkId: string | null) => void;
}

function kickerFor(work: Work): string {
  const scene = sceneForWork(work.id);
  if (scene !== undefined) return `${scene.numeral} · ${scene.title}`;
  return work.category === 'creative' ? 'Creative addition' : work.text;
}

export function ReaderDialog({ workId, part, onRequestClose, onClosed }: ReaderDialogProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const work = workId === null ? null : getWork(workId);
  // Keep showing the last work while the dialog animates closed.
  const [shown, setShown] = useState<Work | null>(work);
  if (work !== null && work !== shown) setShown(work);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null) return;
    if (work !== null && !dialog.open) dialog.showModal();
    if (work === null && dialog.open) dialog.close();
  }, [work]);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null || work === null) return;
    const target = part === null ? null : dialog.querySelector(`#part-${CSS.escape(part)}`);
    if (target !== null) target.scrollIntoView({ block: 'start' });
    else dialog.scrollTop = 0;
  }, [work, part]);

  useEffect(() => {
    const dialog = ref.current;
    if (dialog === null) return;
    const handleClose = () => {
      dialog.querySelectorAll('audio').forEach((audio) => audio.pause());
      onRequestClose();
      onClosed(dialog.dataset.work ?? null);
    };
    dialog.addEventListener('close', handleClose);
    return () => dialog.removeEventListener('close', handleClose);
  }, [onRequestClose, onClosed]);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <dialog
      ref={ref}
      className={styles.dialog}
      aria-labelledby="reader-title"
      data-work={shown?.id}
      onClick={(event) => {
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      {shown !== null && (
        <div className={styles.sheet}>
          <header className={styles.head}>
            <span className={styles.kicker}>{kickerFor(shown)}</span>
            <button type="button" className={styles.action} onClick={() => void copyLink()}>
              {copied ? 'Copied' : 'Copy link'}
            </button>
            <button type="button" className={styles.action} aria-label="Close reader" onClick={() => ref.current?.close()}>
              Close ✕
            </button>
          </header>
          <article className={styles.article}>
            <h1 id="reader-title" className={styles.title}>
              {shown.title}
            </h1>
            <p className={styles.meta}>
              {shown.kind} · {shown.text}
            </p>
            {shown.status === 'placeholder' && (
              <p className={styles.notice}>Placeholder: this work has not been added yet.</p>
            )}
            <WorkBody work={shown} />
          </article>
        </div>
      )}
    </dialog>
  );
}
