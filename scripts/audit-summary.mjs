import { readFile } from 'node:fs/promises';

const file = process.argv[2] ?? '.shots/audit.json';
const report = JSON.parse(await readFile(file, 'utf8'));

for (const page of report.pages) {
  console.log(`\n=== ${page.route} @ ${page.viewport} ===`);
  console.log(`fonts: ${page.families.join(' | ')}`);
  console.log(`sizes: ${page.sizes.join(', ')}`);
  console.log(`contrast failures: ${page.contrastFailureCount} (${page.contrastFailures.length} unique)`);
  for (const f of page.contrastFailures.slice(0, 8)) {
    console.log(
      `  - ${f.ratio}:1  ${f.size}px/${f.weight}  ${f.fg} on ${f.bg}  "${f.text.slice(0, 56)}"`,
    );
  }
  console.log(`small text (<12px): ${page.smallText.length}`);
  for (const s of page.smallText.slice(0, 6)) {
    console.log(`  - ${s.size}px "${s.text.slice(0, 50)}"`);
  }
  console.log(`unlabelled interactive: ${page.unlabelledInteractive.length}`);
  console.log(`images missing alt: ${page.imagesMissingAlt.length}/${page.imageCount}`);
  console.log(`overflow: ${page.overflow} · console errors: ${page.consoleErrors.length}`);
}
