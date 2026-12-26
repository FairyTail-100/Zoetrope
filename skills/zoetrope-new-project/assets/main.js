import { Zoetrope } from '@zoetropejs/core';

const section = document.querySelector('#reveal');
const status = section.querySelector('[role=status]');
const player = new Zoetrope({
  canvas: section.querySelector('canvas'),
  manifest: import.meta.env.BASE_URL + 'assets/reveal/manifest.json',
  playback: { triggerElement: section },
});
function failed(error) {
  status.textContent = 'Could not load the reveal. Check the manifest and frames.';
  console.error(error);
}
player.on('error', failed);
player.on('frame', ({ telemetry }) => {
  if (!telemetry.missedFrame && status.textContent === 'Loading…') {
    status.textContent = matchMedia('(prefers-reduced-motion: reduce)').matches
      ? 'Still preview' : 'Scroll to explore';
  }
});
player.init().catch(failed);
if (import.meta.hot) import.meta.hot.dispose(() => player.destroy());
