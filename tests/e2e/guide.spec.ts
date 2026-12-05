import { expect, test, type Page } from '@playwright/test';
import { alphaOver, contrastRatio, relativeLuminance, type Rgb } from '../../src/lib/colour.ts';
import { AA } from '../../src/lib/daylight.ts';
import { centreOn, parseColour, pngPixels, scrollToY, twoFrames } from './helpers.ts';

const STOPS = [
  { href: '#ars-amatoria', label: 'I' },
  { href: '#apollo-daphne', label: 'II' },
  { href: '#pyramus-thisbe', label: 'III' },
  { href: '#bibliotheca', label: 'Bibliotheca' },
  { href: '#fontes', label: 'Fontes' },
] as const;

const maxScroll = (page: Page) => page.evaluate(() => document.documentElement.scrollHeight - window.innerHeight);

/** Where the marker is drawn, as a share of the guide's height (0 at its top, 1 at its bottom). */
const drawnProgress = (page: Page) =>
  page.evaluate(() => {
    const guide = document.querySelector('[data-guide]')!.getBoundingClientRect();
    const marker = document.querySelector('[data-guide] [data-marker]')!.getBoundingClientRect();
    return (marker.top + marker.height / 2 - guide.top) / guide.height;
  });

/** A stop's tick centre against the marker's centre, in px. */
const markerToStop = (page: Page, href: string) =>
  page.evaluate((h) => {
    const stop = document.querySelector(`[data-guide] [data-stop="${h}"]`)!.getBoundingClientRect();
    const marker = document.querySelector('[data-guide] [data-marker]')!.getBoundingClientRect();
    return Math.abs(stop.top + stop.height / 2 - (marker.top + marker.height / 2));
  }, href);

test('the marker moves at one steady speed with the scroll, from the top of the page to the bottom', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (let i = 0; i <= 10; i++) {
    await scrollToY(page, Math.round(((await maxScroll(page)) * i) / 10));
    // Within 0.005 of the guide's height: about 3.5px on an 800px screen.
    await expect.poll(() => drawnProgress(page), `at ${i * 10}% of the page`).toBeCloseTo(i / 10, 2);
  }
});

test('the guide is decorative: hidden from assistive tech, with no tab stops', async ({ page }) => {
  await page.goto('/');
  const guide = page.locator('[data-guide]');
  await expect(guide).toHaveAttribute('aria-hidden', 'true');
  await expect(guide.locator('a')).toHaveCount(STOPS.length);
  for (const link of await guide.locator('a').all()) await expect(link).toHaveAttribute('tabindex', '-1');
  await expect(guide.locator('[tabindex]:not([tabindex="-1"]), button, input')).toHaveCount(0);
});

test('the hour follows the day', async ({ page }) => {
  await page.goto('/');
  const latin = page.locator('[data-guide] [data-hour-latin]');
  await expect(latin).toHaveText('HORA SEXTA');
  await centreOn(page, '#scene-apollo-daphne');
  await expect(latin).toHaveText('VESPER');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect(latin).toHaveText('PRIMA VIGILIA');
  await expect(page.locator('[data-guide] [data-hour-english]')).toHaveText('first watch');
});

test('the guide takes the rooms\' tone, then each label turns to ink once it is below the Bibliotheca\'s top edge', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the labels are hidden on phones; the tone itself is the same');
  await page.goto('/');
  const guide = page.locator('[data-guide]');
  const fontes = guide.locator('[data-stop="#fontes"]');
  const daphne = guide.locator('[data-stop="#apollo-daphne"]');
  await expect(guide).toHaveAttribute('data-tone', 'day');
  await expect(guide).toHaveAttribute('data-plain', '');
  await expect(fontes.locator('a')).toHaveCSS('color', 'rgb(37, 35, 30)');
  await centreOn(page, '#scene-pyramus-thisbe');
  await expect(guide).toHaveAttribute('data-tone', 'night');
  expect(await guide.getAttribute('data-plain')).toBeNull();
  await expect(fontes.locator('a')).toHaveCSS('color', 'rgb(233, 223, 201)');
  expect(await fontes.getAttribute('data-paper')).toBeNull();
  // With the Bibliotheca's top at mid-screen, the labels above that edge keep the night tone and the ones below it are ink.
  await page.locator('#bibliotheca').evaluate((el) => {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2, behavior: 'instant' });
  });
  await expect(fontes).toHaveAttribute('data-paper', '');
  await expect(fontes.locator('a')).toHaveCSS('color', 'rgb(37, 35, 30)');
  expect(await daphne.getAttribute('data-paper')).toBeNull();
  await expect(daphne.locator('a')).toHaveCSS('color', 'rgb(233, 223, 201)');
  // The guide itself no longer flips as a whole.
  expect(await guide.getAttribute('data-paper')).toBeNull();
});

