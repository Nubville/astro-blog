// Renders the homepage profile card as the 1200x630 default social image,
// using the site's own markup, fonts and sketch border.
// Usage: start the dev server, then `node scripts/make-social-card.mjs [url]`
import { chromium } from 'playwright';
import sharp from 'sharp';

const url = process.argv[2] ?? 'http://localhost:4321/';
const out = 'public/images/social-card.jpg';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
await page.goto(url, { waitUntil: 'networkidle' });

// Lift the card out of the page layout so nothing else is in frame.
await page.evaluate(() => {
  const card = document.querySelector('.profile-card');
  const stage = document.createElement('div');
  stage.id = 'stage';
  stage.append(card);
  document.body.replaceChildren(stage);
  card.querySelector('source').remove();
  const url = document.createElement('p');
  url.className = 'card-url';
  url.textContent = 'andrewgarman.com';
  card.querySelector('.profile-info').append(url);
});

await page.addStyleTag({
  content: `
    body::before { left: 28px !important; }
    #stage { box-sizing: border-box; width: 1200px; height: 630px; padding: 28px 32px 28px 60px; display: grid; }
    #stage .profile-card { height: 100%; margin: 0; }
    #stage .profile-content { box-sizing: border-box; height: 100%; padding: 28px 36px; display: flex; flex-direction: column; }
    #stage .profile-annotation { font-size: 18px; margin: 0 0 20px; padding-bottom: 10px; }
    #stage .profile-body { flex: 1; min-height: 0; flex-direction: row; align-items: center; gap: 36px; }
    #stage .portrait { width: 600px; align-self: center; }
    #stage .portrait img { width: 600px; height: 450px; object-fit: cover; }
    #stage .profile-name { font-size: 58px; line-height: 1.1; margin: 0 0 16px; }
    #stage .profile-role { font-size: 22px; line-height: 1.5; margin: 0 0 28px; }
    #stage .profile-tags { flex-wrap: wrap; gap: 10px; }
    #stage .tag { font-size: 19px; padding: 7px 12px; border-width: 2px; }
    #stage .card-url { font-family: var(--font-mono); font-size: 22px; color: var(--ink); margin: 34px 0 0; }
  `,
});
await page.evaluate(async () => {
  await document.fonts.ready;
  await document.querySelector('.portrait img').decode();
});
await page.waitForTimeout(300);

await sharp(await page.screenshot())
  .jpeg({ quality: 88, mozjpeg: true })
  .toFile(out);
await browser.close();
console.log(`wrote ${out}`);
