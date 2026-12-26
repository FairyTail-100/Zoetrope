---
name: zoetrope-new-project
description: Scaffold a standalone JavaScript and Vite page for a Zoetrope reveal in a new directory. Use only when a new app is requested.
---

# Create an app

For an existing application integrate in place instead. The [generator](scripts/create.mjs) writes a vanilla JS starter exclusively into a new directory. Use its actual installed path. It does not install packages or copy footage.

```sh
node .agents/skills/zoetrope-new-project/scripts/create.mjs my-reveal
cd my-reveal
npm install
```

The template pins npm rc.1 and expects current Node 22.12+ or 26, FFmpeg and ffprobe. Adapt the dependency paths if using newer local tarballs. First run the compile skill's preflight if available. Use a short source the user selected and a dedicated output folder.

```sh
npx zoetropejs compile ../clip.mp4 --out public/assets/reveal --fps 24 --checksum
npx zoetropejs validate public/assets/reveal/manifest.json --deep --json
npm run build
npm run dev
```

Verify the printed URL over HTTP, forward and backward. Adapt the canvas label and add a real poster for the content. The starter excludes generated frames from Git, so production builds must generate or stage the assets separately. Serve the generated site without the compiler cache file.