const INK_RGB: Rgb = [37, 35, 30];

/**
 * The worst contrast of each shown label and the hour against what is drawn behind it (the glows, with the text
 * itself hidden). A label the Bibliotheca's top edge crosses (data-cut) is measured in two parts: above the edge
 * against the wall's text colour, below it against ink.
 */
async function worstContrasts(page: Page) {
  const texts = await page.evaluate(() => {
    const wall = getComputedStyle(document.querySelector('[data-guide]')!).color;
    return Array.from(document.querySelectorAll<HTMLElement>('[data-guide] [data-stop]:not([data-near]) a, [data-guide] [data-hour] > span'))
      .map((el) => {
        const r = el.getBoundingClientRect();
        const wrapper = el.closest<HTMLElement>('[data-stop], [data-hourbox]')!;
        const w = wrapper.getBoundingClientRect();
        return {
          name: el.textContent ?? '',
          paper: wrapper.hasAttribute('data-paper'),
          cut: wrapper.hasAttribute('data-cut'),
          // Where the edge falls, in viewport px (only meaningful when the wrapper is cut).
          edgeY: w.top + w.height / 2 + (parseFloat(wrapper.style.getPropertyValue('--ey')) || 0),
          wall,
          colour: getComputedStyle(el).color,
          box: { x: r.x, y: r.y, width: r.width, height: r.height },
        };
      })
      .filter((t) => t.box.width > 0 && t.box.y > 0 && t.box.y + t.box.height < window.innerHeight);
  });
  const hide = await page.addStyleTag({ content: '[data-guide] a, [data-guide] [data-hour] { visibility: hidden !important; }' });
  await twoFrames(page);
  const out: { name: string; paper: boolean; cut: boolean; colour: string; y: number; worst: number }[] = [];
  const worstOf = async (box: { x: number; y: number; width: number; height: number }, fg: Rgb) => {
    if (box.height < 1) return Infinity;
    const { width, height, data } = await pngPixels(page, await page.screenshot({ clip: box }));
    let worst = Infinity;
    for (let i = 0; i < width * height * 4; i += 4) worst = Math.min(worst, contrastRatio(fg, [data[i], data[i + 1], data[i + 2]] as Rgb));
    return worst;
  };
  for (const { name, paper, cut, edgeY, wall, colour, box } of texts) {
    let worst: number;
    if (cut) {
      const split = Math.min(box.y + box.height, Math.max(box.y, edgeY));
      // One pixel row either side of the edge is left out: which side of it a row belongs to depends on how the browser
      // rounds the edge to device pixels (WebKit and Chromium differ by a row).
      const above = await worstOf({ ...box, height: split - 1 - box.y }, parseColour(wall).rgb);
      const below = await worstOf({ ...box, y: split + 1, height: box.y + box.height - split - 1 }, INK_RGB);
      worst = Math.min(above, below);
    } else {
      worst = await worstOf(box, parseColour(colour).rgb);
    }
    out.push({ name, paper, cut, colour, y: Math.round(box.y), worst });
  }
  await hide.evaluate((el) => (el as Element).remove());
  return out;
}

test('the guide\'s text keeps AA over the wall and its stripes, with each room centred', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the labels and the hour are hidden on phones');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const scene of ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe']) {
    await centreOn(page, `#scene-${scene}`);
    await twoFrames(page);
    const found = await worstContrasts(page);
    expect(found.length, `${scene}: labels and hour found`).toBeGreaterThanOrEqual(4);
    for (const t of found) expect(t.worst, `${scene}: guide text ${t.name} ${t.colour} at y=${t.y}`).toBeGreaterThanOrEqual(AA);
  }
});

