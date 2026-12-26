# Working on ZoetropeJS

For an existing consumer app, use the [portable skill](packages/compiler/skills/zoetrope/SKILL.md) and [install guide](documentation/agents.md). The remaining instructions apply to a source checkout.

Read [CONTRIBUTING.md](CONTRIBUTING.md) and the [package map](documentation/evaluation.md#repository-map) before changing package boundaries. Choose checks for the affected area. Reproduce a bug before changing behavior, preserve public types where possible, and explain any breaking change.

For new video assets, run `pnpm zoetrope doctor` and `node skills/zoetrope-compile-video/scripts/preflight.mjs input.mp4 output-dir/` before compiling into a dedicated output directory. Use synthetic fixtures for tests. Keep local footage private. Deployment and package publication are separate tasks requiring explicit authorization.

For CLI or skill changes, run `pnpm test:skills`. For changes to the consumer workflow, rebuild before packing and test the tarballs in isolation with `pnpm build`, `pnpm pack:all`, and `pnpm test:packages`.

## Skills Directory Index

Quick index of all 8 specialized skills: see [skills/INDEX.md](skills/INDEX.md).

| Sub-Skill | Purpose | Trigger Instruction |
| :--- | :--- | :--- |
| **`zoetrope-verify`** | Compare pixels with source frames | [skills/zoetrope-verify/SKILL.md](skills/zoetrope-verify/SKILL.md) |
| **`zoetrope-engine`** | Architecture overview & router | [skills/zoetrope-engine/SKILL.md](skills/zoetrope-engine/SKILL.md) |
| **`zoetrope-compile-video`** | Transcoding, variants, slicing | [skills/zoetrope-compile-video/SKILL.md](skills/zoetrope-compile-video/SKILL.md) |
| **`zoetrope-integrate`** | Framework adapters (React/Next/Astro) | [skills/zoetrope-integrate/SKILL.md](skills/zoetrope-integrate/SKILL.md) |
| **`zoetrope-compose`** | Multi-track layering, iris masks, cues | [skills/zoetrope-compose/SKILL.md](skills/zoetrope-compose/SKILL.md) |
| **`zoetrope-deploy-cloudflare`** | Edge caching & Cloudflare deployment | [skills/zoetrope-deploy-cloudflare/SKILL.md](skills/zoetrope-deploy-cloudflare/SKILL.md) |
| **`zoetrope-troubleshoot`** | Root-cause diagnosis & fixes | [skills/zoetrope-troubleshoot/SKILL.md](skills/zoetrope-troubleshoot/SKILL.md) |
| **`zoetrope-new-project`** | Scaffolding standalone Vite client | [skills/zoetrope-new-project/SKILL.md](skills/zoetrope-new-project/SKILL.md) |

## Verification Commands

Run these from the repository root:

```bash
pnpm build              # Build all workspace packages and benchmark bundle
pnpm typecheck          # Run tsc --build across all project references
pnpm lint               # Run ESLint across packages/ and tests/
pnpm test               # Build @zoetropejs/manifest and run Vitest suite
pnpm test:skills        # Validate all 8 skills against CLI flags, paths, and tests
pnpm pack:all           # Pack release tarballs into dist-release/
pnpm test:packages      # Verify standalone @zoetropejs/core, @zoetropejs/compiler, and @zoetropejs/react tarballs
pnpm test:scaffold      # Scaffold and verify an external Vite app in Chromium
pnpm test:e2e           # Build examples and run Playwright E2E suite
```

All changes to `skills/` or `packages/compiler/src/cli.ts` **must** pass `pnpm test:skills`.

## Do Not Edit

- `packages/*/dist/`, `examples/*/dist/`, `dist-release/`, `.artifacts/` — generated build/test outputs.
- `pnpm-lock.yaml` — do not edit by hand; update only via `pnpm install` / `pnpm add`.
- `schema/v1.json` — do not edit by hand without updating `packages/manifest/src/types.ts` and passing `tests/manifest.test.ts`.
