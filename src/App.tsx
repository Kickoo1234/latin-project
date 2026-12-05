import { useCallback, useEffect, useRef } from 'react';
import { DaylightWall } from './gallery/DaylightWall.tsx';
import { Gallery } from './gallery/Gallery.tsx';
import type { OpenWork } from './gallery/open-work.ts';
import { useDaylight } from './gallery/useDaylight.ts';
import { ReaderDialog } from './reader/ReaderDialog.tsx';
import { useWorkParam } from './reader/useWorkParam.ts';
import { Bibliotheca } from './sections/Bibliotheca.tsx';
import { Colophon } from './sections/Colophon.tsx';
import { Fontes } from './sections/Fontes.tsx';
import { Hero } from './sections/Hero.tsx';
import { Nav } from './sections/Nav.tsx';
import { ScrollGuide } from './sections/ScrollGuide.tsx';

export default function App() {
  const { work, part, open, close } = useWorkParam();
  const trigger = useRef<HTMLElement | null>(null);
  useDaylight();

  // The sections mount after the first paint, so the browser's own fragment scroll finds nothing;
  // restore it (deep links such as /#fontes). Instant, not the page's smooth scroll: a deep link should
  // land, not travel the whole gallery. Web fonts reflow the rooms above the target once they arrive, so
  // the jump is repeated when they are ready, unless the visitor has already scrolled away.
  useEffect(() => {
    const raw = location.hash.slice(1);
    let id = raw;
    try {
      id = decodeURIComponent(raw);
    } catch {
      // A malformed escape (e.g. /#%) is not a decodable id: fall back to the raw text rather than throw.
    }
    const target = id ? document.getElementById(id) : null;
    if (!target) return;
    target.scrollIntoView({ behavior: 'instant' });
    const landedAt = window.scrollY;
    void document.fonts.ready.then(() => {
      if (window.scrollY === landedAt) target.scrollIntoView({ behavior: 'instant' });
    });
  }, []);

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
    const refocus = () => target?.focus({ preventScroll: true });
    refocus();
    // Closing steps back in history. When the page URL carries a fragment (the skip link, a nav link),
    // the browser clears focus just after that popstate, so put it back once the traversal has settled.
    const again = () => requestAnimationFrame(refocus);
    window.addEventListener('popstate', again, { once: true });
    window.setTimeout(() => window.removeEventListener('popstate', again), 1000);
  }, []);

  return (
    <>
      <DaylightWall />
      <a className="skip-link" href="#bibliotheca">
        Skip to the archive
      </a>
      <Nav />
      <ScrollGuide />
      <main id="top" tabIndex={-1}>
        <Hero />
        <Gallery onOpen={openWork} />
        <Bibliotheca onOpen={openWork} />
        <Fontes />
      </main>
      <Colophon />
      <ReaderDialog workId={work} part={part} onRequestClose={close} onClosed={restoreFocus} />
    </>
  );
}