test('with the Bibliotheca\'s top edge mid-screen, a label above it and one below it both keep AA on their own glow', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the labels and the hour are hidden on phones');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  await page.locator('#bibliotheca').evaluate((el) => {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2, behavior: 'instant' });
  });
  await expect(page.locator('[data-guide] [data-stop="#fontes"]')).toHaveAttribute('data-paper', '');
  await twoFrames(page);
  const found = await worstContrasts(page);
  expect(found.some((t) => t.paper), 'a label on paper').toBe(true);
  expect(found.some((t) => !t.paper && !t.cut), 'a label above the edge').toBe(true);
  for (const t of found) expect(t.worst, `${t.cut ? 'across the edge' : t.paper ? 'on paper' : 'on the wall'}: ${t.name} ${t.colour} at y=${t.y}`).toBeGreaterThanOrEqual(AA);
});

test('a label the Bibliotheca\'s top edge crosses splits exactly at the edge: wall glow and text above, paper glow and ink below', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the labels are hidden on phones');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  const stop = page.locator('[data-guide] [data-stop="#bibliotheca"]');
  // Scroll until the edge is exactly at the label's centre (the guide is fixed, so the label does not move).
  await page.evaluate(() => {
    const centre = document.querySelector('[data-guide] [data-stop="#bibliotheca"]')!.getBoundingClientRect();
    const edge = document.getElementById('bibliotheca')!.getBoundingClientRect().top;
    window.scrollBy({ top: edge - (centre.top + centre.height / 2), behavior: 'instant' });
  });
  await expect(stop).toHaveAttribute('data-cut', '');
  await twoFrames(page);
  expect(Math.abs(parseFloat(await stop.evaluate((el) => el.style.getPropertyValue('--ey'))))).toBeLessThan(2);
  const found = await worstContrasts(page);
  const crossed = found.find((t) => t.name === 'Bibliotheca')!;
  expect(crossed.cut).toBe(true);
  expect(crossed.worst, 'the label across the edge').toBeGreaterThanOrEqual(AA);
  // The glow never paints over the other side: with the text hidden, just above the edge is dark wall all along the
  // glow, and just below it is paper (a paper glow on paper is invisible).
  const { glow, edge } = await page.evaluate(() => {
    const r = document.querySelector('[data-guide] [data-stop="#bibliotheca"] [data-glow]')!.getBoundingClientRect();
    return { glow: { x: r.x, width: r.width }, edge: document.getElementById('bibliotheca')!.getBoundingClientRect().top };
  });
  // The label's own text, as drawn: with the label hidden the same box shows only the glow, so what differs is the
  // text. Above the edge it is light (the wall's colour), below it dark (ink): a broken split, or transparent text,
  // fails here.
  const textBox = await page.locator('[data-guide] [data-stop="#bibliotheca"] a').evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height };
  });
  const withText = await pngPixels(page, await page.screenshot({ clip: textBox }));
  const hide = await page.addStyleTag({ content: '[data-guide] a { visibility: hidden !important; }' });
  await twoFrames(page);
  const withoutText = await pngPixels(page, await page.screenshot({ clip: textBox }));
  const textScale = withText.height / textBox.height;
  let lightAbove = 0;
  let darkBelow = 0;
  for (let y = 0; y < withText.height; y++) {
    const at = textBox.y + y / textScale;
    for (let x = 0; x < withText.width; x++) {
      const i = (y * withText.width + x) * 4;
      const changed = Math.abs(withText.data[i] - withoutText.data[i]) + Math.abs(withText.data[i + 1] - withoutText.data[i + 1]) + Math.abs(withText.data[i + 2] - withoutText.data[i + 2]);
      if (changed < 120) continue;
      const lum = relativeLuminance([withText.data[i], withText.data[i + 1], withText.data[i + 2]]);
      if (at < edge - 1 && lum > 0.5) lightAbove++;
      if (at > edge + 1 && lum < 0.1) darkBelow++;
    }
  }
  expect(lightAbove, 'light text pixels above the edge').toBeGreaterThanOrEqual(5);
  expect(darkBelow, 'dark text pixels below the edge').toBeGreaterThanOrEqual(5);
  await twoFrames(page);
  const paper: Rgb = [240, 233, 217];
  const top = Math.floor(edge) - 6;
  const { width, height, data } = await pngPixels(page, await page.screenshot({ clip: { x: glow.x + 4, y: top, width: glow.width - 8, height: 12 } }));
  const scale = height / 12; // device pixels per CSS pixel (WebKit's screenshots are at 2x)
  for (let y = 0; y < height; y++) {
    // Two CSS pixels either side of the edge are left out: the page and the glow round the edge to device pixels
    // their own ways.
    const at = top + y / scale;
    const above = at < edge - 2;
    const below = at > edge + 2;
    if (!above && !below) continue;
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const against = contrastRatio(paper, [data[i], data[i + 1], data[i + 2]] as Rgb);
      if (above) expect(against, `wall above the edge at x=${x}, y=${(at - edge).toFixed(1)}`).toBeGreaterThan(8);
      if (below) expect(against, `paper below the edge at x=${x}, y=${(at - edge).toFixed(1)}`).toBeLessThan(1.2);
    }
  }
  await hide.evaluate((el) => (el as Element).remove());
});

