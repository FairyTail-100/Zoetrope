# ZoetropeJS evaluation

## Where it earns its cost

Choose this pipeline when a designer needs a particular image to appear at a particular point in a reversible interaction, and the team controls asset generation. A compiler can produce the same mobile and desktop variants on each build. The runtime can show a nearby cached frame while the requested one arrives. Selection is deterministic for a given progress and motion curve. Delivery and display timing depend on the device and network.

For a short sequence that fits comfortably in memory, start with an image array. For a video-first site, [ScrollyVideo](https://github.com/dkaoster/scrolly-video) accepts a video source and describes multiple playback strategies. [FastImageSequence](https://github.com/mediamonks/fast-image-sequence) already supports multiple sources, progressive fallback and preload controls. Neither fallback nor canvas scrolling alone distinguishes this project. The reason to choose Zoetrope is the combination of asset compilation, validation, a portable manifest and a player that understands the result. No head-to-head speed comparison with these libraries has been run.

## Loading comparison

Run `pnpm build`, `pnpm exec playwright install chromium` and `pnpm bench:loading` after installing dependencies. The [harness](../benchmarks/compare-loading.ts) uses the included recording converted to 126 WebP images at 384 × 216 and 12 fps. Each approach gets a fresh browser context on localhost. The eager baseline creates an Image for every URL and waits for decode. The inspector uses a lookahead of 12 and lookbehind of 4 with smoothing disabled.

One Windows run with Node 26.12.1, FFmpeg 9.0.1 and headless Chromium 156 gave these cumulative results.

| Interaction | WebP resource entries | Encoded bytes |
| --- | ---: | ---: |
| Open inspector | 1 | 5,564 |
| Jump to 25% | 14 | 215,974 |
| Jump to 100% | 31 | 322,788 |
| Return to start | 39 | 408,664 |
| Then visit every frame in order | 149 | 2,647,438 |
| Eager image array at startup | 126 | 2,604,478 |

The sparse visit deferred about 84% of image bytes. After a full traversal the engine recorded **more** bytes than eager loading. Counts vary with scheduling, prefetch cancellation and browser caching. Resource Timing entries can include retries, canceled loads and cache hits. Encoded body size excludes headers, scripts and the manifest. The engine bundle alone measured about 24 kB gzipped in this build.

The test waits for each requested frame. It measures loading behavior, not dropped frames, time to first paint, perceived smoothness, wire traffic or real device memory. A full decoded RGBA copy of this small sequence would be about 40 MiB. At 1920 × 1080 the same frame count would approach 997 MiB before browser overhead. These are arithmetic estimates, not observed allocations.

## Repository map

| Location | Responsibility |
| --- | --- |
| [compiler](../packages/compiler/src) | Probe, extract, encode, pack, validate and cache assets. CLI entry is `cli.ts`. |
| [manifest](../packages/manifest/src) and [schema](../schema/v1.json) | Types, validation and resolution selection. |
| [core](../packages/core/src) | Player lifecycle, scheduling, events and layered composition. |
| [motion](../packages/motion/src) | Scroll progress, smoothing, velocity and motion curves. |
| [streaming](../packages/streaming/src) | Fetch scheduling, lookahead, cancellation and pack reads. |
| [cache](../packages/cache/src) | Encoded blobs and decoded frame eviction. |
| [decoder](../packages/decoder/src) and [renderer](../packages/renderer/src) | Image decoding, canvas sizing and drawing. |
| [react](../packages/react/src) | Hooks and client components. Astro uses the core directly. |
| [examples](../examples), [scripts](../scripts), [skills](../skills) | Integration examples, packaging utilities and agent workflows. |
| [tests](../tests), [benchmarks](../benchmarks), [workflows](../.github/workflows) | Regression tests, measurements and CI. |

The three consumer entry points are core, compiler and React. Keep the internal packages separate while they have independent tests. The demo uses only the checked-in recording. Generated assets, local footage and release archives stay out of Git.

## Findings from the release candidate

- **First run.** The original root example constructed a player without initializing it. An imported JSON manifest also lost the directory containing its images. Use the URL-based example in the [README](../README.md).
- **Rebuilds.** The old cache sampled one image per individual variant and ignored changes to the ID, global format list and contents of a custom motion curve. The revised cache checks the manifest and referenced outputs before reuse. Checksums cost extra I/O. Use `--checksum` when silent corruption matters. Use `--force` after encoder upgrades.
- **Validation.** Version parameters in frame URLs used to become part of disk filenames. Validation now strips URL suffixes and checks alternate encodings. Deep validation reads image headers. It cannot guarantee that every pixel decodes.
- **Playback.** Manual seek previously left progress unchanged unless explicitly immediate. Statistics now summarize the most recent 512 samples per timing/error series. Draw counters remain cumulative. Idle redraws can inflate hit rates. A high cache hit rate alone says little about scroll quality.
- **Deployment.** A build stages files, then replaces output entries one at a time. Publish to a fresh versioned directory and switch the manifest reference after verification. Reserve each output directory for generated assets. Exclude compiler cache files from deployments.

## Remaining release risks

1. Validate on physical iOS Safari and Android Chrome with constrained bandwidth and memory. Chromium emulation only exercises viewport and browser logic. Add Firefox and WebKit runs.
2. Measure an all-keyframe video, a simple image array and this engine on identical input traces. Record first useful paint, 95th-percentile displayed frame error while moving, long tasks, memory and total transferred bytes. Include rapid reversals and idle periods.
3. Use scroll or manual mode. The public types also expose loop, scrub, fpsLimit, velocityAware and flingPrediction without complete corresponding control paths. Implement and test them or remove them in a documented breaking release.
4. Provide a real poster for initial load failure. Verify idle power use, reduced-motion network activity and recovery after backgrounding. Revisit packed formats and worker decoding only after the individual WebP path is reliable.
5. Publish an interactive example with original high-resolution source material and a visible loading comparison. The bundled GIF is a low-resolution recording of an interaction. Its fidelity limits what the inspector can demonstrate.
