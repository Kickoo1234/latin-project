import { expect, test, type Locator, type Page } from '@playwright/test';
import { alphaOver, contrastRatio, type Rgb } from '../../src/lib/colour.ts';
import { AA, TEXT_FLOOR, TONES } from '../../src/lib/daylight.ts';
import { centreOn, cssVar, scrollToEndOfDay, twoFrames } from './helpers.ts';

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

/** Mean luma (0-255, Rec. 709 weights on the encoded values) of a PNG screenshot. */
async function meanLuma(page: Page, png: Buffer): Promise<number> {
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, img.width, img.height).data;
    let sum = 0;
    for (let i = 0; i < d.length; i += 4) sum += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2];
    return sum / (d.length / 4);
  }, png.toString('base64'));
}

/** Chromium re-samples a painting by up to 3 levels when the layers above it are removed (see below). */
const RESAMPLING_NOISE = 4;

test('by day and at dusk nothing tints the canvas', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const scene of ['ars-amatoria', 'apollo-daphne']) {
    await centreOn(page, `#scene-${scene}`);
    await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
    const img = page.locator(`#scene-${scene} [data-frame] img`);
    await img.evaluate((el) => (el as HTMLImageElement).decode());
    await expect(img).toHaveCSS('filter', 'none');
    await expect(img).toHaveCSS('mix-blend-mode', 'normal');
    // The layers have pointer-events: none (elementsFromPoint would skip them) and masks, so compare pixels:
    // the canvas (inset 2px from the frame) must look identical with every daylight layer hidden.
    const frame = (await page.locator(`#scene-${scene} [data-frame]`).boundingBox())!;
    // Below the nav (a tall frame can sit under it; it is not the light, and WebKit repaints it between
    // screenshots).
    const top = Math.max(frame.y + 2, (await page.locator('[data-nav]').boundingBox())!.height + 60);
    const clip = { x: frame.x + 2, y: top, width: frame.width - 4, height: frame.y + frame.height - 2 - top };
    const raf = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    await raf();
    const lit = await page.screenshot({ clip });
    const hide = await page.addStyleTag({
      content: '[data-colonnade], [data-pool], [data-glint], [data-cast], [data-lamp], [data-lamp-light] { visibility: hidden !important; }',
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

test('the lamp is off by day and on at night: its light layers and its lit slot', async ({ page }) => {
  await page.goto('/');
  await centreOn(page, '#scene-ars-amatoria');
  await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
  for (const layer of await page.locator('#scene-ars-amatoria [data-lamp-light]').all()) {
    await expect(layer).toHaveCSS('opacity', '0');
  }
  await scrollToEndOfDay(page);
  await expect.poll(() => cssVar(page, '--lamp')).toBe('1');
  const layers = page.locator('#scene-pyramus-thisbe [data-lamp-light]');
  await expect(layers).toHaveCount(4);
  for (const layer of await layers.all()) {
    await expect(layer).toHaveCSS('opacity', '1');
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    await expect(layer).toHaveCSS('pointer-events', 'none');
  }
  const slot = await page.locator('#scene-pyramus-thisbe [data-lamp]').evaluate((el) => Number(getComputedStyle(el, '::after').opacity));
  expect(slot).toBe(1);
});

test('the lamp is a slim brass bar standing on the top rail, about half the frame wide', async ({ page }) => {
  await page.goto('/');
  for (const mount of await page.locator('[data-mount]').all()) {
    const m = (await mount.boundingBox())!;
    const lamp = mount.locator('[data-lamp]');
    const tube = (await lamp.boundingBox())!;
    expect(tube.width / m.width).toBeGreaterThan(0.5);
    expect(tube.width / m.width).toBeLessThan(0.62);
    expect(Math.abs(tube.x + tube.width / 2 - (m.x + m.width / 2))).toBeLessThanOrEqual(1);
    expect(tube.height).toBeLessThanOrEqual(12);
    expect(tube.y + tube.height).toBeLessThanOrEqual(m.y);
    // The block reaches down from the tube onto the top rail (inside the 8px moulding), so the lamp is attached.
    const block = await lamp.evaluate((el) => {
      const s = getComputedStyle(el, '::before');
      return { top: parseFloat(s.top), height: parseFloat(s.height) };
    });
    const blockBottom = tube.y + block.top + block.height;
    expect(blockBottom).toBeGreaterThan(m.y);
    expect(blockBottom).toBeLessThanOrEqual(m.y + 8);
  }
});

test('at night the lamp lights the canvas: brighter under the bar, darker at its foot', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const frame = page.locator('#scene-pyramus-thisbe [data-frame]');
  await centreOn(page, '#scene-pyramus-thisbe [data-frame]');
  // The day has moved on from noon for this position (on a phone, the canvas centred is only at --lamp 0.33).
  await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0);
  // Full power for the measurement, with the canvas framed on screen. (The day's own path to --lamp 1 is checked
  // above.) Nothing scrolls after this, so useDaylight does not overwrite it.
  await page.evaluate(() => document.documentElement.style.setProperty('--lamp', '1'));
  await frame.locator('img').evaluate((el) => (el as HTMLImageElement).decode());
  const box = (await frame.boundingBox())!;
  const navBottom = (await page.locator('[data-nav]').boundingBox())!.height + 4;
  const band = (from: number) => {
    const y = Math.max(box.y + box.height * from, navBottom);
    return { x: box.x + box.width * 0.3, y, width: box.width * 0.4, height: box.height * 0.1 };
  };
  const raf = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await raf();
  const litTop = await meanLuma(page, await page.screenshot({ clip: band(0.03) }));
  const litFoot = await meanLuma(page, await page.screenshot({ clip: band(0.86) }));
  const hide = await page.addStyleTag({ content: '[data-lamp-light] { visibility: hidden !important; }' });
  await raf();
  const bareTop = await meanLuma(page, await page.screenshot({ clip: band(0.03) }));
  const bareFoot = await meanLuma(page, await page.screenshot({ clip: band(0.86) }));
  await hide.evaluate((el) => (el as Element).remove());
  expect(litTop, 'the light under the bar brightens the canvas').toBeGreaterThan(bareTop + 8);
  expect(litFoot, 'the canvas foot sinks into the night').toBeLessThan(bareFoot - 8);
});

test('at night the lamp has texture: scallops and haze brighten the canvas just under the bar', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const frame = page.locator('#scene-pyramus-thisbe [data-frame]');
  await centreOn(page, '#scene-pyramus-thisbe [data-frame]');
  await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0);
  await page.evaluate(() => document.documentElement.style.setProperty('--lamp', '1'));
  await frame.locator('img').evaluate((el) => (el as HTMLImageElement).decode());
  const box = (await frame.boundingBox())!;
  const navBottom = (await page.locator('[data-nav]').boundingBox())!.height + 4;
  // The band just under the bar (8-20% of the canvas height), across the bulbs (the cones sit at 23%-77% of its width).
  const clip = { x: box.x + box.width * 0.2, y: Math.max(box.y + box.height * 0.08, navBottom), width: box.width * 0.6, height: box.height * 0.12 };
  // The cones and the haze both live in the strip right under the bar (about the top 12% of the canvas), so it gets its own band.
  const stripClip = { x: box.x + box.width * 0.3, y: Math.max(box.y + box.height * 0.02, navBottom), width: box.width * 0.4, height: box.height * 0.08 };
  const raf = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  /** Mean luma of a clip with the matching layers hidden. */
  const measureWithout = async (selector: string, at: typeof clip) => {
    const style = await page.addStyleTag({ content: `${selector} { visibility: hidden !important; }` });
    await raf();
    const luma = await meanLuma(page, await page.screenshot({ clip: at }));
    await style.evaluate((el) => (el as Element).remove());
    return luma;
  };
  await raf();
  const lit = await meanLuma(page, await page.screenshot({ clip }));
  const litStrip = await meanLuma(page, await page.screenshot({ clip: stripClip }));
  const bare = await measureWithout('[data-lamp-light="scallops"], [data-lamp-light="haze"]', clip);
  const noHaze = await measureWithout('[data-lamp-light="haze"]', stripClip);
  const noScallops = await measureWithout('[data-lamp-light="scallops"]', stripClip);
  expect(lit, 'the scallops and the haze add light under the bar').toBeGreaterThan(bare + 6);
  expect(litStrip, 'the haze adds light in the strip under the bar').toBeGreaterThan(noHaze + 8);
  expect(litStrip, 'the cones add light in the strip under the bar').toBeGreaterThan(noScallops + 10);
});

