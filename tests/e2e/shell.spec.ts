import { expect, test } from '@playwright/test';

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