/**
 * A stop's tick as it is drawn against what is behind it: its colour at its opacity over a pixel just above it, and
 * the contrast between the two.
 */
async function tickContrast(page: Page, href: string) {
  const { colour, opacity, x, y } = await page.evaluate((h) => {
    const stop = document.querySelector(`[data-guide] [data-stop="${h}"]`)!;
    const r = stop.getBoundingClientRect();
    const tick = getComputedStyle(stop, '::after');
    return { colour: tick.backgroundColor, opacity: parseFloat(tick.opacity), // Beside the tick's left end (not on the line), 5px above its row.
    x: r.right - 7, y: r.top + r.height / 2 - 5 };
  }, href);
  const { data } = await pngPixels(page, await page.screenshot({ clip: { x, y, width: 1, height: 1 } }));
  const bg = [data[0], data[1], data[2]] as Rgb;
  return { bg, ratio: contrastRatio(alphaOver(parseColour(colour).rgb, opacity, bg), bg) };
}

test('every stop\'s tick keeps 3:1 against what is behind it, on the wall and on paper', async ({ page, isMobile }) => {
  test.skip(isMobile, 'the ticks are hidden on phones');
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/');
  await page.evaluate(() => document.fonts.ready);
  for (const room of ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe']) {
    await centreOn(page, `#scene-${room}`);
    await twoFrames(page);
    for (const stop of STOPS) {
      const { ratio } = await tickContrast(page, stop.href);
      expect(ratio, `${room}: the tick of ${stop.label}`).toBeGreaterThanOrEqual(3);
    }
  }
  // Bibliotheca's top at mid-screen: the stops below it are on paper.
  await page.locator('#bibliotheca').evaluate((el) => {
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - window.innerHeight / 2, behavior: 'instant' });
  });
  await expect(page.locator('[data-guide] [data-stop="#fontes"]')).toHaveAttribute('data-paper', '');
  await twoFrames(page);
  for (const stop of STOPS) {
    const state = await page.locator(`[data-guide] [data-stop="${stop.href}"]`).evaluate((el) => (el.hasAttribute('data-cut') ? 'cut' : el.hasAttribute('data-paper') ? 'paper' : 'wall'));
    if (state === 'cut') continue; // not measured: a cut stop's 1px tick takes the colour of the side its centre is on (the straddle test checks that split on the label's text)
    const { ratio } = await tickContrast(page, stop.href);
    expect(ratio, `${state}: the tick of ${stop.label}`).toBeGreaterThanOrEqual(3);
  }
});

