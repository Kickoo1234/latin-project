import { expect, test, type Page } from '@playwright/test';

const CASES = [
  { scene: 'ars-amatoria', work: 'dear-venus', title: 'Dear Venus' },
  { scene: 'ars-amatoria', work: 'context-essay', title: 'Context Essay' },
  { scene: 'apollo-daphne', work: 'art-critique', title: 'Art Critique & Audio Guide' },
  { scene: 'apollo-daphne', work: 'literary-translation', title: 'Literary Translation' },
  { scene: 'pyramus-thisbe', work: 'rhetorical-analysis', title: 'Rhetorical Analysis Essay' },
  { scene: 'pyramus-thisbe', work: 'babylonian-chronicle', title: 'The Babylonian Chronicle' },
] as const;

async function settle(page: Page, scene: string) {
  await page.locator(`#scene-${scene} [data-frame]`).evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await expect(page.locator(`#scene-${scene}`)).toHaveAttribute('data-settled', '');
}

for (const c of CASES) {
  test(`hotspot in ${c.scene} opens ${c.title}`, async ({ page }) => {
    await page.goto('/');
    await settle(page, c.scene);
    await page.locator(`#scene-${c.scene} button[data-work="${c.work}"]`).click();
    await expect(page.getByRole('dialog', { name: c.title })).toBeVisible();
    await expect(page).toHaveURL(new RegExp(`\\?work=${c.work}$`));
  });
}

test('hotspots are hidden until their painting settles', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('#scene-pyramus-thisbe button[data-work="babylonian-chronicle"]')).toHaveCSS('opacity', '0');
});

test('hotspots have descriptive accessible names', async ({ page }) => {
  await page.goto('/');
  await settle(page, 'pyramus-thisbe');
  await expect(page.getByRole('button', { name: 'I: The crack in the wall, Rhetorical Analysis Essay' })).toBeVisible();
});

test('a legend button opens its work and focus returns to it after closing', async ({ page }) => {
  await page.goto('/');
  const legendButton = page.locator('[data-legend-work="art-critique"]');
  await legendButton.scrollIntoViewIfNeeded();
  await legendButton.click();
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(legendButton).toBeFocused();
});

test('Back closes a reader opened from the gallery', async ({ page }) => {
  await page.goto('/');
  const legendButton = page.locator('[data-legend-work="dear-venus"]');
  await legendButton.scrollIntoViewIfNeeded();
  await legendButton.click();
  await expect(page.getByRole('dialog', { name: 'Dear Venus' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('nav anchors land on each painting', async ({ page, isMobile }) => {
  test.skip(isMobile, 'nav links are in the menu on phones; covered by shell.spec');
  await page.goto('/');
  await page.getByRole('navigation', { name: 'Exhibition' }).getByRole('link', { name: 'III · Thisbe', exact: true }).click();
  await expect(page.locator('#scene-pyramus-thisbe [data-frame]')).toBeInViewport({ ratio: 0.5 });
  await scrollSettled(page);
  const { navBottom, lampTop, rem } = await page.evaluate(() => ({
    navBottom: document.querySelector('[data-nav]')!.getBoundingClientRect().bottom,
    lampTop: document.querySelector('#scene-pyramus-thisbe [data-lamp]')!.getBoundingClientRect().top,
    rem: parseFloat(getComputedStyle(document.documentElement).fontSize),
  }));
  expect(lampTop, 'the lamp lands below the nav').toBeGreaterThanOrEqual(navBottom + 0.5 * rem - 0.5);
});

/** Resolves once the scroll position has not moved for several frames (a hash landing, instant or smooth). */
async function scrollSettled(page: Page) {
  await page.evaluate(
    () =>
      new Promise<void>((resolve) => {
        let last = -1;
        let still = 0;
        const tick = () => {
          still = window.scrollY === last ? still + 1 : 0;
          last = window.scrollY;
          if (still >= 12) resolve();
          else requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
      }),
  );
}

// After a nav click or a hash load the whole lamp bar of the room's painting sits below the fixed nav, with air.
const LANDING_SIZES = [
  { width: 1280, height: 720 },
  { width: 1440, height: 900 },
  { width: 1536, height: 864 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 390, height: 844 },
  { width: 360, height: 640 },
];
const ROOMS = ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe'] as const;

for (const size of LANDING_SIZES) {
  test(`a room's lamp lands clear of the nav at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    for (const room of ROOMS) {
      await page.goto('about:blank');
      await page.goto(`/#${room}`);
      await expect(page.locator(`#scene-${room} [data-lamp]`)).toBeAttached();
      await scrollSettled(page);
      const m = await page.evaluate((id) => {
        const nav = document.querySelector('[data-nav]')!.getBoundingClientRect();
        const lamp = document.querySelector(`#scene-${id} [data-lamp]`)!.getBoundingClientRect();
        const frame = document.querySelector(`#scene-${id} [data-frame]`)!.getBoundingClientRect();
        const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
        return { navBottom: nav.bottom, lampTop: lamp.top, frameBottom: frame.bottom, vh: window.innerHeight, rem };
      }, room);
      expect.soft(m.lampTop, `${room} lamp top vs nav bottom`).toBeGreaterThanOrEqual(m.navBottom + 0.5 * m.rem - 0.5);
      // On a phone the frame can be taller than what is left of the viewport: only the lamp is required there.
      if (size.width > 760) expect.soft(m.frameBottom, `${room} frame bottom`).toBeLessThanOrEqual(m.vh);
    }
  });
}

for (const size of [
  { width: 1280, height: 720 },
  { width: 360, height: 640 },
]) {
  test(`hotspot labels stay inside their painting at ${size.width}x${size.height}`, async ({ page }) => {
    await page.setViewportSize(size);
    await page.goto('/');
    for (const scene of ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe']) {
      await settle(page, scene);
      const frame = (await page.locator(`#scene-${scene} [data-frame]`).boundingBox())!;
      for (const hotspot of await page.locator(`#scene-${scene} button[data-work]`).all()) {
        await hotspot.evaluate((el) => el.focus({ preventScroll: true }));
        const tag = hotspot.locator('span').nth(1);
        await expect(tag).toHaveCSS('opacity', '1');
        const box = (await tag.boundingBox())!;
        expect(box.x, `${scene} label left edge`).toBeGreaterThanOrEqual(frame.x - 1);
        expect(box.x + box.width, `${scene} label right edge`).toBeLessThanOrEqual(frame.x + frame.width + 1);
        expect(box.y, `${scene} label top edge`).toBeGreaterThanOrEqual(frame.y - 1);
        expect(box.y + box.height, `${scene} label bottom edge`).toBeLessThanOrEqual(frame.y + frame.height + 1);
      }
    }
  });
}
