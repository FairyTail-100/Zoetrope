# ZoetropeJS Compiler CLI Options Reference

Use `npx zoetropejs` in a consuming app with the compiler installed, or `pnpm zoetrope` in the source checkout.

Usage:
```bash
npx zoetropejs compile <input-video> --out <output-dir> [options]
```

| Option | Type / Default | Description |
| :--- | :--- | :--- |
| `<input-video>` | String (required) | Path to input video file (`.mp4`, `.mov`, `.webm`). Also accepted via `--input <path>`. |
| `--out <dir>` | String (required) | Output directory for manifest and frames (alias: `--output`). |
| `--fps <number>` | Number (default: source FPS) | Target output frame rate. |
| `--start <seconds>` | String / Number (optional) | Video slice start offset (e.g. `--start "00:00:02"` or `--start 5.5`). |
| `--end <seconds>` | String / Number (optional) | Video slice end offset (e.g. `--end 15.0`). |
| `--format <fmt>` | String (default: `webp`) | Single output format: `webp`, `avif`, or `jpeg`. |
| `--formats <list>` | String (optional) | Comma-separated output formats (e.g. `avif,webp`). |
| `--variant <spec>` | String (repeatable) | Variant spec `"id:width:height:minWidth"` (can specify multiple). |
| `--motion-lut <mode>` | String (optional) | Motion curve mode: `auto`, `linear`, or `<path-to-json>`. |
| `--packing <mode>` | String (default: `individual`) | Frame storage: `individual`, `chunked` (experimental), or `range`. |
| `--force` | Boolean | Bypass cache and force re-compilation of existing frames. |
| `--yes` | Boolean | Bypass disk safety guard prompt when output exceeds 500MB. |

## Default variants

Landscape defaults are 1920 × 1080 and 640 × 360. Portrait defaults are source-dependent. Pass explicit variants to control cropping or avoid upscaling.
