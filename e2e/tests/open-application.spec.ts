import { expect, test } from '@playwright/test';

test('opens the application served by the backend', async ({ page }) => {
  await page.goto('/');

  await expect(page.getByRole('heading', { name: 'VTT' })).toBeVisible();
});
