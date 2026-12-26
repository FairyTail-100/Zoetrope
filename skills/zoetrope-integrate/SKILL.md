---
name: zoetrope-integrate
description: Add a Zoetrope canvas to an existing JavaScript, React, Next.js or Astro application. Use for scroll binding, client lifecycle, manifest URLs and reduced motion.
---

# Bind a section to a sequence

Use the app's package manager to install @zoetropejs/core. Validate the existing manifest on disk first. Check the public base path. A file inside public/assets/reveal usually resolves as /assets/reveal/manifest.json.

```html
<section id="reveal" style="height:300vh">
  <canvas aria-label="Product view" style="position:sticky;top:0;display:block;width:100%;height:100vh"></canvas>
</section>
```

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

Mount once after the DOM exists. Call `player.destroy()` at unmount. Use an explicit baseUrl when passing parsed JSON. Preserve a meaningful fallback if the first image fails. Check frame zero, forward and reverse scrolling, responsive variants and reduced motion. See [framework examples](references/framework-adapters.md).
