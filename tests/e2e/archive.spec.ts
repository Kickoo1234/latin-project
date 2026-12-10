import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const TITLES = [
  'Context Essay', 'Literary Translation', 'Rhetorical Analysis Essay',
  'Dear Venus', 'Art Critique & Audio Guide', 'The Babylonian Chronicle',
  'Obituary', 'Advertisement',
];

test('Bibliotheca lists all eight works', async ({ page }) => {
  await page.goto('/#bibliotheca');
  const archive = page.locator('#bibliotheca');
  for (const title of TITLES) {
    await expect(archive.getByRole('button', { name: new RegExp(`^${escape(title)}`) })).toBeVisible();
  }
});

test('the recording and the investigation board have their own rows', async ({ page }) => {
  await page.goto('/#bibliotheca');
  const archive = page.locator('#bibliotheca');
  await expect(archive.getByRole('list', { name: 'Parts of Art Critique & Audio Guide' }).getByRole('button', { name: 'Audio guide' })).toBeVisible();
  await expect(archive.getByRole('list', { name: 'Parts of The Babylonian Chronicle' }).getByRole('button', { name: 'Investigation board' })).toBeVisible();
});

test('the audio-guide row opens the reader at the recording', async ({ page }) => {
  await page.goto('/#bibliotheca');
  await page.locator('#bibliotheca').getByRole('list', { name: 'Parts of Art Critique & Audio Guide' }).getByRole('button', { name: 'Audio guide' }).click();
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await expect(page).toHaveURL(/\?work=art-critique&part=audio(#.*)?$/);
  await expect(page.locator('#part-audio')).toBeInViewport();
});

test('creative additions have their own anchor', async ({ page }) => {
  await page.goto('/#creative');
  await expect(page.locator('#creative')).toBeInViewport();
});

test('a deep link to Fontes lands on it', async ({ page }) => {
  await page.goto('/#fontes');
  await expect(page.locator('#fontes')).toBeInViewport();
});

test('Fontes holds the full citations, all verified, under Artworks and Research only', async ({ page }) => {
  await page.goto('/#fontes');
  const fontes = page.locator('#fontes');
  await expect(page.locator('#source-princeton-mosaic')).toContainText('Princeton University Art Museum');
  await expect(page.locator('#source-scholtz-ovid-study-guide')).toContainText('Scholtz, Andrew.');
  await expect(fontes.getByRole('heading', { level: 3 })).toHaveText(['Artworks & images', 'Research']);
  await expect(fontes).not.toContainText('[needs-');
});

// The citation must land clear of the fixed nav: its first line (the artist's name) is what a reader looks for.
for (const [scene, source] of [['ars-amatoria', 'alma-tadema-pleading'], ['apollo-daphne', 'waterhouse-apollo-daphne']]) {
  for (const size of [{ width: 1280, height: 800 }, { width: 390, height: 844 }]) {
    test(`the ${scene} credit lands its citation below the nav at ${size.width}px`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto('/');
      await page.locator(`#scene-${scene}`).getByRole('link', { name: 'Credit' }).click();
      const citation = page.locator(`#source-${source}`);
      await expect(citation).toBeInViewport();
      // smooth scrolling: wait until the page has stopped moving
      let last = -1;
      await expect
        .poll(async () => {
          const y = await page.evaluate(() => window.scrollY);
          const still = y === last;
          last = y;
          return still;
        }, { intervals: [200] })
        .toBe(true);
      const { gap, hit } = await page.evaluate((id) => {
        const li = document.getElementById(id)!;
        const navBottom = document.querySelector('[data-nav]')!.getBoundingClientRect().bottom;
        const r = li.getBoundingClientRect();
        const el = document.elementFromPoint(r.left + 4, r.top + 4);
        return { gap: r.top - navBottom, hit: !!el && li.contains(el) };
      }, `source-${source}`);
      expect(gap).toBeGreaterThanOrEqual(0);
      expect(hit).toBe(true);
    });
  }
}

test('the colophon names the course and credits every image', async ({ page }) => {
  await page.goto('/');
  const colophon = page.getByRole('contentinfo');
  await expect(colophon).toContainText('Advanced Latin Literature · December 2026');
  for (const credit of ['Alma-Tadema', 'Waterhouse', 'Princeton University Art Museum']) {
    await expect(colophon).toContainText(credit);
  }
  await expect(colophon.getByRole('link', { name: /^Source: / })).toHaveCount(4);
  for (const id of ['alma-tadema-pleading', 'waterhouse-apollo-daphne', 'waterhouse-thisbe', 'princeton-mosaic']) {
    await expect(colophon.locator(`a[href="#source-${id}"]`)).toHaveCount(1);
    await expect(page.locator(`#source-${id}`)).toHaveCount(1);
  }
});

test('the skip link is the first tab stop and jumps to the archive', async ({ page, isMobile, browserName }) => {
  test.skip(isMobile, 'keyboard focus order is a desktop concern');
  test.skip(browserName === 'webkit', 'Safari does not Tab to links by default (needs Option+Tab)');
  await page.goto('/');
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to the archive' });
  await expect(skip).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#bibliotheca')).toBeInViewport();
});

test('the skip link is the first focusable element and targets the archive', async ({ page }) => {
  await page.goto('/');
  const first = await page.evaluate(() => {
    const el = document.querySelector<HTMLElement>('a[href], button, [tabindex="0"]');
    return { cls: el?.className, href: el?.getAttribute('href') };
  });
  expect(first).toEqual({ cls: 'skip-link', href: '#bibliotheca' });
});

test('nothing overflows horizontally at 320px', async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto('/#bibliotheca');
  await expect(page.locator('#bibliotheca')).toBeInViewport();
  for (const id of ['bibliotheca', 'fontes']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
  }
  await page.locator('footer').scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test('the paper sections and colophon have no axe violations', async ({ page }) => {
  await page.goto('/#bibliotheca');
  await expect(page.locator('#bibliotheca')).toBeInViewport();
  const results = await new AxeBuilder({ page }).include('#bibliotheca').include('#fontes').include('footer').analyze();
  expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)).toEqual([]);
});

