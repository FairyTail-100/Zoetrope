import { createRequire } from 'node:module';
import { resolve } from 'node:path';

const [url, manifest, selector = 'canvas', section = '-', fit = 'cover'] = process.argv.slice(2);
const report = { ok: false, checks: [], errors: [] };
let browser;
try {
  if (!url || !manifest || !['cover', 'contain'].includes(fit)) {
    throw Error('Usage: node verify.mjs URL MANIFEST_URL [canvas-selector] [section-selector|-] [cover|contain]');
  }
  const require = createRequire(resolve('package.json'));
  const { chromium } = require('@playwright/test');
  browser = await chromium.launch();
  for (const [width, height, reduced] of [[1280, 720, false], [390, 844, false], [1280, 720, true]]) {
    const page = await browser.newPage({
      viewport: { width, height }, reducedMotion: reduced ? 'reduce' : 'no-preference'
    });
    page.on('pageerror', e => report.errors.push(e.message));
    page.on('response', r => {
      if (r.status() >= 400 && /\.(webp|avif|jpe?g|json)([?#]|$)/i.test(r.url()))
        report.errors.push(r.status() + ' ' + new URL(r.url()).pathname);
    });
    await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 15000 });
    await page.locator(selector).waitFor({ state: 'visible', timeout: 5000 });
    const results = await page.evaluate(async ({ manifest, selector, section, fit, reduced }) => {
      const canvas = document.querySelector(selector);
      const area = section === '-' ? document.documentElement : document.querySelector(section);
      if (!(canvas instanceof HTMLCanvasElement) || !area) throw Error('Missing canvas or scroll section');
      const response = await fetch(manifest, { signal: AbortSignal.timeout(5000) });
      if (!response.ok) throw Error('Manifest HTTP ' + response.status);
      const { variants, metadata, motion } = await response.json();
      const variant = variants.filter(v => v.minWidth <= innerWidth && (v.maxWidth == null || innerWidth <= v.maxWidth))
        .sort((a, b) => b.minWidth - a.minWidth)[0];
      if (!variant?.frameTemplate || variant.packing !== 'individual' || variant.sources?.length > 1 ||
          motion?.lut?.some((value, i, list) => Math.abs(value - i / (list.length - 1)) > 0.000001))
        throw Error('Requires an individual, single-format template and linear motion');
      const span = (section === '-' ? area.scrollHeight : area.getBoundingClientRect().height) - innerHeight;
      const top = section === '-' ? 0 : scrollY + area.getBoundingClientRect().top;
      if (!reduced && span <= 0) throw Error('No scroll distance');
      const sample = document.createElement('canvas');
      sample.width = 48;
      sample.height = 27;
      const ctx = sample.getContext('2d', { willReadFrequently: true });
      const pixels = image => {
        ctx.clearRect(0, 0, 48, 27);
        ctx.drawImage(image, 0, 0, 48, 27);
        return ctx.getImageData(0, 0, 48, 27).data;
      };
      const delta = (a, b) => {
        let sum = 0;
        for (let i = 0; i < a.length; i++) if (i % 4 !== 3) sum += Math.abs(a[i] - b[i]);
        return sum / (48 * 27 * 3);
      };
      const samples = [];
      let first;
      let contrast = 0;
      for (const progress of [0, 0.25, 1, 0.75, 0]) {
        const y = Math.round(top + Math.max(0, span) * progress);
        scrollTo({ top: y, behavior: 'instant' });
        await new Promise(r => setTimeout(r, 350));
        if (!reduced && Math.abs(scrollY - y) > 1) throw Error('Scroll target unreachable');
        const frame = reduced ? 0 : Math.round(Math.max(0, Math.min(1, (scrollY - top) / span)) * (metadata.totalFrames - 1));
        const src = variant.frameTemplate.replace('%04d', String(frame + (variant.frameStartIndex ?? 1)).padStart(4, '0'));
        const image = new Image();
        image.crossOrigin = 'anonymous';
        image.src = new URL(src, response.url).href;
        await Promise.race([image.decode(), new Promise((_, fail) => setTimeout(() => fail(Error('Reference timeout')), 5000))]);
        const reference = document.createElement('canvas');
        const w = reference.width = canvas.width;
        const h = reference.height = canvas.height;
        const scale = Math[fit === 'cover' ? 'max' : 'min'](w / image.width, h / image.height);
        const dw = scale * image.width, dh = scale * image.height;
        const ref = reference.getContext('2d', { alpha: false });
        ref.imageSmoothingQuality = 'medium';
        ref.drawImage(image, Math.round((w - dw) / 2), Math.round((h - dh) / 2), Math.round(dw), Math.round(dh));
        const expected = pixels(reference);
        first ??= expected;
        contrast = Math.max(contrast, delta(first, expected));
        let error = delta(pixels(canvas), expected);
        const deadline = performance.now() + 2500;
        while (!reduced && error > 3 && performance.now() < deadline) {
          await new Promise(r => setTimeout(r, 80));
          error = delta(pixels(canvas), expected);
        }
        samples.push({ progress, frame, meanRgbError: +error.toFixed(3), match: error <= 3 });
      }
      return { width: innerWidth, reduced, variant: variant.id, samples, distinguishable: reduced || contrast > 6 };
    }, { manifest, selector, section, fit, reduced });
    report.checks.push(results);
    await page.close();
  }
  report.ok = !report.errors.length && report.checks.every(c => c.distinguishable && c.samples.every(s => s.match));
} catch (error) {
  report.errors.push(error.message);
} finally {
  await browser?.close();
}
console.log(JSON.stringify(report, null, 2));
process.exitCode = report.ok ? 0 : 1;
