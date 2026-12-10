import { expect, test } from '@playwright/test';

test('a deep link opens the work in the reader', async ({ page }) => {
  await page.goto('/?work=dear-venus');
  const reader = page.getByRole('dialog', { name: 'Dear Venus' });
  await expect(reader).toBeVisible();
  await expect(reader.getByText('Lucius Caecilius Iucundus').first()).toBeVisible();
});

test('Escape closes the reader and cleans the URL', async ({ page }) => {
  await page.goto('/?work=dear-venus');
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('the close button closes the reader', async ({ page }) => {
  await page.goto('/?work=babylonian-chronicle');
  await page.getByRole('button', { name: 'Close reader' }).click();
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('an unknown work id is ignored and stripped', async ({ page }) => {
  await page.goto('/?work=not-a-work');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(page).toHaveURL(/\/$/);
});

test('a part link scrolls the reader to that part', async ({ page }) => {
  await page.goto('/?work=art-critique&part=audio');
  await expect(page.getByRole('dialog', { name: 'Art Critique & Audio Guide' })).toBeVisible();
  await expect(page.locator('#part-audio')).toBeInViewport();
});

test('the recording has controls and does not autoplay', async ({ page }) => {
  await page.goto('/?work=art-critique&part=audio');
  const audio = page.locator('#part-audio audio');
  await expect(audio).toHaveAttribute('controls', '');
  expect(await audio.evaluate((el: HTMLAudioElement) => el.paused)).toBe(true);
});

test('the mosaic is shown with its museum credit', async ({ page }) => {
  await page.goto('/?work=art-critique');
  const reader = page.getByRole('dialog', { name: 'Art Critique & Audio Guide' });
  await expect(reader.getByRole('img', { name: /Roman floor mosaic/ })).toBeVisible();
  await expect(reader.getByText('Image courtesy of the Princeton University Art Museum').first()).toBeVisible();
});

test('the investigation board has a text alternative', async ({ page }) => {
  await page.goto('/?work=babylonian-chronicle&part=board');
  const reader = page.getByRole('dialog', { name: 'The Babylonian Chronicle' });
  await expect(reader.getByRole('img', { name: /Investigation board/ })).toBeVisible();
  await expect(reader.getByText('Her return disproves the animal-attack theory.', { exact: false }).first()).toBeAttached();
});

test('the creative additions show their work', async ({ page }) => {
  await page.goto('/?work=advertisement');
  const ad = page.getByRole('dialog', { name: 'Advertisement' }).getByRole('img', { name: /Peneus’s Leaves/ });
  await expect(ad).toBeVisible();
  expect(await ad.evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await page.goto('/?work=obituary');
  await expect(page.getByRole('dialog', { name: 'Obituary' }).getByText('we announce the passing of Pyramus and Thisbe', { exact: false })).toBeVisible();
});
