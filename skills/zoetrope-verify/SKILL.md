---
name: zoetrope-verify
description: Compare a Zoetrope canvas against decoded reference images in Chromium. Use to test forward and reverse scrolling, viewport variants or the reduced-motion poster.
---

# Verify displayed frames

Use the [pixel checker](scripts/verify.mjs) from a trusted consuming project with @playwright/test and its Chromium installed. Serve the page locally. Supply the actual script location, app URL, manifest URL, canvas selector, section selector (or - for full page) and fit.

```sh
node .agents/skills/zoetrope-verify/scripts/verify.mjs http://127.0.0.1:5173 /assets/reveal/manifest.json "#reveal canvas" "#reveal" cover
```

Supports one CSS-visible 2D canvas with a linear, single-encoding, individual frame template, cover or contain, and window scrolling. Use manual checks for packed files, non-linear curves, nested scrollers or composition. Match the manifest URL to the actual player. The test loads reference images, so do not use its network activity as a benchmark.

Read stdout as JSON. Exit 0 requires sampled matches, distinct normal-motion reference frames and no reported errors. Each viewport visits 0%, 25%, 100%, 75% and 0%. Reduced motion expects frame zero throughout. The checker compares 48 × 27 RGB samples using mean absolute channel error up to 3. It can miss adjacent or similar frames. Little contrast makes the result inconclusive. Check actual section height if reduced motion removes scrolling.

Report errors and mismatches by width, progress and frame. Inspect asset paths, breakpoints, scroll binding and fit. Rerun after repairs. Passing is evidence for the tested canvas pixels only. CSS overlays, fluidity, other browsers and physical phones need separate review.
