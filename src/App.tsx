import { useCallback, useRef } from 'react';
import { Gallery } from './gallery/Gallery.tsx';
import type { OpenWork } from './gallery/open-work.ts';
import { useDaylight } from './gallery/useDaylight.ts';
import { ReaderDialog } from './reader/ReaderDialog.tsx';
import { useWorkParam } from './reader/useWorkParam.ts';
import { Hero } from './sections/Hero.tsx';
import { Nav } from './sections/Nav.tsx';

export default function App() {
  const { work, part, open, close } = useWorkParam();
  const trigger = useRef<HTMLElement | null>(null);
  useDaylight();

  const openWork = useCallback<OpenWork>(
    (id, from, partId) => {
      trigger.current = from;
      open(id, partId);
    },
    [open],
  );

  const restoreFocus = useCallback((closedId: string | null) => {
    const legend = closedId === null ? null : document.querySelector<HTMLElement>(`[data-legend-work="${closedId}"]`);
    const target = trigger.current ?? legend ?? document.getElementById('top');
    trigger.current = null;
    target?.focus({ preventScroll: true });
  }, []);

  return (
    <>
      <Nav />
      <main id="top" tabIndex={-1}>
        <Hero />
        <Gallery onOpen={openWork} />
      </main>
      <ReaderDialog workId={work} part={part} onRequestClose={close} onClosed={restoreFocus} />
    </>
  );
}
