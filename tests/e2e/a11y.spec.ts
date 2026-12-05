import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { centreOn, cssVar, scrollToEndOfDay } from './helpers.ts';

// Already covered elsewhere, so not repeated here: text contrast per room (tones.spec), paintings never
// tinted (art-light.spec), reduced-motion geometry at rest (daylight.spec), nav overflow (shell.spec), the scroll guide (guide.spec),
// axe on the paper sections and the skip link (archive.spec).

const SCENES = ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe'] as const;

function seriousViolations(results: Awaited<ReturnType<AxeBuilder['analyze']>>): string[] {
  return results.violations
    .filter((v) => v.impact === 'serious' || v.impact === 'critical')
    .map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`);
}

const scrollWidth = (page: Page) => page.evaluate(() => document.documentElement.scrollWidth);

/** Scrolls a scene's painting to the middle of the viewport and waits for it to settle (hotspots live). */
async function settle(page: Page, scene: string) {
  await centreOn(page, `#scene-${scene} [data-frame]`);
  await expect(page.locator(`#scene-${scene}`)).toHaveAttribute('data-settled', '');
}

test('no serious or critical axe violations on the page', async ({ page }) => {
  // Contrast is judged on the composed state, not mid-fade: reduced motion shows every element at rest.
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const results = await new AxeBuilder({ page }).exclude('[data-decorative]').analyze();
  expect(seriousViolations(results)).toEqual([]);
});

test('no serious or critical axe violations in the open reader', async ({ page }) => {
  await page.goto('/?work=art-critique');
  await expect(page.getByRole('dialog')).toBeVisible();
  const results = await new AxeBuilder({ page }).include('dialog').analyze();
  expect(seriousViolations(results)).toEqual([]);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('every hotspot is visible and opens its work without scroll animation', async ({ page }) => {
    await page.goto('/');
    const hotspots = page.locator('[data-scene] button[data-work]');
    await expect(hotspots).toHaveCount(6);
    for (let i = 0; i < 6; i++) {
      const hotspot = hotspots.nth(i);
      await hotspot.scrollIntoViewIfNeeded();
      await expect(hotspot).toHaveCSS('opacity', '1');
      await hotspot.click();
      await expect(page.getByRole('dialog')).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(page.getByRole('dialog')).toBeHidden();
    }
  });

  test('paintings are at rest (no zoom)', async ({ page }) => {
    await page.goto('/');
    for (const scene of SCENES) {
      const plane = page.locator(`#scene-${scene} [data-frame] > div`).first();
      await centreOn(page, `#scene-${scene}`);
      await expect(plane).toHaveCSS('transform', /none|matrix\(1, 0, 0, 1, 0, 0\)/);
    }
  });

  test('the hero does not move or fade with scroll', async ({ page }) => {
    await page.goto('/');
    const inner = page.locator('header h1').locator('..');
    const at = () => inner.evaluate((el) => ({ t: getComputedStyle(el).transform, o: getComputedStyle(el).opacity }));
    const top = await at();
    expect(top.o).toBe('1');
    await page.evaluate(() => window.scrollTo({ top: window.innerHeight * 0.6, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBeGreaterThan(100);
    expect(await at()).toEqual(top);
  });

  test('CSS animations and transitions are off and scrolling is not smooth', async ({ page }) => {
    await page.goto('/');
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).scrollBehavior)).toBe('auto');
    await expect(page.locator('h1')).toHaveCSS('opacity', '1');
    const long = await page.evaluate(() => {
      const slow: string[] = [];
      for (const el of document.querySelectorAll('*')) {
        for (const pseudo of [null, '::before', '::after']) {
          const s = getComputedStyle(el, pseudo);
          const longest = (list: string) => Math.max(...list.split(',').map((t) => parseFloat(t) * (t.trim().endsWith('ms') ? 1 : 1000)));
          if (longest(s.animationDuration) > 1 || longest(s.transitionDuration) > 1) {
            slow.push(`${el.tagName}.${el.className}${pseudo ?? ''}`);
          }
        }
      }
      return slow;
    });
    expect(long).toEqual([]);
  });

  test('the light still follows scroll: colour, lamp, nav tone and hour', async ({ page }) => {
    await page.goto('/');
    expect(Number(await cssVar(page, '--lamp'))).toBe(0);
    await centreOn(page, '#scene-pyramus-thisbe');
    await expect.poll(async () => Number(await cssVar(page, '--lamp'))).toBeGreaterThan(0.5);
    await expect(page.locator('nav[data-nav]')).toHaveAttribute('data-tone', 'night');
    await expect(page.locator('[data-hour-latin]')).toHaveText('PRIMA VIGILIA');
    await scrollToEndOfDay(page);
    await expect.poll(() => cssVar(page, '--nav-bg')).toBe('15 10 14');
  });
});

test('keyboard: Tab reaches a hotspot, Enter opens it, Escape returns focus', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'keyboard flow is a desktop check');
  test.skip(browserName === 'webkit', 'Safari does not Tab to links or buttons by default (needs Option+Tab)');
  await page.goto('/');
  const hotspot = page.locator('#scene-apollo-daphne button[data-work="art-critique"]');
  // Start on the last focusable element before the hotspot, then Tab like a visitor would.
  await hotspot.evaluate((el) => {
    const all = [...document.querySelectorAll<HTMLElement>('a[href], button, [tabindex="0"]')];
    all[all.indexOf(el as HTMLElement) - 1].focus();
  });
  await page.keyboard.press('Tab');
  await expect(hotspot).toBeFocused();
  // A focused hotspot is shown even though its painting has not settled, and so is its label.
  await expect(hotspot).toHaveCSS('opacity', '1');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(hotspot).toBeFocused();
});

