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

test('the demo deck can be dragged, undone and finished', async ({ page }) => {
  await page.goto('/');
  const deck = page.getByLabel('Interactive demo — drag the card left or right');
  await deck.scrollIntoViewIfNeeded();
  const box = await deck.boundingBox();
  if (!box) throw new Error('the demo deck has no box');
  const [x, y] = [box.x + box.width / 2, box.y + box.height / 2];

  // The drag features load after first paint, so retry until a drag lands.
  await expect(async () => {
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x - 200, y, { steps: 8 });
    await page.mouse.up();
    await expect(page.getByText('3.3 MB to toss')).toBeVisible({ timeout: 1500 });
  }).toPass();

  for (let card = 2; card <= 7; card++) {
    await expect(page.getByText(`${card} of 7`)).toBeVisible();
    await page.getByRole('button', { name: 'Keep', exact: true }).click();
  }
  await expect(page.getByText('3.3 MB reclaimed')).toBeVisible();

  // A stray press after the last card must not decide the one that undo brings back.
  await page.getByRole('button', { name: 'Toss', exact: true }).click();
  await page.getByRole('button', { name: 'Undo', exact: true }).click();
  await page.waitForTimeout(800);
  await expect(page.getByText('IMG_2307.jpg')).toBeVisible();
});
