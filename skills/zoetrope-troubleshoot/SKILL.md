---
name: zoetrope-troubleshoot
description: Debug Zoetrope CLI failures, blank or stale canvases, incorrect variants, missing assets and repeated downloads in an installed site.
---

# Find the first failing stage

1. Record CLI version, command, viewport, URL and expected frame. Use a small synthetic clip for public reproductions.
2. Run `npx zoetropejs validate public/assets/reveal/manifest.json --deep --json`. Resolve the first error by path. For older rc.1 template validation failures, rebuild with checksums in a fresh directory.
3. Check the served manifest and a real image response. A 200 HTML fallback is a routing failure. Resolve image URLs beside the manifest.
4. Confirm initialization, CSS dimensions, scroll span and reduced-motion preference before changing cache settings.
5. Compare a forward and reverse trace before and after a single change. Include exact errors, successful checks and remaining uncertainty.

Use the [symptom catalog](references/bug-catalog.md) for focused checks.
