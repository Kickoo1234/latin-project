import type { Page } from '@playwright/test';
import type { Rgb } from '../../src/lib/colour.ts';

/** Scrolls so the centre of the element sits at the centre of the viewport. */
export async function centreOn(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

/** A custom property's computed value on <html>. */
export const cssVar = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);

/** Scrolls so the viewport's top edge sits at document y. */
export async function scrollToY(page: Page, y: number) {
  await page.evaluate((top) => window.scrollTo({ top, behavior: 'instant' }), y);
}

/** The day's span exactly as useDaylight measures it (spec §4.1). */
export function daySpan(page: Page): Promise<{ start: number; mid: number; end: number }> {
  return page.evaluate(async () => {
    // Measured after the web fonts arrive: in the fallback font the room text wraps differently and the rooms are taller.
    await document.fonts.ready;
    const rooms = document.querySelectorAll<HTMLElement>('[data-scene]');
    const box = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      return { top: r.top + window.scrollY, height: r.height };
    };
    const vh = window.innerHeight;
    const first = box(rooms[0]);
    const middle = box(rooms[Math.floor(rooms.length / 2)]);
    const last = box(rooms[rooms.length - 1]);
    return { start: first.top, mid: middle.top + middle.height / 2 - vh / 2, end: last.top + last.height - vh };
  });
}

/** Scrolls to the end of the day: Room III's bottom edge at the viewport's bottom (day 1). */
export async function scrollToEndOfDay(page: Page) {
  // Rounded up: WebKit lands on whole pixels, and a fractional end would leave the day at 0.9996.
  await scrollToY(page, Math.ceil((await daySpan(page)).end));
}

/** Reads "rgb(r, g, b)", "rgba(r, g, b, a)" or "color(srgb r g b / a)" (what color-mix computes to) as channels and alpha. */
export function parseColour(css: string): { rgb: Rgb; alpha: number } {
  const srgb = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\)$/.exec(css);
  if (srgb) {
    const [r, g, b] = [srgb[1], srgb[2], srgb[3]].map((v) => Number(v) * 255);
    return { rgb: [r, g, b], alpha: srgb[4] === undefined ? 1 : Number(srgb[4]) };
  }
  const legacy = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(css);
  if (!legacy) throw new Error(`Unreadable colour: ${css}`);
  return { rgb: [Number(legacy[1]), Number(legacy[2]), Number(legacy[3])], alpha: legacy[4] === undefined ? 1 : Number(legacy[4]) };
}

/** Waits two animation frames, so scroll-driven custom properties and transforms have been painted. */
export const twoFrames = (page: Page) =>
  page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));

/** Decodes a PNG screenshot in the page: RGBA bytes, row by row. */
export function pngPixels(page: Page, png: Buffer): Promise<{ width: number; height: number; data: number[] }> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return { width: img.width, height: img.height, data: Array.from(ctx.getImageData(0, 0, img.width, img.height).data) };
  }, png.toString('base64'));
}