test('the cast shadow swings with the light', async ({ page }) => {
  await page.goto('/');
  const cast = page.locator('#scene-apollo-daphne [data-cast]');
  await centreOn(page, '#scene-ars-amatoria');
  await expect.poll(async () => parseFloat(await cssVar(page, '--cast-x'))).toBeLessThan(2);
  const noon = await cast.evaluate((el) => getComputedStyle(el).transform);
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => parseFloat(await cssVar(page, '--cast-x'))).toBeGreaterThan(5);
  const dusk = await cast.evaluate((el) => getComputedStyle(el).transform);
  expect(dusk).not.toBe(noon);
});

test('a placard\'s shadow moves with the light', async ({ page }) => {
  await page.goto('/');
  const shadowOf = (scene: string) =>
    page.locator(`#scene-${scene} p[data-placard]`).evaluate((el) => getComputedStyle(el, '::after').transform);
  await centreOn(page, '#scene-ars-amatoria');
  await twoFrames(page);
  const early = await shadowOf('ars-amatoria');
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5, 2);
  await twoFrames(page);
  expect(await shadowOf('ars-amatoria')).not.toBe(early);
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 800, height: 700 },
]) {
  test(`the placards' shadows never fall on a painting at ${size.width}px, by day or at dusk`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    for (const scene of ['ars-amatoria', 'apollo-daphne']) {
      await centreOn(page, `#scene-${scene}`);
      // Once the room settles its hotspots fade in and pulse once (0.5s and 1.6s, over the canvas): wait them out, or two
      // screenshots of the same page differ.
      await expect(page.locator(`#scene-${scene}`)).toHaveAttribute('data-settled', '');
      await page.locator(`#scene-${scene}`).evaluate(async (el) => {
        const running = () =>
          el.getAnimations({ subtree: true }).filter((a) => a.playState !== 'finished' && a.effect?.getComputedTiming().iterations !== Infinity);
        for (let left = running(); left.length > 0; left = running()) await Promise.all(left.map((a) => a.finished.catch(() => undefined)));
      });
      await expect.poll(() => cssVar(page, '--lamp')).toBe('0');
      const img = page.locator(`#scene-${scene} [data-frame] img`);
      await img.evaluate((el) => (el as HTMLImageElement).decode());
      const frame = (await page.locator(`#scene-${scene} [data-frame]`).boundingBox())!;
      const top = Math.max(frame.y + 2, (await page.locator('[data-nav]').boundingBox())!.height + 60);
      const clip = { x: frame.x + 2, y: top, width: frame.width - 4, height: Math.min(frame.y + frame.height - 2, size.height) - top };
      await twoFrames(page);
      const lit = await page.screenshot({ clip });
      const hide = await page.addStyleTag({ content: '[data-placard]::after { visibility: hidden !important; }' });
      await twoFrames(page);
      const bare = await page.screenshot({ clip });
      await hide.evaluate((el) => (el as Element).remove());
      if (Buffer.compare(lit, bare) !== 0) {
        expect(await maxChannelDifference(page, lit, bare), `${scene}: a placard's shadow reaches the canvas`).toBeLessThanOrEqual(RESAMPLING_NOISE);
      }
    }
  });
}

