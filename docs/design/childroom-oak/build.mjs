// Standalone design study, intentionally outside the Pages build.
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const here = new URL('./', import.meta.url);
const { outputFiles } = await build({
  absWorkingDir: fileURLToPath(here),
  entryPoints: ['src/studio.js'],
  bundle: true,
  write: false,
  format: 'iife',
  minify: true,
  legalComments: 'inline',
  // Escape shader newlines rather than emitting raw GLSL whitespace in the HTML diff.
  supported: { 'template-literal': false },
  loader: { '.jpg': 'dataurl' },
});
const license = await readFile(new URL('../LICENSE', import.meta.resolve('three')), 'utf8');
const template = await readFile(new URL('src/studio.html', here), 'utf8');
const code = outputFiles[0].text.replaceAll('</script', '<\\/script');
const html = template.replace('/*CODE*/', () => `/* ${license} */\n${code}`);
const preview = new URL('preview.html', here);
await writeFile(preview, html);

if (process.argv.includes('--models')) {
  const { chromium } = await import('@playwright/test');
  const browser = await chromium.launch({ args: ['--enable-unsafe-swiftshader'] });
  try {
    const page = await browser.newPage();
    await page.goto(preview.href);
    await page.waitForFunction(() => window.studioReady);
    for (const [index, width] of [135, 150].entries()) {
      await page.locator(`[data-w="${index}"]`).click();
      const data = await page.evaluate(() => window.studio.glb());
      await writeFile(new URL(`models/${width}.glb`, here), Buffer.from(data, 'base64'));
    }
  } finally {
    await browser.close();
  }
}
