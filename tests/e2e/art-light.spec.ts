import { expect, test, type Locator, type Page } from '@playwright/test';
import { alphaOver, contrastRatio, type Rgb } from '../../src/lib/colour.ts';
import { AA, TONES } from '../../src/lib/daylight.ts';
import { centreOn, cssVar } from './helpers.ts';

test('each painting sits in an 8px moulding', async ({ page }) => {
  await page.goto('/');
  const mounts = page.locator('[data-mount]');
  await expect(mounts).toHaveCount(3);
  for (const mount of await mounts.all()) {
    const m = (await mount.boundingBox())!;
    const f = (await mount.locator('[data-frame]').boundingBox())!;
    expect(Math.abs(f.x - m.x - 8)).toBeLessThanOrEqual(1);
    expect(Math.abs(f.y - m.y - 8)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.x + m.width - (f.x + f.width) - 8)).toBeLessThanOrEqual(1);
    expect(Math.abs(m.y + m.height - (f.y + f.height) - 8)).toBeLessThanOrEqual(1);
    await expect(mount.locator('[data-colonnade="moulding"]')).toHaveAttribute('aria-hidden', 'true');
    await expect(mount.locator('[data-lamp]')).toHaveAttribute('aria-hidden', 'true');
  }
});

/** Greatest per-channel difference (0-255) between two same-sized PNG screenshots. */
async function maxChannelDifference(page: Page, a: Buffer, b: Buffer): Promise<number> {
  return page.evaluate(async ([x, y]) => {
    const load = async (b64: string) => {
      const img = new Image();
      img.src = `data:image/png;base64,${b64}`;
      await img.decode();
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0);
      return ctx.getImageData(0, 0, img.width, img.height).data;
    };
    const [p, q] = [await load(x), await load(y)];
    let max = 0;
    for (let i = 0; i < p.length; i++) max = Math.max(max, Math.abs(p[i] - q[i]));
    return max;
  }, [a.toString('base64'), b.toString('base64')]);
}

/** Chromium re-samples a painting by up to 3 levels when the layers above it are removed (see below). */
const RESAMPLING_NOISE = 4;

const ROOMS = ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe'] as const;

test('nothing tints the canvas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const scene of ROOMS) {
    await centreOn(page, `#scene-${scene}`);
    if (scene === 'pyramus-thisbe') {
      await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0.9);
      // Put the frame's top edge below the nav + 60px, so the clip below covers the canvas's top edge, where the
      // lamp's glow is designed to stop (the one place a tint would show).
      const clearTop = (await page.locator('[data-nav]').boundingBox())!.height + 60;
      const frameTop = (await page.locator(`#scene-${scene} [data-frame]`).boundingBox())!.y;
      await page.evaluate((dy) => window.scrollBy(0, dy), frameTop - clearTop);
      await expect.poll(async () => (await page.locator(`#scene-${scene} [data-frame]`).boundingBox())!.y).toBeGreaterThanOrEqual(clearTop - 1);
    }
    const img = page.locator(`#scene-${scene} [data-frame] img`);
    await img.evaluate((el) => (el as HTMLImageElement).decode());
    await expect(img).toHaveCSS('filter', 'none');
    await expect(img).toHaveCSS('mix-blend-mode', 'normal');
    // The layers have pointer-events: none (elementsFromPoint would skip them) and masks, so compare pixels:
    // the canvas (inset 2px from the frame) must look identical with every daylight layer hidden.
    const frame = (await page.locator(`#scene-${scene} [data-frame]`).boundingBox())!;
    // Below the nav and its fading backdrop (a tall frame can sit under them; they are not the light, and WebKit
    // repaints them between screenshots).
    const top = Math.max(frame.y + 2, (await page.locator('[data-nav]').boundingBox())!.height + 60);
    const clip = { x: frame.x + 2, y: top, width: frame.width - 4, height: frame.y + frame.height - 2 - top };
    const raf = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await raf();
    const lit = await page.screenshot({ clip });
    const hide = await page.addStyleTag({
      content: '[data-colonnade], [data-pool], [data-glint], [data-cast], [data-lamp] { visibility: hidden !important; }',
    });
    await raf();
    const bare = await page.screenshot({ clip });
    await hide.evaluate((el) => (el as Element).remove());
    if (Buffer.compare(lit, bare) !== 0) {
      // Removing enough layers from the compositor's tree can re-sample the painting by a few levels where the
      // frame sits on a half pixel (Room II at 1440). Any real tint is far larger than that.
      expect(await maxChannelDifference(page, lit, bare), `${scene}: the light changes the canvas's pixels`).toBeLessThanOrEqual(RESAMPLING_NOISE);
    }
  }
});

