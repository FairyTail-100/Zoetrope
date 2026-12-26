---
name: zoetrope-compile-video
description: Turn a short video into validated Zoetrope image sequences. Use for trimming, choosing variants, estimating disk space and compiling frame assets.
---

# Compile and validate

Work in the consuming app with FFmpeg, ffprobe and a local @zoetropejs/compiler. Inspect `npx zoetropejs --help` and `npx zoetropejs doctor`. Doctor checks the full development environment, including pnpm and optional encoders.

Run the [preflight helper](scripts/preflight.mjs) with Node, using its actual installed path. Example for the default install location:

```sh
node .agents/skills/zoetrope-compile-video/scripts/preflight.mjs clip.mp4 public/assets/reveal 24
```

NO_GO means resolve the input or dependency error first. WARN_DISK means inspect capacity and trim or downscale. GO is a rough estimate for two encodings at 60 KiB per frame each. Allow extra temporary space. Never automatically bypass the compiler size guard.

Use a dedicated generated folder. Compilation replaces matching variant directories. Pick dimensions matching the intended crop. The following example assumes a landscape 16:9 source.

```sh
npx zoetropejs compile clip.mp4 --out public/assets/reveal --fps 24 --variant desktop:1280:720:768 --variant mobile:640:360:0 --checksum
npx zoetropejs validate public/assets/reveal/manifest.json --deep --json
```

Check exit status and `valid`. Use `--json` for compile and doctor only when the installed help advertises it. With published rc.1 use checksums and force intentional rebuilds after changes. Read each variant's stats and compare with the requested budget. Report frame count, variant sizes and the manifest URL. See [encoding options](references/cli-options.md).
