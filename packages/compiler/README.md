# @zoetropejs/compiler

Asset compiler, manifest validator, and `zoetropejs` CLI for converting video files into multi-resolution WebP/AVIF/JPEG frame sequences.

## Installation

```bash
npm i @zoetropejs/compiler@next
npx @zoetropejs/compiler doctor
```

## Coding agents

Run `npx zoetropejs agent` to inspect the bundled instructions. Run `npx zoetropejs agent install` from the app root to add a project skill without overwriting custom instructions. The CLI supports `--json` on doctor, compile and validate. These commands require the updated compiler build. See the [consumer guide](https://github.com/FairyTail-100/Zoetrope/blob/main/documentation/agents.md).

## Programmatic Usage

```typescript
import { compile, validateManifestFile } from '@zoetropejs/compiler';

const manifest = await compile({
  input: './clip.mp4',
  outputDir: './public/assets/hero',
  fps: 24,
});

const result = await validateManifestFile('./public/assets/hero/manifest.json', { deep: true });
```

## Documentation

- [Compiler Reference](../../documentation/compiler.md)
- [Root README](../../README.md)
