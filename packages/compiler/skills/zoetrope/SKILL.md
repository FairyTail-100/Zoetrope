---
name: zoetrope
description: Compile a short video into ZoetropeJS frame assets, integrate scroll or manual canvas playback, and diagnose manifest, loading or frame selection problems in a consuming web app.
---

Work from the consuming app directory. Use its existing package manager and local zoetropejs binary. The runtime is @zoetropejs/core. The build dependency is @zoetropejs/compiler. React integrations also need @zoetropejs/react. No Zoetrope source checkout is required.

## Prepare assets

For an existing manifest, validate it before deciding to rebuild. Otherwise identify the intended clip, aspect ratio, public asset root and route. Use a dedicated generated directory. Compilation replaces matching variant directories. Keep source media and unrelated files outside it.

Check the installed CLI help. With JSON support, use these commands, replacing the sample paths and dimensions as needed.

```sh
npx zoetropejs doctor --json
npx zoetropejs compile clip.mp4 --out public/assets/reveal --variant desktop:1280:720:768 --variant mobile:640:360:0 --fps 24 --checksum --json
npx zoetropejs validate public/assets/reveal/manifest.json --deep --json
```

Inspect the exit code and JSON. Doctor checks the full toolchain including pnpm and optional encoders. A missing pnpm in an npm app alone does not prevent compilation. Resolve failures relevant to the requested format. For OUTPUT_GUARD, reduce clip length, resolution or fps, or confirm the larger build with the user. Do not retry automatically with --yes. Check validation errors by code and path.

For the published 0.1.0-rc.1 CLI, omit --json from doctor and compile, keep --checksum, and use --force when intentionally rebuilding stale assets. Only validate supports JSON in that release.

## Connect playback

Use a URL relative to the deployed site base. The public directory name normally stays out of the URL. The section needs scroll distance and a sticky viewport with a sized canvas.

```js
import { Zoetrope } from '@zoetropejs/core';

const section = document.querySelector('#reveal');
const player = new Zoetrope({
  canvas: section.querySelector('canvas'),
  manifest: '/assets/reveal/manifest.json',
  playback: { triggerElement: section },
});
player.on('error', console.error);
await player.init();
```

Initialize on the client after mount and call player.destroy() on teardown. For a slider use playback mode manual and player.seek(progress, true) with progress clamped to 0 through 1. Keep reduced motion and a meaningful fallback for a failed initial load.

Verify the actual page over HTTP. Check the manifest and images load, the canvas draws, forward and reverse input change frames, and reduced motion holds the first frame in scroll mode. Report asset paths, frame count, validation findings and any untested browser behavior. Avoid committing source media or deploying unless requested.
