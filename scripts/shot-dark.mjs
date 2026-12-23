import { chromium } from 'playwright-core';
const browser = await chromium.launch({ channel: 'chrome' });
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  colorScheme: 'dark',
});
const page = await context.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
await page.goto('http://localhost:8443/', { waitUntil: 'networkidle' });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1500);
await page.screenshot({ path: '.shots/landing-dark-1440.png' });
await page.evaluate(() => window.scrollTo(0, 1200));
await page.waitForTimeout(1200);
await page.screenshot({ path: '.shots/landing-dark-about-1440.png' });
console.log(JSON.stringify({ errors }, null, 2));
await browser.close();
