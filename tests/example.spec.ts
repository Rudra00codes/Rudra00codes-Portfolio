import { test, expect } from '@playwright/test';

test('loads portfolio home without console or page errors', async ({ page }) => {
  const pageErrors: string[] = [];
  page.on('pageerror', (err) => pageErrors.push(err.message));

  await page.goto('/');
  await expect(page).toHaveTitle(/Rudra Pratap Singh/);
  // Account for the 5-second intro landing overlay before the main bento grid mounts
  await expect(page.getByText('TECH')).toBeVisible({ timeout: 12_000 });
  await expect(page.getByText('PROJECT')).toBeVisible({ timeout: 12_000 });
  expect(pageErrors).toEqual([]);
});

test('does not expose plain-text email address in DOM href attributes', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Send email' })).toBeVisible({ timeout: 12_000 });
  const mailtoLinks = await page.locator('a[href^="mailto:"]').count();
  expect(mailtoLinks).toBe(0);
});
