import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { alphaOver, contrastRatio, type Rgb } from '../../src/lib/colour.ts';
import { AA } from '../../src/lib/daylight.ts';
import { centreOn } from './helpers.ts';

const ROOMS = [
  { id: 'ars-amatoria', tone: 'day', wall: '200 186 158', title: 'rgb(37, 35, 30)', first: true },
  { id: 'apollo-daphne', tone: 'night', wall: '70 38 22', title: 'rgb(233, 223, 201)', first: false },
  { id: 'pyramus-thisbe', tone: 'night', wall: '15 10 14', title: 'rgb(233, 223, 201)', first: false },
] as const;

/** Reads "rgb(r, g, b)", "rgba(r, g, b, a)" or "color(srgb r g b / a)" (what color-mix computes to) as channels and alpha. */
function parseColour(css: string): { rgb: Rgb; alpha: number } {
  const srgb = /^color\(srgb\s+([\d.e-]+)\s+([\d.e-]+)\s+([\d.e-]+)(?:\s*\/\s*([\d.e-]+))?\)$/.exec(css);
  if (srgb) {
    const [r, g, b] = [srgb[1], srgb[2], srgb[3]].map((v) => Number(v) * 255);
    return { rgb: [r, g, b], alpha: srgb[4] === undefined ? 1 : Number(srgb[4]) };
  }
  const legacy = /^rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)(?:\s*[,/]\s*([\d.]+))?\s*\)$/.exec(css);
  if (!legacy) throw new Error(`Unreadable colour: ${css}`);
  return { rgb: [Number(legacy[1]), Number(legacy[2]), Number(legacy[3])], alpha: legacy[4] === undefined ? 1 : Number(legacy[4]) };
}

/** Every element in the room that owns visible text (not the painting, not decorative), with its colour and its opacity chain. */
function textElements(page: Page, sceneSelector: string) {
  return page.locator(sceneSelector).evaluate((scene) => {
    const found: { label: string; color: string; opacity: number }[] = [];
    for (const el of scene.querySelectorAll<HTMLElement>('*')) {
      if (el.closest('[data-decorative], [data-frame]')) continue;
      const ownText = [...el.childNodes].some((n) => n.nodeType === Node.TEXT_NODE && n.textContent!.trim() !== '');
      if (!ownText) continue;
      let opacity = 1;
      for (let node: HTMLElement | null = el; node && node !== scene.parentElement; node = node.parentElement) {
        opacity *= Number(getComputedStyle(node).opacity);
      }
      found.push({ label: `${el.tagName.toLowerCase()} "${el.textContent!.trim().slice(0, 24)}"`, color: getComputedStyle(el).color, opacity });
    }
    return found;
  });
}

test('the hero is noon: pale stone wall and dark ink', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('header[data-tone="day"][data-day="0"]')).toHaveCount(1);
  // The canvas (html) is noon for overscroll; the hero paints noon itself; the body is night below the last room.
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(200, 186, 158)');
  await expect(page.locator('header')).toHaveCSS('background-color', 'rgb(200, 186, 158)');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgb(15, 10, 14)');
  await expect(page.locator('h1')).toHaveCSS('color', 'rgb(37, 35, 30)');
});

for (const room of ROOMS) {
  test(`room ${room.id} paints its own wall, text tone and text plates`, async ({ page }) => {
    await page.goto('/');
    const scene = page.locator(`#scene-${room.id}`);
    await expect(scene).toHaveAttribute('data-tone', room.tone);
    const wall = await scene.evaluate((el) => getComputedStyle(el).getPropertyValue('--room-wall').trim());
    expect(wall).toBe(room.wall);
    if (room.first) {
      // Its predecessor (the hero) is already this colour: a solid wall, no band.
      await expect(scene).toHaveCSS('background-color', `rgb(${room.wall.split(' ').join(', ')})`);
    } else {
      expect(await scene.evaluate((el) => getComputedStyle(el).backgroundImage)).toContain('linear-gradient');
    }
    const title = scene.locator('h2');
    await expect(title).toHaveCSS('color', room.title);
    const textPlate = await title.evaluate((el) => getComputedStyle(el.parentElement!, '::before').content);
    expect(textPlate).not.toBe('none');
    const tombPlate = await scene.locator('p', { hasText: 'Credit' }).evaluate((el) => getComputedStyle(el, '::before').content);
    expect(tombPlate).not.toBe('none');
  });
}

test.describe('contrast in every room', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const room of ROOMS) {
    test(`every text element in ${room.id} clears AA over the room wall`, async ({ page }) => {
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const scene = `#scene-${room.id}`;
      const wallChannels = await page.locator(scene).evaluate((el) => getComputedStyle(el).getPropertyValue('--room-wall').trim());
      const wall = wallChannels.split(' ').map(Number) as unknown as Rgb;
      const elements = await textElements(page, scene);
      // kicker, title, tagline, lede, credit line (b, i, a and the text around them), legend numerals and works
      expect(elements.length).toBeGreaterThanOrEqual(8);
      const failures: string[] = [];
      for (const { label, color, opacity } of elements) {
        const { rgb, alpha } = parseColour(color);
        const ratio = contrastRatio(alphaOver(rgb, alpha * opacity, wall), wall);
        if (ratio < AA) failures.push(`${label}: ${ratio.toFixed(2)} < ${AA}`);
      }
      expect(failures).toEqual([]);
    });

    test(`no axe contrast violations with ${room.id} centred`, async ({ page }) => {
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const results = await new AxeBuilder({ page }).withRules(['color-contrast']).exclude('[data-decorative]').analyze();
      expect(results.violations.flatMap((v) => v.nodes.map((n) => `${v.id}: ${n.target.join(' ')}`))).toEqual([]);
    });
  }
});

test.describe('plates stay out of the way', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const room of ROOMS) {
    test(`stacked at 390px, the ${room.id} text plate starts below the credit line`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const { plateTop, tombBottom } = await page.locator(`#scene-${room.id}`).evaluate((scene) => {
        const text = scene.querySelector<HTMLElement>('h2')!.parentElement!;
        const tomb = [...scene.querySelectorAll<HTMLElement>('p')].find((p) => p.textContent!.includes('Credit'))!;
        return {
          plateTop: text.getBoundingClientRect().top + parseFloat(getComputedStyle(text, '::before').top),
          tombBottom: tomb.getBoundingClientRect().bottom,
        };
      });
      expect(plateTop).toBeGreaterThanOrEqual(tombBottom);
    });

    test(`side by side at 1280px, the ${room.id} text plate stops short of the painting`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const { plate, frame } = await page.locator(`#scene-${room.id}`).evaluate((scene) => {
        const text = scene.querySelector<HTMLElement>('h2')!.parentElement!;
        const style = getComputedStyle(text, '::before');
        const box = text.getBoundingClientRect();
        const left = box.left + parseFloat(style.left);
        const f = scene.querySelector('[data-frame]')!.getBoundingClientRect();
        return { plate: { left, right: left + parseFloat(style.width) }, frame: { left: f.left, right: f.right } };
      });
      expect(plate.left >= frame.right || plate.right <= frame.left).toBe(true);
    });
  }
});
