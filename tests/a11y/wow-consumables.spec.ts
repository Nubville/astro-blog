import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const PAGE = '/wow-forever-consumables/';

test('every item is in the page without JavaScript, and none of it is the enhancement picks', async ({
  browser,
}) => {
  const context = await browser.newContext({ javaScriptEnabled: false });
  const page = await context.newPage();
  await page.goto(PAGE);
  await expect(page.locator('tbody tr')).toHaveCount(57);
  await expect(page.getByRole('heading', { name: 'Flask of Supreme Power' })).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/Core \(Onyxia\)|Optional/);
  await expect(page.locator('form.filters')).toBeHidden();
  await expect(page.getByText('Last checked December 16, 2026')).toBeVisible();
  await context.close();
});

test('it stays unlisted: noindex, with the preview tags Discord reads', async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute('content', 'noindex, nofollow');
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute(
    'content',
    /WoW Forever raid consumables/
  );
  await expect(page.locator('meta[property="og:description"]')).toHaveAttribute(
    'content',
    /raid food/
  );
});

test('the filters work by keyboard and the count is announced', async ({ page }) => {
  await page.goto(PAGE);
  const count = page.getByRole('status').filter({ hasText: 'items' });
  await expect(count).toHaveText('Showing all 57 items');
  await page.getByRole('checkbox', { name: 'Potion' }).focus();
  await page.keyboard.press('Space');
  await page.getByRole('checkbox', { name: 'Healer' }).focus();
  await page.keyboard.press('Space');
  await expect(count).toHaveText('Showing 8 of 57 items');
  await expect(page.locator('tbody tr:visible')).toHaveCount(8);
  await page.getByRole('button', { name: 'Clear filters' }).press('Enter');
  await expect(count).toHaveText('Showing all 57 items');
});

test('hunter is not a role: casters and hunters both come up under Ranged', async ({ page }) => {
  await page.goto(PAGE);
  await expect(page.getByRole('checkbox', { name: 'Hunter' })).toHaveCount(0);
  await expect(page.getByRole('checkbox', { name: 'Caster' })).toHaveCount(0);
  await page.getByRole('checkbox', { name: 'Ranged' }).check();
  await expect(page.getByRole('status').filter({ hasText: 'items' })).toHaveText(
    'Showing 32 of 57 items'
  );
  await page.getByRole('checkbox', { name: 'Potion' }).check();
  await expect(page.getByRole('status').filter({ hasText: 'items' })).toHaveText(
    'Showing 9 of 57 items'
  );
});

for (const width of [390, 1280]) {
  test(`no accessibility violations at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto(PAGE);
    const results = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
      .analyze();
    expect(results.violations).toEqual([]);
  });
}
