import { expect, test } from '@playwright/test';

test('home page loads with its headline', async ({ page }) => {
  const response = await page.goto('/');
  expect(response?.status()).toBe(200);
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
});

test('home page shows the demo video right under the hero', async ({ page, request }) => {
  await page.goto('/');
  const video = page.getByLabel('Tidy Roll demo video');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('src', '/videos/tidy-roll-demo.mp4');
  await expect(video).toHaveAttribute('controls', '');
  await expect(page.getByRole('heading', { level: 2 }).first()).toHaveText('See it in 37 seconds');

  const mp4 = await request.get('/videos/tidy-roll-demo.mp4');
  expect(mp4.status()).toBe(200);
  expect(mp4.headers()['content-type']).toContain('video/mp4');
});
