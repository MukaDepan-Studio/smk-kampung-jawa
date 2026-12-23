import { chromium } from 'playwright-core';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';

const BASE = process.env.BASE_URL ?? 'http://localhost:8443';
const DARK = process.env.AUDIT_DARK === '1';
const ROUTES = (process.argv.slice(2).length ? process.argv.slice(2) : ['/', '/dashboard', '/datafilter', '/spdk', '/admin/login']);
const VIEWPORTS = [
  { name: 'desktop', width: 1440, height: 900 },
  { name: 'mobile', width: 390, height: 844 },
];
const outDir = path.resolve('.shots');
await mkdir(outDir, { recursive: true });

function parseColor(value) {
  const m = value.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const parts = m[1].split(',').map((p) => Number(p.trim()));
  return { r: parts[0], g: parts[1], b: parts[2], a: parts[3] ?? 1 };
}

function luminance({ r, g, b }) {
  const f = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
}

function contrast(fg, bg) {
  const l1 = luminance(fg);
  const l2 = luminance(bg);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const browser = await chromium.launch({ channel: 'chrome' });
const report = { generatedAt: new Date().toISOString(), base: BASE, pages: [] };

for (const route of ROUTES) {
  for (const vp of VIEWPORTS) {
    const context = await browser.newContext({
      viewport: { width: vp.width, height: vp.height },
      colorScheme: DARK ? 'dark' : 'light',
    });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

    await page.goto(`${BASE}${route}`, { waitUntil: 'networkidle', timeout: 45000 }).catch(() => {});
    await page.evaluate(() => document.fonts.ready).catch(() => {});
    await page.waitForTimeout(1500);

    const data = await page.evaluate(() => {
      const transparent = (c) => !c || c === 'transparent' || /rgba\(\s*0,\s*0,\s*0,\s*0\s*\)/.test(c);
      const bgOf = (el) => {
        let node = el;
        while (node && node !== document.documentElement) {
          const bg = getComputedStyle(node).backgroundColor;
          if (!transparent(bg)) return bg;
          node = node.parentElement;
        }
        return getComputedStyle(document.documentElement).backgroundColor;
      };

      const nodes = Array.from(
        document.querySelectorAll('h1,h2,h3,h4,p,a,button,label,td,th,li,span,svg text'),
      ).slice(0, 900);

      const samples = nodes
        .filter((el) => {
          const text = (el.textContent ?? '').trim();
          if (!text || text.length < 1) return false;
          if (el.children.length > 0 && !['svg', 'text'].includes(el.tagName.toLowerCase())) return false;
          if (el.closest('.sr-only')) return false;
          const r = el.getBoundingClientRect();
          return r.width > 0 && r.height > 0;
        })
        .map((el) => {
          const cs = getComputedStyle(el);
          return {
            tag: el.tagName.toLowerCase(),
            text: (el.textContent ?? '').trim().replace(/\s+/g, ' ').slice(0, 70),
            fontFamily: cs.fontFamily,
            fontSize: Number.parseFloat(cs.fontSize),
            fontWeight: cs.fontWeight,
            color: cs.color,
            background: bgOf(el),
            isData: /\d/.test(el.textContent ?? ''),
          };
        });

      const families = [...new Set(samples.map((s) => s.fontFamily.split(',')[0].replace(/["']/g, '')))];
      const sizes = [...new Set(samples.map((s) => s.fontSize))].sort((a, b) => a - b);

      const small = samples
        .filter((s) => s.fontSize < 12)
        .map((s) => ({ tag: s.tag, text: s.text, size: s.fontSize }))
        .slice(0, 60);

      const unlabelled = Array.from(document.querySelectorAll('a,button'))
        .filter((el) => {
          const name =
            (el.getAttribute('aria-label') ?? '').trim() ||
            (el.getAttribute('title') ?? '').trim() ||
            (el.textContent ?? '').trim();
          const imgAlt = el.querySelector('img')?.getAttribute('alt');
          return !name && !imgAlt;
        })
        .map((el) => el.outerHTML.slice(0, 120))
        .slice(0, 20);

      const images = Array.from(document.images);
      const missingAlt = images.filter((img) => !img.hasAttribute('alt')).map((img) => img.currentSrc || img.src);

      const overflow = document.documentElement.scrollWidth - document.documentElement.clientWidth;

      return { samples, families, sizes, small, unlabelled, missingAlt, overflow, imageCount: images.length };
    });

    // Contrast needs the colour parser in Node, so evaluate per sample here.
    const contrastFailures = [];
    for (const s of data.samples) {
      const fg = parseColor(s.color);
      const bg = parseColor(s.background);
      if (!fg || !bg) continue;
      const ratio = contrast(fg, bg);
      const large = s.fontSize >= 24 || (s.fontSize >= 18.66 && Number(s.fontWeight) >= 700);
      const required = large ? 3 : 4.5;
      if (ratio < required) {
        contrastFailures.push({
          text: s.text,
          tag: s.tag,
          size: s.fontSize,
          weight: s.fontWeight,
          fg: s.color,
          bg: s.background,
          ratio: Number(ratio.toFixed(2)),
          required,
        });
      }
    }

    const uniqueFailures = [];
    const seen = new Set();
    for (const f of contrastFailures) {
      const key = `${f.fg}|${f.bg}|${f.size}|${f.weight}`;
      if (seen.has(key)) continue;
      seen.add(key);
      uniqueFailures.push(f);
    }

    report.pages.push({
      route,
      viewport: vp.name,
      families: data.families,
      sizes: data.sizes,
      smallText: data.small,
      contrastFailures: uniqueFailures.slice(0, 40),
      contrastFailureCount: contrastFailures.length,
      unlabelledInteractive: data.unlabelled,
      imagesMissingAlt: data.missingAlt,
      imageCount: data.imageCount,
      overflow: data.overflow,
      consoleErrors: errors,
    });

    await context.close();
  }
}

await browser.close();
const outFile = DARK ? 'audit-dark.json' : 'audit.json';
await writeFile(path.join(outDir, outFile), JSON.stringify(report, null, 2));

for (const p of report.pages) {
  console.log(`\n${p.route} @ ${p.viewport}${DARK ? ' [dark]' : ''}`);
  console.log(`  fonts: ${p.families.join(' | ')}`);
  console.log(`  sizes: ${p.sizes.join(', ')}`);
  console.log(`  contrast failures: ${p.contrastFailureCount} (${p.contrastFailures.length} unique)`);
  console.log(`  text < 12px: ${p.smallText.length}`);
  console.log(`  unlabelled interactive: ${p.unlabelledInteractive.length}`);
  console.log(`  images missing alt: ${p.imagesMissingAlt.length}/${p.imageCount}`);
  console.log(`  overflow: ${p.overflow}`);
  console.log(`  console errors: ${p.consoleErrors.length}`);
}
console.log(`\nwrote ${path.join(outDir, outFile)}`);
