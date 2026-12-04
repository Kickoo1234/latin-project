import { expect, test } from '@playwright/test';
import { centreOn, cssVar, daySpan, scrollToEndOfDay, scrollToY } from './helpers.ts';

test('the day follows scroll: noon over the cover, dusk with Room II centred, night at the end of Room III', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => cssVar(page, '--day')).toBe('0');
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5, 2);
  await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.4);
  await scrollToEndOfDay(page);
  await expect.poll(() => cssVar(page, '--day')).toBe('1');
});

test('the day never rests after the cover: every scroll step moves it on', async ({ page }) => {
  await page.goto('/');
  const { start, end } = await daySpan(page);
  await scrollToY(page, Math.max(0, start - 200));
  await expect.poll(() => cssVar(page, '--day')).toBe('0');
  const step = Math.ceil((end - start) / 24);
  let previous = 0;
  for (let y = start + step; y < end; y += step) {
    await scrollToY(page, y);
    await expect.poll(async () => Number(await cssVar(page, '--day')), `day at y=${y}`).toBeGreaterThan(previous);
    previous = Number(await cssVar(page, '--day'));
  }
});

test('one fixed wall and one colonnade cover the screen; the rooms paint no wall', async ({ page }) => {
  await page.goto('/');
  const wall = page.locator('[data-daylight-wall]');
  await expect(wall).toHaveCount(1);
  await expect(wall).toHaveCSS('position', 'fixed');
  await expect(wall).toHaveCSS('pointer-events', 'none');
  await expect(wall).toHaveAttribute('aria-hidden', 'true');
  const colonnade = page.locator('[data-colonnade="wall"]');
  await expect(colonnade).toHaveCount(1);
  await expect(wall.locator('[data-colonnade="wall"]')).toHaveCount(1);
  // The blend sits on the wrapper, where it is composited against the wall layers; on the stripes (inside that
  // isolated group) it would blend against nothing.
  await expect(colonnade).toHaveCSS('mix-blend-mode', 'screen');
  await expect(colonnade.locator('> div').first()).toHaveCSS('mix-blend-mode', 'normal');
  for (const scene of await page.locator('[data-scene]').all()) {
    await expect(scene).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
    await expect(scene).toHaveCSS('background-image', 'none');
  }
});

test('the wall crossfades with the day', async ({ page }) => {
  await page.goto('/');
  const opacity = (n: number) => page.locator('[data-daylight-wall] > div').nth(n).evaluate((el) => Number(getComputedStyle(el).opacity));
  expect(await opacity(0)).toBe(0);
  expect(await opacity(1)).toBe(0);
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(() => opacity(0)).toBeGreaterThan(0.99);
  expect(await opacity(1)).toBeLessThan(0.01);
  await scrollToEndOfDay(page);
  await expect.poll(() => opacity(1)).toBe(1);
});

test('the wall paints real night pixels at the end of the day', async ({ page }) => {
  await page.goto('/');
  await scrollToEndOfDay(page);
  await expect.poll(() => cssVar(page, '--day')).toBe('1');
  const vp = page.viewportSize()!;
  // Bare wall: the strip just above the viewport's bottom edge is Room III's empty bottom padding (no plate, painting
  // or text), and the colonnade mask has faded the stripes out there.
  const clip = { x: 0, y: Math.round(vp.height * 0.9), width: vp.width, height: Math.round(vp.height * 0.06) };
  const png = (await page.screenshot({ clip })).toString('base64');
  const probe = await page.context().newPage();
  const px = await probe.evaluate(async (data) => {
    const img = new Image();
    img.src = `data:image/png;base64,${data}`;
    await img.decode();
    const canvas = document.createElement('canvas');
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, 0, 0);
    const d = ctx.getImageData(0, 0, img.width, img.height).data;
    const mean = [0, 0, 0];
    const max = [0, 0, 0];
    const n = d.length / 4;
    for (let i = 0; i < d.length; i += 4) for (let c = 0; c < 3; c++) {
      mean[c] += d[i + c] / n;
      max[c] = Math.max(max[c], d[i + c]);
    }
    return { mean, max, n };
  }, png);
  await probe.close();
  // --wall-night is #0f0a0e = (15, 10, 14). Measured on this strip in all three projects: mean (19-21, 15-17, 20-23),
  // brightest pixel (28-29, 26-27, 35-38) (the night stripes' tails, screened over the wall). The bounds: the mean
  // within 12 of the night wall, upward only; no pixel more than 30 above it. A wall that stopped painting shows the
  // noon canvas, (200, 186, 158), and fails both; so would the dusk wall, (70, 38, 22).
  const night = [15, 10, 14];
  px.mean.forEach((v, c) => {
    expect(v, `mean channel ${c}`).toBeGreaterThanOrEqual(night[c] - 1);
    expect(v, `mean channel ${c}`).toBeLessThanOrEqual(night[c] + 12);
  });
  px.max.forEach((v, c) => expect(v, `brightest channel ${c}`).toBeLessThanOrEqual(night[c] + 30));
});

test('the nav takes the tone of the wall', async ({ page }) => {
  const nav = page.locator('nav[data-nav]');
  await page.goto('/');
  await expect(nav).toHaveAttribute('data-tone', 'day');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('200 186 158');
  await scrollToEndOfDay(page);
  await expect(nav).toHaveAttribute('data-tone', 'night');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('15 10 14');
  await expect(nav.getByRole('link', { name: 'OVIDIUS' })).toHaveCSS('color', 'rgb(233, 223, 201)');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the light changes colour but the stripes hold still', async ({ page }) => {
    await page.goto('/');
    await centreOn(page, '#scene-apollo-daphne');
    await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.4);
    expect(await cssVar(page, '--col-skew')).toBe('16deg');
    expect(await cssVar(page, '--col-y')).toBe('20%');
  });
});
