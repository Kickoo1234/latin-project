/**
 * The scroll guide's maths (spec §7, Part 4). The guide is a scroll position indicator: its marker moves at one
 * steady speed with the page, cover to colophon, independent of the day (which runs over the rooms only).
 */

/** A stop's label hides while the marker is closer than this, in px along the track, so the hour beside the marker never overlaps it. */
export const NEAR_PX = 22;

const unit = (v: number) => Math.min(1, Math.max(0, v));

/** The share of the page scrolled, 0 at the top and 1 at the bottom. */
export function scrollProgress(top: number, maxScroll: number): number {
  return maxScroll <= 0 ? 0 : unit(top / maxScroll);
}

/** Where the marker will be once an anchor at document y `targetTop`, with scroll-margin-top `marginTop`, has landed. */
export function stopFraction(targetTop: number, marginTop: number, maxScroll: number): number {
  return scrollProgress(targetTop - marginTop, maxScroll);
}

/** Whether the marker, at `progress`, is within NEAR_PX of the stop at `stop`, on a track `trackPx` tall. */
export function nearStop(progress: number, stop: number, trackPx: number): boolean {
  return trackPx > 0 && Math.abs(progress - stop) * trackPx < NEAR_PX;
}
