import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const [route = '/', selector = '#main', prefix = 'section', w = '1440', h = '900'] = process.argv.slice(2);
const BASE = process.env.BASE_URL ?? 'http://localhost:8443';
const outDir = path.resolve('.shots');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) } });
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));

await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(800);

const el = page.locator(selector).first();
await el.scrollIntoViewIfNeeded();
await page.waitForTimeout(1200);
await el.screenshot({ path: path.join(outDir, `${prefix}-${w}.png`) });

console.log(JSON.stringify({ route, selector, errors }, null, 2));
await browser.close();