test('keyboard only: skip link, archive, open a work, Escape returns focus to the row', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'keyboard flow is a desktop check');
  test.skip(browserName === 'webkit', 'Safari does not Tab to links or buttons by default (needs Option+Tab)');
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to the archive' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#bibliotheca')).toBeInViewport();
  // The skip link is a fragment link: the next Tab continues from the archive, not from the top.
  const row = page.locator('#bibliotheca button').first();
  for (let i = 0; i < 6 && !(await row.evaluate((el) => el === document.activeElement)); i++) await page.keyboard.press('Tab');
  await expect(row).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog')).toBeVisible();
  // Focus moved into the dialog. The page behind is inert: Tab never lands on it (a dialog with two
  // controls cycles through the browser's own chrome, which reports <body> as the active element).
  expect(await page.evaluate(() => !!document.activeElement?.closest('dialog'))).toBe(true);
  for (let i = 0; i < 5; i++) {
    await page.keyboard.press('Tab');
    expect(await page.evaluate(() => !document.activeElement?.closest('main, nav, footer, a.skip-link'))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  // Closing steps back in history to /#bibliotheca; the browser clears focus after that, so let two frames
  // pass before looking (this failed before App.restoreFocus re-applied focus after popstate).
  await expect(page).toHaveURL(/\/#bibliotheca$/);
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await expect(row).toBeFocused();
  // toBeFocused retries, so focus that lands briefly and is then cleared could pass: it must still hold.
  await page.waitForTimeout(300);
  await expect(row).toBeFocused();
});

test.describe('small and zoomed viewports', () => {
  test.use({ reducedMotion: 'reduce' });

  test('nothing overflows horizontally at 320px, hero to colophon', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/');
    expect(await scrollWidth(page)).toBeLessThanOrEqual(320);
    for (const scene of SCENES) {
      await centreOn(page, `#scene-${scene}`);
      expect(await scrollWidth(page), `${scene} at 320px`).toBeLessThanOrEqual(320);
    }
    await page.locator('footer').scrollIntoViewIfNeeded();
    expect(await scrollWidth(page)).toBeLessThanOrEqual(320);
  });

  test('the reader fits and closes at 320px', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 700 });
    await page.goto('/?work=art-critique&part=audio');
    const dialog = page.getByRole('dialog', { name: 'Art Critique & Audio Guide' });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    const close = dialog.getByRole('button', { name: 'Close reader' });
    await expect(close).toBeInViewport({ ratio: 1 });
    await close.click();
    await expect(dialog).toBeHidden();
  });

  // 200% browser zoom on a 1280x720 window leaves a 640x360 CSS-pixel viewport.
  test('at 200% zoom the page reflows and the reader is usable', async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 360 });
    await page.goto('/');
    expect(await scrollWidth(page)).toBeLessThanOrEqual(640);
    for (const scene of SCENES) {
      await centreOn(page, `#scene-${scene}`);
      expect(await scrollWidth(page), `${scene} at 200% zoom`).toBeLessThanOrEqual(640);
    }
    await page.goto('/?work=dear-venus');
    const dialog = page.getByRole('dialog', { name: 'Dear Venus' });
    await expect(dialog).toBeVisible();
    expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(true);
    await expect(dialog.getByRole('button', { name: 'Close reader' })).toBeInViewport({ ratio: 1 });
    // The text scrolls inside the dialog: scrolling to its end reaches the last paragraph.
    await dialog.evaluate((el) => el.scrollTo({ top: el.scrollHeight, behavior: 'instant' }));
    await expect.poll(() => dialog.evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
    await expect(dialog.getByRole('button', { name: 'Close reader' })).toBeInViewport({ ratio: 1 });
  });

  test('hotspots stay on their objects when the window is resized', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    const scene = '#scene-pyramus-thisbe';
    const hotspot = page.locator(`${scene} button[data-work="babylonian-chronicle"]`);
    const onObject = async () => {
      const frame = (await page.locator(`${scene} [data-frame]`).boundingBox())!;
      const box = (await hotspot.boundingBox())!;
      return {
        x: (box.x + box.width / 2 - frame.x) / frame.width,
        y: (box.y + box.height / 2 - frame.y) / frame.height,
      };
    };
    await settle(page, 'pyramus-thisbe');
    const before = await onObject();
    expect(before.x).toBeCloseTo(0.6, 2);
    expect(before.y).toBeCloseTo(0.765, 2);
    for (const size of [{ width: 900, height: 700 }, { width: 390, height: 844 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(size);
      await settle(page, 'pyramus-thisbe');
      await expect.poll(onObject, { message: `hotspot at ${size.width}px` }).toEqual({
        x: expect.closeTo(0.6, 2),
        y: expect.closeTo(0.765, 2),
      });
    }
  });
});

test('a painting that fails to load shows its title and the legend still works', async ({ page }) => {
  await page.route('**/art/thisbe.jpg', (route) => route.abort());
  await page.goto('/');
  const fallback = page.locator('#scene-pyramus-thisbe [data-frame]').getByRole('img', { name: /Thisbe/ });
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect(fallback).toBeVisible();
  await expect(fallback).toContainText('Thisbe');
  await expect(page.locator('#scene-pyramus-thisbe [data-frame] img')).toHaveCount(0);
  const legend = page.locator('[data-legend-work="babylonian-chronicle"]');
  await legend.scrollIntoViewIfNeeded();
  await legend.click();
  await expect(page.getByRole('dialog', { name: 'The Babylonian Chronicle' })).toBeVisible();
});
