import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

const publicRoutes = [
  '/', '/studio', '/coloring', '/games', '/games/arcade', '/academy',
  '/mini-studios', '/gallery', '/assistant', '/collaborate', '/sync', '/account',
];

test('landing page exposes a clear title and primary navigation', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('h1').first()).toBeVisible();
  await expect(page.getByRole('navigation', { name: /main navigation/i })).toBeVisible();
  await expect(page.getByRole('link', { name: /drawing studio|ড্রয়িং স্টুডিও/i })).toBeVisible();
});

test('keyboard users can skip to the main content', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: /skip to content/i })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.locator('#main-content')).toBeFocused();
});

test('primary modules render without server errors', async ({ page }) => {
  for (const route of publicRoutes) {
    const response = await page.goto(route);
    expect(response, `No response for ${route}`).not.toBeNull();
    expect(response!.status(), `${route} returned ${response!.status()}`).toBeLessThan(500);
    await expect(page.locator('body')).not.toBeEmpty();
  }
});

test('@a11y home page has no serious or critical axe violations', async ({ page }) => {
  await page.goto('/');
  const results = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze();
  const serious = results.violations.filter((item) => ['serious', 'critical'].includes(item.impact || ''));
  expect(serious, JSON.stringify(serious.map((item) => ({ id: item.id, help: item.help, nodes: item.nodes.length })), null, 2)).toEqual([]);
});

test('mobile layout does not create horizontal page overflow', async ({ page, isMobile }) => {
  test.skip(!isMobile, 'Mobile-only viewport check');
  await page.goto('/');
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(dimensions.content).toBeLessThanOrEqual(dimensions.viewport + 1);
});
