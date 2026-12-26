import { copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { resolve } from 'node:path';
import { preview } from 'vite';
import { compile } from '../packages/compiler/src/compiler.js';
import { validateManifestFile } from '../packages/compiler/src/validator.js';

const root = resolve('.artifacts/frame-inspector');
mkdirSync(root, { recursive: true });
const manifest = await compile({
  input: 'docs/assets/demo.gif', outputDir: resolve(root, 'clip'), fps: 12,
  variants: [{ id: 'preview', width: 384, height: 216, minWidth: 0 }],
});
const result = await validateManifestFile(resolve(root, 'clip/manifest.json'), { deep: true });
if (!result.valid) throw Error(JSON.stringify(result.errors.slice(0, 3)));
rmSync(resolve(root, 'clip/.build-cache.json'), { force: true });
copyFileSync('packages/core/dist/index.js', resolve(root, 'engine.js'));
copyFileSync('examples/inspector/index.html', resolve(root, 'index.html'));
if (process.argv.includes('--build')) process.exit(0);

const compare = process.argv.includes('--compare');
const server = await preview({
  configFile: false, root: resolve('.artifacts'), build: { outDir: root },
  preview: { host: '127.0.0.1', port: compare ? 4198 : 4197 },
});
server.printUrls();
if (compare) {
  try {
    const { compareLoading } = await import('../benchmarks/compare-loading.js');
    await compareLoading(server.resolvedUrls!.local[0], manifest.metadata.totalFrames);
  } finally {
    server.httpServer.close();
  }
}
