import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { alphaOver, contrastRatio, type Rgb } from '../../src/lib/colour.ts';
import { AA, TEXT_FLOOR } from '../../src/lib/daylight.ts';
import { centreOn, cssVar, daySpan, parseColour, scrollToY } from './helpers.ts';

const ROOMS = [
  { id: 'ars-amatoria', tone: 'day', plain: true, title: 'rgb(37, 35, 30)' },
  { id: 'apollo-daphne', tone: 'night', plain: false, title: 'rgb(233, 223, 201)' },
  { id: 'pyramus-thisbe', tone: 'night', plain: false, title: 'rgb(233, 223, 201)' },
] as const;

/** The placards' face right now (useDaylight's --placard). */
async function currentPlacard(page: Page): Promise<Rgb> {
  const channels = await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--placard').trim());
  return channels.split(' ').map(Number) as unknown as Rgb;
}

/** How a placard is drawn: its face colour, mask, bevel and shadow. */
function placardLook(el: Element) {
  const face = getComputedStyle(el, '::before');
  const shadow = getComputedStyle(el, '::after');
  return {
    content: face.content,
    face: face.backgroundColor,
    mask: face.getPropertyValue('mask-image') || face.getPropertyValue('-webkit-mask-image'),
    bevel: face.boxShadow,
    shadow: shadow.content,
  };
}

/** Every element in the room that owns visible text (not the painting, not decorative), with its colour and its opacity chain. */
async function textElements(page: Page, sceneSelector: string) {
  // Reduced motion gives every property a 0.01ms transition, so a colour read in the frame a tone flips can be
  // caught mid-way (computed as oklab, or still the old tone's). Wait until the room has no transition running.
  await page.locator(sceneSelector).evaluate(async (scene) => {
    const running = () => scene.getAnimations({ subtree: true }).some((a) => a instanceof CSSTransition);
    await new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    while (running()) await new Promise((done) => requestAnimationFrame(done));
  });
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
  // The canvas (html) is noon for overscroll; the hero paints noon itself; the body is transparent over the fixed wall.
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).backgroundColor)).toBe('rgb(200, 186, 158)');
  await expect(page.locator('header')).toHaveCSS('background-color', 'rgb(200, 186, 158)');
  await expect(page.locator('body')).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)');
  await expect(page.locator('h1')).toHaveCSS('color', 'rgb(37, 35, 30)');
});

for (const room of ROOMS) {
  test(`room ${room.id} takes the day's tone at its reading position, and its text sits on bronze placards`, async ({ page }) => {
    await page.goto('/');
    await centreOn(page, `#scene-${room.id}`);
    const scene = page.locator(`#scene-${room.id}`);
    await expect(scene).toHaveAttribute('data-tone', room.tone);
    expect(await scene.getAttribute('data-plain')).toBe(room.plain ? '' : null);
    await expect(scene.locator('h2')).toHaveCSS('color', room.title);
    const placards = scene.locator('[data-placard]');
    await expect(placards).toHaveCount(2);
    const face = `rgb(${(await currentPlacard(page)).join(', ')})`;
    for (const placard of await placards.all()) {
      const look = await placard.evaluate(placardLook);
      expect(look.content).not.toBe('none');
      expect(look.face).toBe(face);
      expect(look.mask).toBe('none');
      expect(look.bevel).not.toBe('none');
      expect(look.shadow).not.toBe('none');
    }
  });
}

test('the text tone flips once, between Room I and Room II, and every room flips together', async ({ page }) => {
  await page.goto('/');
  // The web fonts reflow the rooms when they arrive, which moves the span measured below.
  await page.evaluate(() => document.fonts.ready);
  const { start, mid } = await daySpan(page);
  const tones = () => page.locator('[data-scene]').evaluateAll((els) => els.map((el) => el.getAttribute('data-tone')));
  const seen: string[] = [];
  for (let i = 0; i <= 20; i++) {
    await scrollToY(page, start + ((mid - start) * i) / 20);
    await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5 * (i / 20), 2);
    const now = await tones();
    expect(new Set(now).size, `rooms disagree at step ${i}: ${now.join(', ')}`).toBe(1);
    if (seen.at(-1) !== now[0]) seen.push(now[0]!);
  }
  expect(seen).toEqual(['day', 'night']);
});

test.describe('contrast', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const room of ROOMS) {
    test(`every text element in ${room.id} clears AA on its placard with the room centred`, async ({ page }) => {
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const scene = `#scene-${room.id}`;
      await expect(page.locator(scene)).toHaveAttribute('data-tone', room.tone);
      const wall = await currentPlacard(page);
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

  test('through the middle browns, text in Rooms I and II never drops below the 3:1 floor on its placard', async ({ page }) => {
    await page.goto('/');
    // The web fonts reflow the rooms when they arrive, which moves the span measured below.
    await page.evaluate(() => document.fonts.ready);
    const { start, mid } = await daySpan(page);
    for (let i = 0; i <= 32; i++) {
      await scrollToY(page, start + ((mid - start) * i) / 32);
      await expect.poll(async () => Number(await cssVar(page, '--day'))).toBeCloseTo(0.5 * (i / 32), 2);
      const wall = await currentPlacard(page);
      for (const room of ['ars-amatoria', 'apollo-daphne']) {
        for (const { label, color, opacity } of await textElements(page, `#scene-${room}`)) {
          const { rgb, alpha } = parseColour(color);
          const ratio = contrastRatio(alphaOver(rgb, alpha * opacity, wall), wall);
          expect(ratio, `${room} ${label} at day ${await cssVar(page, '--day')}`).toBeGreaterThanOrEqual(TEXT_FLOOR);
        }
      }
    }
  });
});

test.describe('placards stay out of the way', () => {
  test.use({ reducedMotion: 'reduce' });

  for (const room of ROOMS) {
    test(`stacked at 390px, the ${room.id} text placard starts below the credit line`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const { placardTop, tombBottom } = await page.locator(`#scene-${room.id}`).evaluate((scene) => {
        const text = scene.querySelector<HTMLElement>('[data-placard]:not(p)')!;
        const tomb = scene.querySelector<HTMLElement>('p[class*="tomb"]')!;
        return {
          placardTop: text.getBoundingClientRect().top + parseFloat(getComputedStyle(text, '::before').top),
          tombBottom: tomb.getBoundingClientRect().bottom,
        };
      });
      expect(placardTop).toBeGreaterThanOrEqual(tombBottom);
    });

    test(`side by side at 1280px, the ${room.id} text placard stops short of the painting`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      await centreOn(page, `#scene-${room.id}`);
      const { placard, frame } = await page.locator(`#scene-${room.id}`).evaluate((scene) => {
        const text = scene.querySelector<HTMLElement>('[data-placard]:not(p)')!;
        const style = getComputedStyle(text, '::before');
        const box = text.getBoundingClientRect();
        const left = box.left + parseFloat(style.left);
        const f = scene.querySelector('[data-frame]')!.getBoundingClientRect();
        return { placard: { left, right: left + parseFloat(style.width) }, frame: { left: f.left, right: f.right } };
      });
      expect(placard.left >= frame.right || placard.right <= frame.left).toBe(true);
    });
  }

  test('the credit placard sits above the painting\'s cast shadow', async ({ page }) => {
    await page.goto('/');
    for (const room of ROOMS) await expect(page.locator(`#scene-${room.id} p[data-placard]`)).toHaveCSS('z-index', '0');
  });
});