test.describe('stops', () => {
  test.use({ reducedMotion: 'reduce' }); // instant anchor jumps, so the landing can be read at once

  for (const stop of STOPS) {
    test(`clicking ${stop.label} lands on its place, with the marker on its tick`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'the guide shows only its line and marker on phones');
      await page.setViewportSize({ width: 1280, height: 800 });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      await page.locator(`[data-guide] [data-stop="${stop.href}"] a`).click();
      await expect.poll(() => page.evaluate(() => location.hash)).toBe(stop.href);
      const missedBy = () =>
        page.evaluate((href) => {
          const target = document.querySelector<HTMLElement>(href)!;
          const max = document.documentElement.scrollHeight - window.innerHeight;
          const landing = target.getBoundingClientRect().top + window.scrollY - parseFloat(getComputedStyle(target).scrollMarginTop);
          return Math.abs(window.scrollY - Math.min(max, Math.max(0, landing)));
        }, stop.href);
      await expect.poll(missedBy).toBeLessThanOrEqual(1);
      await expect.poll(() => markerToStop(page, stop.href)).toBeLessThanOrEqual(2);
      await expect(page.locator(`[data-guide] [data-stop="${stop.href}"]`)).toHaveAttribute('data-near', '');
      // A click does not leave focus inside the aria-hidden guide.
      expect(await page.evaluate(() => !!document.activeElement?.closest('[data-guide]'))).toBe(false);
    });
  }

  test('a label hides while the marker passes it, and shows again once it has gone by', async ({ page, isMobile }) => {
    test.skip(isMobile, 'the guide shows only its line and marker on phones');
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    const stop = page.locator('[data-guide] [data-stop="#apollo-daphne"]');
    const { at, track } = await stop.evaluate((el) => ({
      at: Number(el.style.getPropertyValue('--stop')),
      track: document.querySelector('[data-guide]')!.getBoundingClientRect().height,
    }));
    const max = await maxScroll(page);
    const markerAt = (px: number) => scrollToY(page, Math.round((at + px / track) * max));
    await markerAt(10);
    await expect(stop).toHaveAttribute('data-near', '');
    await expect(stop.locator('a')).toHaveCSS('opacity', '0');
    await markerAt(40);
    await expect.poll(() => stop.getAttribute('data-near')).toBeNull();
    await expect(stop.locator('a')).toHaveCSS('opacity', '1');
    await markerAt(-40);
    await expect.poll(() => stop.getAttribute('data-near')).toBeNull();
  });
});