test('the lamp is off by day and on at night', async ({ page }) => {
  await page.goto('/');
  await centreOn(page, '#scene-ars-amatoria');
  await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0.9);
  const lamp = page.locator('#scene-pyramus-thisbe [data-lamp]');
  const glow = await lamp.evaluate((el) => Number(getComputedStyle(el, '::after').opacity));
  expect(glow).toBeGreaterThan(0.9);
});

test('the cast shadow swings with the light', async ({ page }) => {
  await page.goto('/');
  const cast = page.locator('#scene-apollo-daphne [data-cast]');
  await centreOn(page, '#scene-ars-amatoria');
  await expect.poll(() => cssVar(page, '--cast-x')).toBe('1.5rem');
  const noon = await cast.evaluate((el) => getComputedStyle(el).transform);
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => parseFloat(await cssVar(page, '--cast-x'))).toBeGreaterThan(5);
  const dusk = await cast.evaluate((el) => getComputedStyle(el).transform);
  expect(dusk).not.toBe(noon);
});

/**
 * Every pixel painted behind a room's credit line (text hidden), so what the words actually sit on is
 * measured: wall, stripes and the painting's cast shadow together. The credit text must keep AA on all of it.
 * Waits on the page's own state (the light's custom property, the room settling), never on a timer.
 */
async function pixelsBehindCredit(page: Page, scene: string, castY?: string): Promise<Rgb[]> {
  await centreOn(page, `#scene-${scene}`);
  if (castY) {
    await expect.poll(() => cssVar(page, '--cast-y')).toBe(castY);
    await expect(page.locator(`#scene-${scene}`)).toHaveAttribute('data-settled', '');
  }
  const tomb = page.locator(`#scene-${scene} p[class*="tomb"]`);
  await tomb.evaluate((el) => {
    el.style.color = 'transparent';
    for (const child of el.querySelectorAll<HTMLElement>('*')) child.style.color = 'transparent';
  });
  return readPixels(page, tomb);
}

async function readPixels(page: Page, target: Locator): Promise<Rgb[]> {
  // Two frames, so the scroll-driven custom properties and transforms have been painted.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  const box = (await target.boundingBox())!;
  const png = await page.screenshot({ clip: box });
  const data = await page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    return Array.from(ctx.getImageData(0, 0, img.width, img.height).data);
  }, png.toString('base64'));
  const out: Rgb[] = [];
  for (let i = 0; i < data.length; i += 4 * 3) out.push([data[i], data[i + 1], data[i + 2]]);
  return out;
}

const worstContrast = (tone: 'day' | 'night', pixels: Rgb[]) => {
  const { fg, dim } = TONES[tone];
  return Math.min(...pixels.map((px) => contrastRatio(alphaOver(fg, dim, px), px)));
};

const CREDIT_ROOMS = [
  { scene: 'ars-amatoria', tone: 'day', castY: '1.25rem' },
  { scene: 'apollo-daphne', tone: 'night', castY: '1rem' },
  { scene: 'pyramus-thisbe', tone: 'night', castY: '2rem' },
] as const;

for (const size of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  for (const reduced of [true, false]) {
    test(`the credit line keeps AA on the wall and shadow behind it at ${size.width}px, ${reduced ? 'reduced motion' : 'real geometry'}`, async ({ page }) => {
      await page.setViewportSize(size);
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      for (const { scene, tone, castY } of CREDIT_ROOMS) {
        // Reduced motion holds the rest geometry (1.25rem) in every room; otherwise each room's own cast-y.
        const pixels = await pixelsBehindCredit(page, scene, reduced ? undefined : castY);
        expect(pixels.length).toBeGreaterThan(50);
        expect(worstContrast(tone, pixels), `${scene} credit contrast`).toBeGreaterThanOrEqual(AA);
      }
    });
  }
}

test('the first credit line keeps AA while the light moves on towards dusk', async ({ page }) => {
  await page.goto('/');
  const tomb = page.locator('#scene-ars-amatoria p[class*="tomb"]');
  await centreOn(page, '#scene-ars-amatoria');
  await tomb.evaluate((el) => {
    el.style.color = 'transparent';
    for (const child of el.querySelectorAll<HTMLElement>('*')) child.style.color = 'transparent';
  });
  // The credit stays on screen while the day (read at the viewport's middle) advances: scroll it up the screen.
  for (const viewportFraction of [0.6, 0.4, 0.2]) {
    await tomb.evaluate((el, f) => {
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * f, behavior: 'instant' });
    }, viewportFraction);
    await expect.poll(async () => (await tomb.boundingBox())!.y).toBeLessThan(page.viewportSize()!.height * (viewportFraction + 0.05));
    expect(worstContrast('day', await readPixels(page, tomb)), `credit at ${viewportFraction} of the viewport, day ${await cssVar(page, '--day')}`).toBeGreaterThanOrEqual(AA);
  }
});
