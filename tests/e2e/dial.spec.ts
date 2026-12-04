import { expect, test } from '@playwright/test';
import { centreOn } from './helpers.ts';

test('the hour follows the day', async ({ page }) => {
  await page.goto('/');
  const latin = page.locator('[data-hour-latin]');
  await expect(latin).toHaveText('HORA SEXTA');
  await centreOn(page, '#scene-apollo-daphne');
  await expect(latin).toHaveText('VESPER');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect(latin).toHaveText('PRIMA VIGILIA');
  await expect(page.locator('[data-hour-english]')).toHaveText('first watch');
});

test('the dial is decorative and never takes focus', async ({ page }) => {
  await page.goto('/');
  const dial = page.locator('nav [data-dial]');
  await expect(dial).toHaveAttribute('aria-hidden', 'true');
  expect(await dial.locator('a, button, [tabindex]').count()).toBe(0);
});

test('on a very narrow phone the hour hides but the dial stays', async ({ page }) => {
  await page.setViewportSize({ width: 340, height: 700 });
  await page.goto('/');
  await expect(page.locator('[data-dial] svg')).toBeVisible();
  await expect(page.locator('[data-hour]')).toBeHidden();
});

test('the gloss shows on a wide desktop and hides at 1100px and below', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await expect(page.locator('[data-hour-english]')).toBeVisible();
  await page.setViewportSize({ width: 1100, height: 800 });
  await expect(page.locator('[data-hour-english]')).toBeHidden();
  await expect(page.locator('[data-hour-latin]')).toBeVisible();
  await page.setViewportSize({ width: 441, height: 800 });
  await expect(page.locator('[data-hour-latin]')).toBeVisible();
  await page.setViewportSize({ width: 440, height: 800 });
  await expect(page.locator('[data-hour-latin]')).toBeHidden();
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

// The nav must never overflow, in the longest hour (PRIMA VIGILIA, Room III) or at the top.
// 441, 1001 and 1101 are the tightest widths just above the hour, link-collapse and gloss breakpoints.
for (const width of [361, 390, 441, 768, 1001, 1024, 1101, 1280]) {
  for (const place of ['the top', 'Room III']) {
    test(`the nav does not overflow at ${width}px, at ${place}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto('/');
      if (place === 'Room III') {
        await centreOn(page, '#scene-pyramus-thisbe');
        await expect(page.locator('[data-hour-latin]')).toHaveText('PRIMA VIGILIA');
      }
      const nav = page.locator('nav[data-nav]');
      const { scroll, client } = await nav.evaluate((el) => ({ scroll: el.scrollWidth, client: el.clientWidth }));
      expect(scroll).toBeLessThanOrEqual(client);

      // The Menu button or the last link, whichever is shown, sits fully inside the viewport.
      const menu = nav.getByRole('button', { name: 'Menu' });
      const last = nav.getByRole('link', { name: 'Fontes', exact: true });
      const end = (await menu.isVisible()) ? menu : last;
      await expect(end).toBeVisible();
      const box = (await end.boundingBox())!;
      expect(box.x).toBeGreaterThanOrEqual(0);
      expect(box.x + box.width).toBeLessThanOrEqual(width);

      // The dial and the brand never collide with what follows them.
      const dial = (await page.locator('nav [data-dial]').boundingBox())!;
      const brand = (await nav.getByRole('link', { name: 'OVIDIUS' }).boundingBox())!;
      expect(dial.x).toBeGreaterThanOrEqual(brand.x + brand.width);
      expect(dial.x + dial.width).toBeLessThanOrEqual(box.x);
    });
  }
}