/**
 * Every pixel painted behind a room's credit line (text hidden), so what the words actually sit on is
 * measured: wall, stripes and the painting's cast shadow together. The credit text must keep AA on all of it.
 * Waits on the page's own state (the light's custom property, the room settling), never on a timer.
 */
async function pixelsBehindCredit(page: Page, scene: string, settle: boolean): Promise<Rgb[]> {
  await centreOn(page, `#scene-${scene}`);
  if (settle) {
    await expect(page.locator(`#scene-${scene}`)).toHaveAttribute('data-settled', '');
    // The scroll-driven properties have been written for this position.
    const day = await cssVar(page, '--day');
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
    expect(await cssVar(page, '--day')).toBe(day);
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

const worstContrast = (tone: 'day' | 'night', plain: boolean, pixels: Rgb[]) => {
  const { fg, dim } = TONES[tone];
  return Math.min(...pixels.map((px) => contrastRatio(plain ? fg : alphaOver(fg, dim, px), px)));
};

const CREDIT_ROOMS = [{ scene: 'ars-amatoria' }, { scene: 'apollo-daphne' }, { scene: 'pyramus-thisbe' }] as const;

for (const size of [
  { width: 1440, height: 900 },
  { width: 390, height: 844 },
]) {
  for (const reduced of [true, false]) {
    test(`the credit line keeps AA on its placard at ${size.width}px, ${reduced ? 'reduced motion' : 'real geometry'}`, async ({ page }) => {
      await page.setViewportSize(size);
      if (reduced) await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/');
      for (const { scene } of CREDIT_ROOMS) {
        const pixels = await pixelsBehindCredit(page, scene, !reduced);
        const { tone, plain } = await page
          .locator(`#scene-${scene}`)
          .evaluate((el) => ({ tone: el.getAttribute('data-tone') as 'day' | 'night', plain: el.hasAttribute('data-plain') }));
        expect(pixels.length).toBeGreaterThan(50);
        expect(worstContrast(tone, plain, pixels), `${scene} credit contrast`).toBeGreaterThanOrEqual(AA);
      }
    });
  }
}

test('the first credit line stays above the 3:1 floor while the light moves on towards dusk', async ({ page }) => {
  await page.goto('/');
  const scene = page.locator('#scene-ars-amatoria');
  const tomb = scene.locator('p[class*="tomb"]');
  await centreOn(page, '#scene-ars-amatoria');
  await tomb.evaluate((el) => {
    el.style.color = 'transparent';
    for (const child of el.querySelectorAll<HTMLElement>('*')) child.style.color = 'transparent';
  });
  for (const viewportFraction of [0.6, 0.4, 0.2]) {
    await tomb.evaluate((el, f) => {
      const r = el.getBoundingClientRect();
      window.scrollTo({ top: window.scrollY + r.top - window.innerHeight * f, behavior: 'instant' });
    }, viewportFraction);
    await expect.poll(async () => (await tomb.boundingBox())!.y).toBeLessThan(page.viewportSize()!.height * (viewportFraction + 0.05));
    const pixels = await readPixels(page, tomb);
    const { tone, plain } = await scene.evaluate((el) => ({ tone: el.getAttribute('data-tone') as 'day' | 'night', plain: el.hasAttribute('data-plain') }));
    const { fg, dim } = TONES[tone];
    const worst = Math.min(...pixels.map((px) => contrastRatio(plain ? fg : alphaOver(fg, dim, px), px)));
    expect(worst, `credit at ${viewportFraction} of the viewport, day ${await cssVar(page, '--day')}`).toBeGreaterThanOrEqual(TEXT_FLOOR);
  }
});
