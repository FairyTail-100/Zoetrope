---
name: zoetrope-compose
description: Layer Zoetrope sequences, masks and DOM cues on a shared canvas with explicit progress control.
---

# Compose two sequences

Validate each manifest independently. Start from a sized canvas inside a sticky viewport and a tall #scene section. The composition needs a progress driver after initialization. Use the page's existing driver if available.

```js
import { ZoetropeComposition } from '@zoetropejs/core';

const scene = document.querySelector('#scene');
const canvas = scene.querySelector('canvas');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
function size() {
  canvas.width = Math.max(1, Math.round(canvas.clientWidth));
  canvas.height = Math.max(1, Math.round(canvas.clientHeight));
}
size();
const composition = new ZoetropeComposition({
  canvas, totalMemoryMb: 128,
  layers: [
    { id: 'base', manifest: '/assets/base/manifest.json', scrollRange: [0, 1], zIndex: 0 },
    { id: 'detail', manifest: '/assets/detail/manifest.json', scrollRange: [0.2, 1], zIndex: 1,
      opacity: [{ progress: 0, value: 0 }, { progress: 1, value: 1 }] },
  ],
  cues: [{ start: 0.3, end: 0.7,
    onEnter: () => scene.classList.add('show-detail'),
    onLeave: () => scene.classList.remove('show-detail') }],
});
await composition.init();
function update() {
  const rect = scene.getBoundingClientRect();
  composition.setProgress(motion.matches ? 0 : -rect.top / Math.max(1, rect.height - innerHeight));
}
function resize() { size(); update(); }
window.addEventListener('scroll', update, { passive: true });
window.addEventListener('resize', resize);
motion.addEventListener('change', update);
update();
function dispose() {
  window.removeEventListener('scroll', update);
  window.removeEventListener('resize', resize);
  motion.removeEventListener('change', update);
  composition.destroy();
}
```

Call dispose on unmount. For a circular mask, radius scales with the shorter canvas dimension. For full centered coverage use half the diagonal divided by that dimension. Test both directions across cue boundaries, resizing and reduced motion. Each layer has a minimum cache allocation of 32 MiB. Measure total memory separately.
