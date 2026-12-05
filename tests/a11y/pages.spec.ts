import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const pages = [
  { name: 'home', path: '/' },
  { name: 'blog', path: '/blog' },
  { name: 'about', path: '/about' },
  { name: 'tags', path: '/tags' },
  // A real post, specifically one with code blocks — individual posts were
  // never covered here before, which is how a real sitewide bug (Shiki's
  // github-dark theme colored comments at 3.04:1, under every post's code
  // samples, in every site theme) went unnoticed until this post's own
  // code blocks first got scanned.
  { name: 'post with code blocks', path: '/posts/post-10-design-tokens-deep-dive' },
  // Same reasoning as above: CharacterStatBlock is new markup (dl/dt/dd
  // detail lines, a second ability-score grid alongside the sidebar's own)
  // that no other post exercises, so it needs its own scan rather than
  // relying on the general pages above to happen to cover it.
  { name: 'post with a character stat block', path: '/posts/post-14-fizzwick-sparkmender' },
  { name: 'post in a series', path: '/posts/post-05-audio-full-system' },
  { name: 'post shared between series', path: '/posts/post-06-discord-bot' },
  { name: 'series index', path: '/series' },
  { name: 'series', path: '/series/root-meridian' },
  { name: 'tag', path: '/tags/dnd' },
];

// Scan a specific post too: POST=/posts/post-15-foo npm run test:a11y
if (process.env.POST) pages.push({ name: `new post ${process.env.POST}`, path: process.env.POST });

// Keep in sync with THEMES in Header.astro. Scanning every theme, not just
// whatever's currently the default, is deliberate: a real contrast bug and
// a real dead-selector bug (Astro's scoped-style compiler silently drops
// [data-theme='x'] rules — see the :global() usage across components) both
// went unnoticed for multiple commits because this suite only ever
// exercised the default theme.
// The rail only exists on wide screens, so scan at a width that has it.
test.use({ viewport: { width: 1600, height: 900 } });

const themes = ['paper', 'lamplight', 'horde', 'wayfinder', 'forest'];

for (const { name, path } of pages) {
  for (const theme of themes) {
    test(`${name} page (${theme} theme) has no accessibility violations`, async ({ page }) => {
      await page.addInitScript((t) => {
        localStorage.setItem('ag-theme', t);
      }, theme);
      await page.goto(path);
      // Wait for the site's custom elements to upgrade before scanning —
      // <theme-switcher> lives in Header.astro, rendered on every page via
      // BaseLayout, so it's a reliable signal the page has hydrated.
      await page.waitForFunction(() => customElements.get('theme-switcher') !== undefined);

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'])
        .analyze();

      expect(results.violations, JSON.stringify(results.violations, null, 2)).toEqual([]);
    });
  }
}
