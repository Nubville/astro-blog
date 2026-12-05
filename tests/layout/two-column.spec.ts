import { expect, test } from '@playwright/test';

/**
 * Two-column layout guard, for the tier introduced between the single-column
 * mobile shape and the 1400px three-column spread: hero left, everything
 * else stacked in a second column on the right.
 *
 * Tests at 1050px viewport rather than exactly 992px on purpose — the
 * container query lives on .content-col, which is always narrower than the
 * viewport by --margin-width (54px) plus whatever the browser's scrollbar
 * takes, so the query's own threshold (938px) only reliably resolves to
 * "two columns" a bit past 992px viewport width. See the comment on the
 * `@container content-col (min-width: 938px)` rule in paper.css.
 */
const paths = [
  { name: 'home', path: '/', rail: 'visible' },
  { name: 'blog', path: '/blog', rail: 'absent' },
  { name: 'about', path: '/about', rail: 'visible' },
  { name: 'tags', path: '/tags', rail: 'absent' },
  { name: 'post', path: '/posts/post-11-drupal-on-windows-wsl2', rail: 'visible' },
];

test.use({ viewport: { width: 1050, height: 900 } });

for (const { name, path, rail } of paths) {
  test(`${name} lays out as two columns at 1050px`, async ({ page }) => {
    await page.goto(path);
    await page.waitForFunction(() => customElements.get('theme-switcher') !== undefined);

    const result = await page.evaluate(() => {
      const main = document.querySelector('main')!;
      const hero = document.querySelector('.hero-section')!;
      const railEl = document.querySelector('.page-rail');
      return {
        trackCount: getComputedStyle(main).gridTemplateColumns.split(' ').filter(Boolean).length,
        heroArea: getComputedStyle(hero).gridArea.split(' / ')[0],
        heroWidth: Math.round(hero.getBoundingClientRect().width),
        mainWidth: Math.round(main.getBoundingClientRect().width),
        rail: !railEl
          ? 'absent'
          : getComputedStyle(railEl).display === 'none'
            ? 'hidden'
            : 'visible',
        docWidth: document.documentElement.scrollWidth,
        viewport: window.innerWidth,
      };
    });

    // exactly two grid tracks — hero, then everything else
    expect(result.trackCount, `main grid tracks (got ${result.trackCount})`).toBe(2);
    expect(result.heroArea).toBe('hero');
    // hero shouldn't be the full-width single column it is on mobile
    expect(result.heroWidth).toBeLessThan(result.mainWidth * 0.6);

    // a visible rail must actually render, not collapse into an unmatched grid area
    expect(result.rail, `${name} rail`).toBe(rail);

    // and nothing pushes the page sideways
    expect(result.docWidth, 'horizontal overflow').toBeLessThanOrEqual(result.viewport + 1);
  });
}

test.describe('three columns', () => {
  test.use({ viewport: { width: 1600, height: 900 } });

  test('a post outside a series offers more of its kind', async ({ page }) => {
    await page.goto('/posts/post-11-drupal-on-windows-wsl2');
    await expect(page.getByRole('navigation', { name: '// more spellbook' })).toBeVisible();
  });

  test('a post shows its series in the rail instead of above the text', async ({ page }) => {
    await page.goto('/posts/post-05-audio-full-system');
    const nav = page.getByRole('navigation', { name: 'Root Meridian campaign', exact: true });
    await expect(nav).toHaveCount(1);
    await expect(nav).toHaveClass(/series-panel/);
    await expect(nav.locator('[aria-current="page"]')).toHaveCount(1);
  });
});
