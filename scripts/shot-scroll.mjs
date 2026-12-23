import { chromium } from 'playwright-core';
import path from 'node:path';

const [route = '/', selector = '#sekolah', offset = '500', prefix = 'scroll', w = '1440', h = '900'] =
  process.argv.slice(2);

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) } });
await page.goto(`http://localhost:8443${route}`, { waitUntil: 'networkidle', timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(600);
await page.evaluate(
  ([sel, off]) => {
    const el = document.querySelector(sel);
    const top = el ? el.getBoundingClientRect().top + window.scrollY : 0;
    window.scrollTo(0, top + Number(off));
  },
  [selector, offset],
);
await page.waitForTimeout(1400);
await page.screenshot({ path: path.resolve('.shots', `${prefix}-${w}.png`) });
await browser.close();
console.log('saved', path.resolve('.shots', `${prefix}-${w}.png`));