test.describe('room for the guide', () => {
  test.use({ reducedMotion: 'reduce' }); // the far word rests, so every box is where the layout puts it

  for (const width of [1001, 1280, 1920]) {
    test(`at ${width}px the guide's labels and hour stay clear of the content`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'the guide shows only its line and marker on phones');
      await page.setViewportSize({ width, height: 900 });
      await page.goto('/');
      await page.evaluate(() => document.fonts.ready);
      const places = [null, '#scene-ars-amatoria', '#scene-apollo-daphne', '#scene-pyramus-thisbe', '#bibliotheca', '#fontes'];
      for (const place of places) {
        if (place?.startsWith('#scene-')) await centreOn(page, place);
        else if (place) await page.locator(place).evaluate((el) => el.scrollIntoView({ behavior: 'instant' }));
        await twoFrames(page);
        const { guideLeft, contentRight, what } = await page.evaluate(() => {
          const shown = Array.from(document.querySelectorAll<HTMLElement>('[data-guide] [data-stop]:not([data-near]) a, [data-guide] [data-hour] > span'));
          const guideLeft = Math.min(...shown.map((el) => el.getBoundingClientRect().left));
          const inView = (r: DOMRect) => r.bottom > 0 && r.top < window.innerHeight && r.width > 0;
          let contentRight = -Infinity;
          let what = '';
          const reach = (el: Element, right: number) => {
            if (right > contentRight) {
              contentRight = right;
              what = `${el.tagName.toLowerCase()}.${el.className}`;
            }
          };
          const rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
          for (const el of document.querySelectorAll('[data-frame]')) {
            const r = el.getBoundingClientRect();
            if (inView(r)) reach(el, r.right);
          }
          // A placard reaches up to 1.75rem past its text (Scene.module.css --pad-x).
          for (const el of document.querySelectorAll('[data-placard]')) {
            const r = el.getBoundingClientRect();
            if (inView(r)) reach(el, r.right + 1.75 * rem);
          }
          for (const el of document.querySelectorAll('#bibliotheca > *, #fontes > *, footer > *')) {
            const r = el.getBoundingClientRect();
            if (inView(r)) reach(el, r.right);
          }
          // The cover: its title's box ends with one letter-spacing of empty space (its negative right margin
          // re-centres the letters), so the last letter ends that much earlier.
          for (const el of document.querySelectorAll('header > div > *')) {
            const r = el.getBoundingClientRect();
            const trailing = el.tagName === 'H1' ? parseFloat(getComputedStyle(el).letterSpacing) : 0;
            if (inView(r)) reach(el, r.right - trailing);
          }
          return { guideLeft, contentRight, what };
        });
        expect(guideLeft, `${place ?? 'the cover'}: guide text vs ${what}`).toBeGreaterThanOrEqual(contentRight);
      }
    });
  }

  /** Every placard's face, in each room centred, ends left of the guide's line and of its marker. */
  async function expectGutterClear(page: Page, width: number, height: number) {
    await page.setViewportSize({ width, height });
    await page.goto('/');
    await page.evaluate(() => document.fonts.ready);
    for (const room of ['ars-amatoria', 'apollo-daphne', 'pyramus-thisbe']) {
      await centreOn(page, `#scene-${room}`);
      await twoFrames(page);
      const { track, marker, faces } = await page.evaluate((sel) => {
        const rect = (el: Element) => el.getBoundingClientRect();
        const placards = Array.from(document.querySelectorAll<HTMLElement>(`${sel} [data-placard]`));
        return {
          track: rect(document.querySelector('[data-guide]')!).left,
          marker: rect(document.querySelector('[data-guide] [data-marker]')!).left,
          // The face is the element's box, which its ::before extends by its own offsets.
          faces: placards.map((el) => rect(el).left + parseFloat(getComputedStyle(el, '::before').left) + parseFloat(getComputedStyle(el, '::before').width)),
        };
      }, `#scene-${room}`);
      expect(faces.length, `${width}px ${room}: placards found`).toBeGreaterThanOrEqual(2);
      for (const right of faces) expect(right, `${width}px ${room}: placard face right vs the track's left`).toBeLessThanOrEqual(track);
      expect(marker, `${width}px ${room}: marker`).toBeGreaterThanOrEqual(Math.max(...faces) - 0.01);
    }
  }

  for (const width of [320, 361, 390, 430]) {
    test(`on a ${width}px phone the line and marker sit right of every placard's face`, async ({ page, isMobile }) => {
      test.skip(!isMobile, 'the phone project');
      await expectGutterClear(page, width, 844);
    });
  }

  // The line and marker keep to the right edge up to 1000px, where the faces end ever further from it.
  for (const width of [761, 800, 900, 1000]) {
    test(`at ${width}px the line and marker sit right of every placard's face`, async ({ page, isMobile }) => {
      test.skip(isMobile, 'the desktop projects');
      await expectGutterClear(page, width, 900);
    });
  }

  test('at 1000px and below the guide is only its line and marker, and the page keeps its old width', async ({ page }) => {
    await page.setViewportSize({ width: 1000, height: 800 });
    await page.goto('/');
    const guide = page.locator('[data-guide]');
    await expect(guide.locator('[data-marker]')).toBeVisible();
    await expect(guide.locator('ol')).toBeHidden();
    await expect(guide.locator('[data-hour]')).toBeHidden();
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--guide-lane').trim())).toBe('0px');
    await page.setViewportSize({ width: 1001, height: 800 });
    await expect(guide.locator('ol')).toBeVisible();
    await page.setViewportSize({ width: 390, height: 844 });
    // Polled: on the phone project the layout takes a frame or two to follow a resize.
    await expect
      .poll(async () => {
        const box = (await guide.locator('[data-marker]').boundingBox())!;
        return box.x + box.width;
      })
      .toBeLessThanOrEqual(390);
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });
});
