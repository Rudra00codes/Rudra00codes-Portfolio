import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('passes axe accessibility scan (dark mode desktop)', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByText('TECH')).toBeVisible({ timeout: 12_000 });
  // Wait for entrance animations to settle
  await page.waitForTimeout(300);

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  if (results.violations.length > 0) {
    console.log('AXE_DARK_VIOLATIONS:', JSON.stringify(results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 5).map((n) => ({ target: n.target, failureSummary: n.failureSummary })),
    })), null, 2));
  }
  expect(results.violations).toEqual([]);
});

test('passes axe accessibility scan (light mode mobile)', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByText('TECH')).toBeVisible({ timeout: 12_000 });
  await page.waitForTimeout(300);

  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();

  if (results.violations.length > 0) {
    console.log('AXE_LIGHT_VIOLATIONS:', JSON.stringify(results.violations.map((v) => ({
      id: v.id,
      impact: v.impact,
      help: v.help,
      nodes: v.nodes.slice(0, 5).map((n) => ({ target: n.target, failureSummary: n.failureSummary })),
    })), null, 2));
  }
  expect(results.violations).toEqual([]);
});
