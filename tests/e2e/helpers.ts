import type { Page } from '@playwright/test';

/** Scrolls so the centre of the element sits at the centre of the viewport. */
export async function centreOn(page: Page, selector: string) {
  await page.locator(selector).evaluate((el) => {
    const r = el.getBoundingClientRect();
    window.scrollTo({ top: r.top + window.scrollY + r.height / 2 - window.innerHeight / 2, behavior: 'instant' });
  });
}

/** A custom property's computed value on <html>. */
export const cssVar = (page: Page, name: string) =>
  page.evaluate((n) => getComputedStyle(document.documentElement).getPropertyValue(n).trim(), name);
