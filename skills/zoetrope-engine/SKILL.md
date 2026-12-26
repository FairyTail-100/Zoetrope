---
name: zoetrope-engine
description: Plan a Zoetrope scroll reveal from raw footage or an existing manifest and select the appropriate workflow. Use for multi-stage requests or choosing between images and native video.
---

# Choose a delivery method

Start from the intended interaction. Prefer native video for long playback or sound. For a few stills an image array may suffice. Choose Zoetrope for short reversible sequences with frame-specific interactions.

Determine the page, public asset base, source aspect ratio, target viewport sizes and acceptable download size. Inspect installed package versions. The runtime is @zoetropejs/core and the build tool is @zoetropejs/compiler. Use local binaries from the app. No Zoetrope source checkout is required.

Use only the relevant installed workflows. If a named skill is unavailable, follow the action in its row directly.

| Situation | Workflow | Done when |
| --- | --- | --- |
| Empty app | zoetrope-new-project | A dedicated directory contains a JS entry, a sticky canvas and a build script |
| Source clip | zoetrope-compile-video | FFmpeg creates responsive files and deep validation succeeds |
| Existing manifest | zoetrope-integrate | A mounted canvas initializes from the served URL and tears down cleanly |
| Multiple sequences | zoetrope-compose | Each layer has a range and the composition receives progress |
| Acceptance check | zoetrope-verify | The drawn canvas agrees with the expected frames in both directions |
| Failed check | zoetrope-troubleshoot | A minimal reproduction passes after a focused change |
| Requested Cloudflare deployment | zoetrope-deploy-cloudflare | The deployed manifest and its images return the intended bytes and cache headers |

Report the chosen approach, asset paths, measured bytes, and unverified behavior. Never infer deployment permission from a build request.
