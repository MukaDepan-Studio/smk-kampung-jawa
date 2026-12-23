import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:8443';
const outDir = path.resolve('.shots');

const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'laptop', width: 1280, height: 800 },
  { name: 'mobile', width: 390, height: 844 },
];

const targets = process.argv.slice(2);
const routes = targets.length ? targets : ['/'];

const slug = (route) =>
  route === '/' ? 'landing' : route.replace(/^\//, '').replace(/[/?#]/g, '-');

await mkdir(outDir, { recursive: true });

const browser = await chromium.launch({ channel: 'chrome' });

// Warm-up: Vite optimises dependencies on the first load and reloads the page,
// which aborts in-flight module requests. Do that once before measuring.
{
  const warm = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await warm.goto(BASE, { waitUntil: 'networkidle', timeout: 45000 });
  await warm.waitForTimeout(600);
  await warm.close();
}

const report = [];

for (const route of routes) {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      deviceScaleFactor: 1,
      reducedMotion: 'no-preference',
    });
    const page = await context.newPage();
    const errors = [];
    const failed = [];

    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });
    page.on('pageerror', (err) => errors.push(`pageerror: ${err.message}`));
    page.on('requestfailed', (req) => {
      failed.push(`${req.method()} ${req.url()} — ${req.failure()?.errorText ?? 'failed'}`);
    });

    const url = `${BASE}${route}`;
    const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(1200);

    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );

    const base = path.join(outDir, `${slug(route)}-${vp.name}`);
    await page.screenshot({ path: `${base}.png`, fullPage: false });
    await page.screenshot({ path: `${base}-full.png`, fullPage: true });

    report.push({
      route,
      viewport: vp.name,
      status: response?.status() ?? null,
      overflowX: overflow,
      errors,
      failed,
      shots: [`${base}.png`, `${base}-full.png`],
    });

    await context.close();
  }
}

await browser.close();
await writeFile(path.join(outDir, 'report.json'), JSON.stringify(report, null, 2));

const bad = report.filter((r) => r.errors.length || r.failed.length || r.overflowX > 0);
for (const r of report) {
  const flag = r.errors.length || r.failed.length || r.overflowX > 0 ? 'FAIL' : 'ok  ';
  console.log(`${flag} ${r.viewport.padEnd(8)} ${r.route}  status=${r.status}  overflow=${r.overflowX}`);
  for (const e of r.errors) console.log(`     console: ${e}`);
  for (const f of r.failed) console.log(`     request: ${f}`);
}
console.log(`\n${report.length} captures · ${bad.length} with problems · ${outDir}`);
process.exit(bad.length ? 1 : 0);
