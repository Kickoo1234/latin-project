import { expect, test } from '@playwright/test';
import { twoFrames } from './helpers.ts';

test('the first viewport names the exhibition and offers two ways in', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: 'OVIDIUS' })).toBeVisible();
  await expect(page.getByText('Amor et Metamorphosis', { exact: true })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Enter the exhibition' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Go to the archive' })).toBeVisible();
});

test('the nav exposes every section', async ({ page, isMobile }) => {
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Exhibition' });
  if (isMobile) await nav.getByRole('button', { name: 'Menu' }).click();
  for (const name of ['I · Ars', 'II · Daphne', 'III · Thisbe', 'Bibliotheca', 'Creative', 'Fontes']) {
    await expect(nav.getByRole('link', { name, exact: true })).toBeVisible();
  }
});

test('the cover scrolls away as one solid page: it neither lifts nor fades', async ({ page }) => {
  await page.goto('/');
  const header = page.locator('header');
  const inner = page.locator('header h1').locator('..');
  // The load entrance (a CSS animation on each child) has finished.
  await expect
    .poll(() => header.evaluate((h) => h.getAnimations({ subtree: true }).every((a) => a.playState === 'finished')))
    .toBe(true);
  const look = () => inner.evaluate((el) => ({ transform: getComputedStyle(el).transform, opacity: getComputedStyle(el).opacity }));
  const before = await look();
  expect(before).toEqual({ transform: 'none', opacity: '1' });
  const vh = page.viewportSize()!.height;
  await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(vh * 0.6));
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(vh * 0.5);
  await twoFrames(page);
  expect(await look()).toEqual(before);
  // The cover moved with the page, no more and no less.
  expect(await header.evaluate((h) => h.getBoundingClientRect().top + window.scrollY)).toBe(0);
});

test('the links collapse into the Menu at 1000px and below', async ({ page }) => {
  await page.setViewportSize({ width: 1001, height: 800 });
  await page.goto('/');
  const nav = page.getByRole('navigation', { name: 'Exhibition' });
  await expect(nav.getByRole('link', { name: 'Fontes', exact: true })).toBeVisible();
  await expect(nav.getByRole('button', { name: 'Menu' })).toBeHidden();
  await page.setViewportSize({ width: 1000, height: 800 });
  await expect(nav.getByRole('button', { name: 'Menu' })).toBeVisible();
});

// 1001 is the tightest width above the link-collapse breakpoint.
for (const width of [361, 390, 768, 1001, 1024, 1280]) {
  test(`the nav does not overflow at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto('/');
    const nav = page.locator('nav[data-nav]');
    const { scroll, client } = await nav.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
    expect(scroll).toBeLessThanOrEqual(client);
    // The Menu button, or the row of links, whichever is shown, sits fully inside the viewport, right of the brand.
    const menu = nav.getByRole('button', { name: 'Menu' });
    const collapsed = await menu.isVisible();
    const first = collapsed ? menu : nav.getByRole('link', { name: 'I · Ars' });
    const last = collapsed ? menu : nav.getByRole('link', { name: 'Fontes', exact: true });
    const end = (await last.boundingBox())!;
    expect(end.x + end.width).toBeLessThanOrEqual(width);
    const brand = (await nav.getByRole('link', { name: 'OVIDIUS' }).boundingBox())!;
    expect(brand.x + brand.width).toBeLessThanOrEqual((await first.boundingBox())!.x);
  });
}

test('the nav no longer holds the day dial', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('nav [data-hour], nav svg')).toHaveCount(0);
});
