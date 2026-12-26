import { mkdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

if (!process.argv[2]) throw Error('Usage: node create.mjs NEW_DIRECTORY');
const dir = resolve(process.argv[2]);
mkdirSync(dir); // Exclusive creation. Never write into an existing app.
mkdirSync(join(dir, 'public', 'assets'), { recursive: true });
writeFileSync(join(dir, 'package.json'), JSON.stringify({
  name: 'zoetrope-reveal', private: true, type: 'module',
  scripts: { dev: 'vite', build: 'vite build', preview: 'vite preview' },
  dependencies: { '@zoetropejs/core': '0.1.0-rc.1' },
  devDependencies: { '@zoetropejs/compiler': '0.1.0-rc.1', vite: '^8.0.0' }
}, null, 2) + '\n');
for (const file of ['index.html', 'main.js']) {
  copyFileSync(new URL('../assets/' + file, import.meta.url), join(dir, file));
}
writeFileSync(join(dir, '.gitignore'), 'node_modules/\ndist/\npublic/assets/reveal/\n');
console.log(JSON.stringify({ dir, manifest: 'public/assets/reveal/manifest.json' }));
