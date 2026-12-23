import { chromium } from 'playwright-core';
import { mkdir } from 'node:fs/promises';
import path from 'node:path';

const [route = '/', prefix = 'shot', w = '1440', h = '900'] = process.argv.slice(2);
const BASE = process.env.BASE_URL ?? 'http://localhost:8443';
const outDir = path.resolve('.shots');
await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });
const page = await browser.newPage({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: 1,
});

const errors = [];
const failed = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', (r) => failed.push(`${r.url()} — ${r.failure()?.errorText}`));

await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 45000 });
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(1400);

const overflow = await page.evaluate(
  () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
);

const base = path.join(outDir, `${prefix}-${w}`);
await page.screenshot({ path: `${base}.png` });
await page.screenshot({ path: `${base}-full.png`, fullPage: true });
await browser.close();

console.log(JSON.stringify({ route, viewport: `${w}x${h}`, overflow, errors, failed, shots: [`${base}.png`, `${base}-full.png`] }, null, 2));
