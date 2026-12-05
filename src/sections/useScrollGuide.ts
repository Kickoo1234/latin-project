import { useCallback, useEffect, useRef } from 'react';
import { useMotionValueEvent, useScroll } from 'motion/react';
import { nearStop, scrollProgress, stopFraction } from '../lib/guide.ts';

/** Where the Bibliotheca's top edge falls against a glow: wholly above it (the wall's), across it (cut), or wholly below it (paper's). */
type Side = 'wall' | 'cut' | 'paper';

/** Something the edge can cross: a label, or the hour. `half` is its glow's half-height, measured on resize. */
interface Piece {
  el: HTMLElement;
  half: number;
  side: Side;
  /** The last --ey written, so an unchanged value is not written again. */
  ey: string;
}

interface Stop extends Piece {
  at: number;
  near: boolean;
}

/** Which side of the edge a glow centred at `centre` (px along the track) with half-height `half` lies on. */
function sideOf(centre: number, half: number, edge: number): Side {
  if (edge >= centre + half) return 'wall';
  if (edge <= centre - half) return 'paper';
  return 'cut';
}

/** Writes a piece's side as data-paper / data-cut, and the edge's offset from its centre as --ey while it crosses. */
function show(piece: Piece, side: Side, centre: number, edge: number): void {
  if (side !== piece.side) {
    piece.side = side;
    piece.el.toggleAttribute('data-paper', side === 'paper');
    piece.el.toggleAttribute('data-cut', side === 'cut');
  }
  if (side === 'cut') {
    const ey = `${(edge - centre).toFixed(1)}px`;
    if (ey !== piece.ey) {
      piece.ey = ey;
      piece.el.style.setProperty('--ey', ey);
    }
  }
}

/**
 * Moves the scroll guide (spec §7): once per scroll frame, writes its progress (--guide-p, which feeds transforms only),
 * hides the label the marker is passing (data-near), and tells each label and the hour where the Bibliotheca's top
 * edge falls against its glow: wholly below it (data-paper), wholly above it (neither) or across it (data-cut, with
 * --ey, the edge's offset from its centre, so the glow and the text split exactly at the edge). The marker takes
 * data-paper once its centre is below the edge. The edge is also written as --edge (px from the track's top), where the
 * track and the travelled line change colour.
 * Everything it measures (the page's length, the track, where each stop lands, the glows' sizes, the Bibliotheca's
 * place in the document) is read on resize, never per frame: the edge in the viewport is that place minus the scroll.
 */
export function useScrollGuide() {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const maxScroll = useRef(0);
  const trackPx = useRef(0);
  const guideTop = useRef(0);
  const archiveTop = useRef(Infinity);
  const stops = useRef<Stop[]>([]);
  const hour = useRef<Piece | null>(null);
  const marker = useRef<SVGElement | null>(null);
  const markerPaper = useRef(false);
  const edgeNow = useRef<number | null>(null);

  const paint = useCallback((top: number) => {
    const guide = ref.current;
    if (!guide) return;
    const progress = scrollProgress(top, maxScroll.current);
    guide.style.setProperty('--guide-p', progress.toFixed(5));
    for (const stop of stops.current) {
      const near = nearStop(progress, stop.at, trackPx.current);
      if (near !== stop.near) {
        stop.near = near;
        stop.el.toggleAttribute('data-near', near);
      }
    }
    // The Bibliotheca's top edge, in px from the track's top. The track's colours use it clamped to the track, so it
    // changes only while it crosses; the glows use it as it is.
    const edge = archiveTop.current - top - guideTop.current;
    const onTrack = Math.min(trackPx.current, Math.max(0, edge));
    if (onTrack !== edgeNow.current) {
      edgeNow.current = onTrack;
      guide.style.setProperty('--edge', `${onTrack.toFixed(1)}px`);
    }
    for (const stop of stops.current) {
      const centre = stop.at * trackPx.current;
      show(stop, sideOf(centre, stop.half, edge), centre, edge);
    }
    const markerAt = progress * trackPx.current;
    if (hour.current) show(hour.current, sideOf(markerAt, hour.current.half, edge), markerAt, edge);
    const paper = markerAt > edge;
    if (paper !== markerPaper.current) {
      markerPaper.current = paper;
      marker.current?.toggleAttribute('data-paper', paper);
    }
  }, []);

  useEffect(() => {
    const measure = () => {
      const guide = ref.current;
      if (!guide) return;
      maxScroll.current = document.documentElement.scrollHeight - window.innerHeight;
      const scrollY = window.scrollY;
      const box = guide.getBoundingClientRect();
      trackPx.current = box.height;
      guideTop.current = box.top;
      const archive = document.getElementById('bibliotheca');
      archiveTop.current = archive ? archive.getBoundingClientRect().top + scrollY : Infinity;
      const halfOf = (el: HTMLElement) => (el.querySelector<HTMLElement>('[data-glow]')?.offsetHeight ?? 0) / 2;
      // Every layout read first, then every write: no forced layout between them.
      const halfs = Array.from(guide.querySelectorAll<HTMLElement>('[data-stop]')).map((el) => {
        const target = document.querySelector<HTMLElement>(el.dataset.stop!);
        const at = target
          ? stopFraction(
              target.getBoundingClientRect().top + scrollY,
              parseFloat(getComputedStyle(target).scrollMarginTop) || 0,
              maxScroll.current,
            )
          : 0;
        return { el, at, half: halfOf(el) };
      });
      const hourBox = guide.querySelector<HTMLElement>('[data-hourbox]');
      const hourHalf = hourBox ? halfOf(hourBox) : 0;
      for (const { el, at } of halfs) el.style.setProperty('--stop', at.toFixed(5));
      stops.current = halfs.map(({ el, at, half }) => ({ el, at, near: el.hasAttribute('data-near'), half, side: 'wall', ey: '' }));
      hour.current = hourBox ? { el: hourBox, half: hourHalf, side: 'wall', ey: '' } : null;
      marker.current = guide.querySelector<SVGElement>('[data-marker]');
      // Start again from "wholly on the wall", so the first paint writes every attribute afresh.
      for (const piece of [...stops.current, ...(hour.current ? [hour.current] : [])]) {
        piece.el.removeAttribute('data-paper');
        piece.el.removeAttribute('data-cut');
      }
      marker.current?.removeAttribute('data-paper');
      markerPaper.current = false;
      edgeNow.current = null;
      paint(scrollY);
    };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    // The page's scrollable length depends on the viewport height too (the mobile URL bar).
    window.addEventListener('resize', measure);
    measure();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, [paint]);

  useMotionValueEvent(scrollY, 'change', paint);
  return ref;
}
