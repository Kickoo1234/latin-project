import { expect, test, type Page } from '@playwright/test';
import { centreOn, cssVar } from './helpers.ts';

/** Scrolls so the viewport's top edge sits `fraction` of a viewport height below the element's top. */
async function topInto(page: Page, selector: string, fraction: number) {
  await page.locator(selector).evaluate((el, f) => {
    const top = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({ top: top + f * window.innerHeight, behavior: 'instant' });
  }, fraction);
}

test('the day follows scroll: noon at the top, dusk in Room II, night in Room III', async ({ page }) => {
  await page.goto('/');
  await expect.poll(() => cssVar(page, '--day')).toBe('0');
  await centreOn(page, '#scene-apollo-daphne');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5, 1);
  await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.35);
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeGreaterThan(0.95);
  await expect.poll(async () => Number(await cssVar(page, '--col-night'))).toBeGreaterThan(0.08);
});

test('every room has a decorative colonnade', async ({ page }) => {
  await page.goto('/');
  const layers = page.locator('[data-scene] > [data-colonnade="wall"]');
  await expect(layers).toHaveCount(3);
  for (const layer of await layers.all()) {
    await expect(layer).toHaveAttribute('aria-hidden', 'true');
    await expect(layer).toHaveCSS('pointer-events', 'none');
    // The blend sits on the masked wrapper, where it is composited against the room's wall; on the
    // stripes (inside that isolated group) it would blend against nothing.
    await expect(layer).toHaveCSS('mix-blend-mode', 'screen');
    await expect(layer.locator('> div').first()).toHaveCSS('mix-blend-mode', 'normal');
  }
});

test('the nav takes the tone of the wall under it', async ({ page }) => {
  const nav = page.locator('nav[data-nav]');
  await page.goto('/');
  await expect(nav).toHaveAttribute('data-tone', 'day');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('200 186 158');
  // Past Room III's wall band (its top 16svh), so the wall under the nav is pure night.
  await topInto(page, '#scene-pyramus-thisbe', 0.3);
  await expect(nav).toHaveAttribute('data-tone', 'night');
  await expect.poll(() => cssVar(page, '--nav-bg')).toBe('15 10 14');
  await expect(nav.getByRole('link', { name: 'OVIDIUS' })).toHaveCSS('color', 'rgb(233, 223, 201)');
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('the light changes colour but the stripes hold still', async ({ page }) => {
    await page.goto('/');
    await centreOn(page, '#scene-apollo-daphne');
    await expect.poll(async () => Number(await cssVar(page, '--col-dusk'))).toBeGreaterThan(0.35);
    expect(await cssVar(page, '--col-skew')).toBe('16deg');
    expect(await cssVar(page, '--col-y')).toBe('20%');
  });
});
