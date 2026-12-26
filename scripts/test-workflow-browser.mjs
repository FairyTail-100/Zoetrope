import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { promisify } from 'node:util';
import { build, preview } from 'vite';

const run = promisify(execFile);
const root = mkdtempSync(resolve('.artifacts/workflow-'));
const app = join(root, 'app');
const installed = join(root, 'skills');
const clip = join(app, 'public/assets/reveal');
let server;

try {
  await run(process.execPath, ['skills/install.mjs', installed]);
  await run(process.execPath, [join(installed, 'zoetrope-new-project/scripts/create.mjs'), app]);
  cpSync('.artifacts/frame-inspector/clip', clip, { recursive: true });
  // Use the freshly built runtime rather than fetching a registry version.
  await build({ root: app, configFile: false, resolve: {
    alias: { '@zoetropejs/core': resolve('packages/core/dist/index.js') }
  } });
  const dist = join(app, 'dist');
  const first = JSON.parse(readFileSync(join(clip, 'manifest.json'), 'utf8')).variants[0];
  const src = first.frameTemplate.replace('%04d', '0001');
  writeFileSync(join(dist, 'frozen.html'), `<!doctype html><style>
    body{margin:0;height:300vh}canvas{position:sticky;top:0;width:100%;height:100vh}
    </style><canvas width="1280" height="720"></canvas><script>
    const img=new Image();
    img.onload=()=>document.querySelector('canvas').getContext('2d').drawImage(img,0,0,1280,720);
    img.src="/assets/reveal/${src}";
    </script>`);
  server = await preview({ root: app, configFile: false, preview: { host: '127.0.0.1', port: 4199 } });
  const url = server.resolvedUrls.local[0];
  const check = async (route, section) => {
    const args = [join(installed, 'zoetrope-verify/scripts/verify.mjs'), url + route,
      '/assets/reveal/manifest.json', 'canvas', section];
    try {
      const result = await run(process.execPath, args, { timeout: 90000 });
      return JSON.parse(result.stdout);
    } catch (error) {
      if (error.code !== 1 || !error.stdout) throw error;
      const report = JSON.parse(error.stdout);
      assert.equal(report.ok, false);
      return report;
    }
  };
  const working = await check('', '#reveal');
  assert(working.ok, JSON.stringify(working));
  assert.equal(working.checks.length, 3);
  const frozen = await check('frozen.html', '-');
  assert(!frozen.ok, 'Frozen canvas incorrectly accepted');
  assert.deepEqual(frozen.errors, []);
  const samples = frozen.checks[0].samples;
  assert(samples[0].match && samples.some(s => !s.match), JSON.stringify(samples));
  console.log('Verified the JavaScript starter and detected the frozen first frame.');
} finally {
  await server?.close();
  rmSync(root, { recursive: true, force: true });
}