test('a malformed hash still renders the page', async ({ page }) => {
  const errors: Error[] = [];
  page.on('pageerror', (error) => errors.push(error));
  await page.goto('/#%');
  await expect(page.getByRole('heading', { level: 1, name: 'OVIDIUS' })).toBeVisible();
  expect(errors).toEqual([]);
});

// The archive's paper meets the nav's hairline: no strip of dark wall between them, whichever way the visitor lands.
test.describe('landing on the archive', () => {
  test.use({ reducedMotion: 'reduce' }); // instant anchor jumps, so the landing can be read at once

  /** The paper's top against the nav's bottom edge, in px (0 = flush, negative = the paper tucks under the bar). */
  const paperBelowNav = (page: import('@playwright/test').Page) =>
    page.evaluate(() => {
      const nav = document.querySelector('nav[data-nav]')!.getBoundingClientRect();
      const paper = document.getElementById('bibliotheca')!.getBoundingClientRect();
      return paper.top - nav.bottom;
    });

  const expectFlush = async (page: import('@playwright/test').Page, how: string) => {
    await expect.poll(() => page.evaluate(() => location.hash), how).toBe('#bibliotheca');
    // Settled: the scroll has stopped moving.
    await expect
      .poll(async () => {
        const a = await page.evaluate(() => window.scrollY);
        await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
        return (await page.evaluate(() => window.scrollY)) - a;
      }, how)
      .toBe(0);
    await expect.poll(() => page.evaluate(() => window.scrollY), how).toBeGreaterThan(100);
    const gap = await paperBelowNav(page);
    // At or above the bar's bottom edge, and less than 4px above it.
    expect(gap, `${how}: the paper's top against the nav's bottom edge`).toBeLessThanOrEqual(0);
    expect(gap, `${how}: the paper's top against the nav's bottom edge`).toBeGreaterThan(-4);
  };

  test('a nav link (the Menu link on a phone) lands flush under the nav', async ({ page, isMobile }) => {
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const nav = page.getByRole('navigation', { name: 'Exhibition' });
    if (isMobile) await nav.getByRole('button', { name: 'Menu' }).click();
    await nav.getByRole('link', { name: 'Bibliotheca', exact: true }).click();
    await expectFlush(page, 'nav link');
  });

  test("the guide's Bibliotheca stop lands flush under the nav", async ({ page, isMobile }) => {
    test.skip(isMobile, 'the guide shows only its line and marker on phones');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    await page.locator('[data-guide] [data-stop="#bibliotheca"] a').click();
    await expectFlush(page, 'guide stop');
  });

  test('the deep link /#bibliotheca lands flush under the nav', async ({ page }) => {
    await page.goto('/#bibliotheca');
    await page.evaluate(() => document.fonts.ready);
    await expectFlush(page, 'deep link');
  });
});
