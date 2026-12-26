# Diagnostic evidence

| Symptom | Inspect | Next step |
| --- | --- | --- |
| Blank initial frame | Actual response bytes, MIME, canvas bounds, error event | Use a URL manifest, await init and supply an independent poster |
| Wrong device size | Viewport width and variant minWidth/maxWidth | Compare eligible breakpoints on a fresh load before checking resize hysteresis |
| Unchanging frame | Scroll range, motion preference, manual driver | In manual mode call player.seek(progress, true) after initialization |
| Stale assets | Manifest, hashed URLs and response cache headers | Validate a new versioned directory before switching the page |
| High request count | Duplicates by URL, canceled requests and cache residency | Compare idle and moving intervals. Change one setting at a time |
| Color mismatch | Input color metadata and a known reference patch | Compare decoded pixels in the same browser and inspect encoder settings |
| Asset errors only in production | Redirects, CORS and HTML fallback | Verify the actual asset origin and allow only intended origins |
