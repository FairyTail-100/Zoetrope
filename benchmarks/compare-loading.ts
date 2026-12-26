import { chromium } from '@playwright/test';
import assert from 'node:assert/strict';

export async function compareLoading(url: string, count: number) {
  const browser = await chromium.launch();
  try {
    for (const eager of [false, true]) {
      const page = await browser.newPage({ reducedMotion: 'no-preference' });
      const errors: string[] = [];
      page.on('pageerror', error => errors.push(error.message));
      if (eager) {
        // Same origin and versioned URLs, independent cold browser context.
        await page.goto(url + 'clip/manifest.json');
        await page.evaluate(async () => {
          const manifest = await (await fetch('./manifest.json')).json();
          const variant = manifest.variants[0];
          const images = Array.from({ length: variant.framesCount }, (_, i) => {
            const image = new Image();
            image.src = variant.frameTemplate.replace('%04d', String(i + 1).padStart(4, '0'));
            return image;
          });
          await Promise.all(images.map(image => image.decode()));
        });
      } else {
        await page.goto(url);
      }
      const stops = [0, 0.25, 1, 0];
      // Finish with a complete traversal to show the cost when nothing is skipped.
      for (let index = 0; index <= stops.length; index++) {
        const progress = stops[index] ?? 1;
        const sweep = index === stops.length;
        if (sweep) {
          for (let frame = 1; frame < count; frame++) {
            await page.evaluate(p => scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)), frame / (count - 1));
            await page.waitForFunction(id => document.querySelector('canvas')?.dataset.frame === String(id), frame, { timeout: 5000 });
          }
        }
        if (!eager && !sweep) {
          await page.evaluate(p => scrollTo(0, p * (document.documentElement.scrollHeight - innerHeight)), progress);
          await page.locator('canvas[data-frame="' + Math.round(progress * (count - 1)) + '"]').waitFor({ timeout: 5000 });
        }
        if (!eager && (index === 0 || sweep)) {
          const shown = index === 0 ? 1 : count;
          assert.equal(await page.locator('input[type=range]').getAttribute('aria-valuetext'), `Frame ${shown} of ${count}`);
        }
        await page.waitForLoadState('networkidle');
        const metrics = await page.evaluate(() => {
          const frames = (performance.getEntriesByType('resource') as PerformanceResourceTiming[])
            .filter(r => r.name.includes('.webp'));
          return { requests: frames.length, bytes: frames.reduce((sum, r) => sum + r.encodedBodySize, 0) };
        });
        console.log({ strategy: eager ? 'eager' : 'scroll', progress: sweep ? 'full traversal' : progress, ...metrics });
        assert(metrics.bytes > 0);
        if (eager) assert.equal(metrics.requests, count);
        else if (index === 0) assert(metrics.requests < count);
        else if (sweep) assert(metrics.requests >= count);
        if (eager) break;
      }
      if (!eager) assert.equal(await page.locator('[role=alert]').innerText(), '');
      assert.deepEqual(errors, []);
      await page.close();
    }
  } finally {
    await browser.close();
  }
}
