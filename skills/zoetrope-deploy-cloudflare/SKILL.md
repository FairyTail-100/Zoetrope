---
name: zoetrope-deploy-cloudflare
description: Prepare and check Zoetrope static assets on Cloudflare Pages or Workers when that hosting target is explicitly requested.
---

# Prepare static delivery

Validate the compiled directory, remove build metadata from the publish copy and use a fresh versioned directory for each set of frames. Keep the previous version accessible during rollout. Prefer individual WebP until byte ranges have been verified.

Review [cache examples](references/headers-guide.md) against the existing routing configuration. Build locally first. Publish only with explicit authorization for the account and target. Avoid changing unrelated routes or domains.

Verify the manifest URL, content type and first, middle and last image URLs over HTTP. Confirm that the requested image bytes arrive, then test a cold and warm visit and a reverse scrub. If a rollout fails, switch the site reference back to the previous verified version.
