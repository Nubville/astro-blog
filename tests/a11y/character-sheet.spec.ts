import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

test('an ability score rolls a d20 check by keyboard and announces it', async ({ page }) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: /Roll a d20 Intelligence check/ });
  await button.focus();
  await page.keyboard.press('Enter');

  const result = page.locator('ability-dice [role="status"]');
  await expect(result).toHaveText(/^Intelligence check: \d+ \+3 = \d+\./);
  const [, roll, total] = (await result.textContent())!.match(/: (\d+) \+3 = (\d+)/)!;
  expect(Number(roll)).toBeGreaterThanOrEqual(1);
  expect(Number(roll)).toBeLessThanOrEqual(20);
  expect(Number(total)).toBe(Number(roll) + 3);
});

test('a phone folds the sheet behind a toggle', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Character sheet' });
  const sheet = page.getByRole('region', { name: 'Character sheet' });
  await expect(toggle).toHaveAttribute('aria-expanded', 'false');
  await expect(sheet).toBeHidden();

  await toggle.focus();
  await page.keyboard.press('Enter');
  await expect(toggle).toHaveAttribute('aria-expanded', 'true');
  await expect(sheet).toBeVisible();

  const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
});

test('a wide screen shows the sheet with no toggle', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Character sheet' })).toBeVisible();
  await expect(page.locator('[data-fold-toggle]')).toBeHidden();
});
