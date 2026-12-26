# ZoetropeJS

[![CI](https://github.com/FairyTail-100/Zoetrope/actions/workflows/ci.yml/badge.svg)](https://github.com/FairyTail-100/Zoetrope/actions/workflows/ci.yml) · [Compiler](documentation/compiler.md) · [Integration](documentation/integration-guide.md) · [Measurements and limitations](documentation/evaluation.md)

Turn a short video into a scroll-controlled canvas. Compile responsive image sequences with FFmpeg, then fetch frames around the visitor's position. Scroll backwards to reverse the sequence.

![Recorded scroll interaction using the author's footage](docs/assets/demo.gif)

*Chromium recording on one machine. The demo below recompiles this recording, so it includes the recorded motion.*

## Give your coding agent the workflow

[Eight reusable skills](skills/INDEX.md) cover planning, scaffolding, compilation, integration, layered sequences, verification, debugging and deployment. From your app directory, with a Zoetrope checkout next to it, run:

```sh
node ../Zoetrope/skills/install.mjs .agents/skills
```

Try asking *“Use Zoetrope to turn media/product.mp4 into a scroll reveal. Verify the canvas against the expected frames in both directions and show me the results.”* The [JavaScript starter](skills/zoetrope-new-project) and [pixel verifier](skills/zoetrope-verify) work outside the monorepo. [Installation options and dependencies](documentation/agents.md). The published rc.1 CLI supports JSON validation only.

**Want to contribute?** Pick a [good first issue](https://github.com/FairyTail-100/Zoetrope/labels/good%20first%20issue), [propose an idea](https://github.com/FairyTail-100/Zoetrope/discussions) or [send a pull request](CONTRIBUTING.md).

## Try it with the included clip

Use Node 22.12+ or 26, pnpm 12.16.1, FFmpeg and ffprobe on your PATH. The demo needs a WebP encoder. Run these from a terminal.

```sh
git clone https://github.com/FairyTail-100/Zoetrope.git
cd Zoetrope
pnpm install --frozen-lockfile
pnpm build
pnpm zoetrope doctor
pnpm demo
```

Open the local URL printed by Vite. Scroll, drag the slider or focus it and press the arrow keys. The frame number follows the displayed image. Reduced motion shows the first frame. To serve the demo elsewhere, run `pnpm demo:build` and host the contents of `.artifacts/frame-inspector/` over HTTP.

## When to use it

- **Short product reveals and interactive diagrams** benefit from reversible frame selection, optional low-resolution previews and separate desktop and mobile assets.
- **A handful of images** may only need an array of images and a canvas. A full traversal can cost as much as preloading everything. See the [loading comparison](documentation/evaluation.md#loading-comparison).
- **Long clips, sound or ordinary playback** belong in a video player. Zoetrope discards audio and generates many files. A 10-second clip at 24 fps with two variants produces about 480 images before previews.

## Use your own clip

The npm packages are release candidates. The fixes described in the [changelog](CHANGELOG.md) under Unreleased are available from this checkout. For local packages run `pnpm pack:all` after building and install the core and compiler tarballs from `dist-release/` in your app.

For the published release, run the following in a Vite app. Use a dedicated output folder. Recompilation replaces generated variant directories.

```sh
npm install @zoetropejs/core@0.1.0-rc.1
npm install -D @zoetropejs/compiler@0.1.0-rc.1
npx zoetropejs compile input.mp4 --out public/assets/clip --fps 24 --checksum --force
npx zoetropejs validate public/assets/clip/manifest.json --deep
```

Add the following section to your HTML. Its height sets the scroll distance.

```html
<section id="reveal" style="height: 300vh">
  <canvas aria-label="Product rotation"
    style="position: sticky; top: 0; display: block; width: 100%; height: 100vh"></canvas>
</section>
```

In the app's JavaScript entry module, load the manifest by URL so relative frame paths resolve beside it.

```js
import { Zoetrope } from '@zoetropejs/core';

const section = document.querySelector('#reveal');
const player = new Zoetrope({
  canvas: section.querySelector('canvas'),
  manifest: '/assets/clip/manifest.json',
  playback: { triggerElement: section },
});
player.on('error', console.error);
await player.init();

// Call player.destroy() when removing the section.
```

Open the app through its dev server. Check that the manifest **and** the first image return HTTP 200. If passing a parsed manifest object, set `baseUrl: '/assets/clip/'` explicitly. Supply a separate poster or text alternative for a failed initial request.

## Examples and verification

| Goal | Start here |
| --- | --- |
| Inspect frame selection | [Frame inspector](examples/inspector/index.html) |
| Observe cache and request counters | [Basic scroll](examples/basic-scroll) |
| Combine masked layers and cues | [Composition](examples/layered-composition) |
| Integrate a framework | [Next.js and React](examples/nextjs) · [Astro](examples/astro) |
| Use a static ES module | [No-build example](examples/no-build) |
| Understand the code | [Package map and limitations](documentation/evaluation.md) · [Asset format](documentation/asset-format.md) |

The framework test fixtures use generated color bars. Browser coverage is Chromium, including a mobile viewport. Hardware Safari, Android devices and Firefox remain unverified. Treat range packs, worker decoding and adaptive resolution as experimental.

```sh
pnpm exec playwright install chromium
pnpm typecheck
pnpm lint
pnpm test
pnpm test:skills
pnpm test:workflows
pnpm bench:loading
pnpm pack:all
pnpm test:packages
pnpm test:scaffold
pnpm test:e2e
```

[Contributing](CONTRIBUTING.md) · [MIT license](LICENSE) · Demo footage by the author.
