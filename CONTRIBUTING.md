# Contributing to ZoetropeJS

First contribution? Browse [good first issues](https://github.com/FairyTail-100/Zoetrope/labels/good%20first%20issue) or [help wanted](https://github.com/FairyTail-100/Zoetrope/labels/help%20wanted). Check for an existing pull request and leave a short comment if you plan to work on a task. You can also submit a focused fix directly.

- [Report a bug](https://github.com/FairyTail-100/Zoetrope/issues/new/choose) with a minimal example, environment and expected behavior.
- Use [Discussions](https://github.com/FairyTail-100/Zoetrope/discussions) for questions, design proposals or feedback before a large change.
- Follow [SECURITY.md](SECURITY.md) for private vulnerability reports and the [code of conduct](CODE_OF_CONDUCT.md) in all interactions.

## From a fork to a pull request

Fork the repository on GitHub, then replace YOUR-USERNAME with your username.

```sh
git clone https://github.com/YOUR-USERNAME/Zoetrope.git
cd Zoetrope
git remote add upstream https://github.com/FairyTail-100/Zoetrope.git
git switch -c fix/short-description
```

For documentation edits, check links and try any commands you changed. You can also edit Markdown directly in GitHub. For code changes use Node 22.12+ or 26, pnpm 12.16.1, FFmpeg and ffprobe.

```sh
pnpm install --frozen-lockfile
pnpm build
pnpm exec playwright install chromium
pnpm zoetrope doctor
pnpm demo
```

Stop the demo before running browser checks. Add a test that fails on the original behavior when practical.

| Change | Useful local checks |
| --- | --- |
| Runtime or compiler | `pnpm typecheck`, `pnpm lint`, `pnpm test` |
| CLI or skills | `pnpm test:skills`, `pnpm pack:all`, `pnpm test:packages` |
| Browser behavior | `pnpm test:e2e`, `pnpm bench:loading` |
| Packaging or scaffolds | `pnpm pack:all`, `pnpm test:packages`, `pnpm test:scaffold` |

Stage the files you changed, commit and push your branch to your fork. Open a pull request targeting FairyTail-100/Zoetrope main. Include the problem, a way to reproduce it, results and anything untested. Drafts are welcome. A maintainer may need to approve a first-time contributor's workflow run.

## What maintainers look for

Keep one purpose per PR. Explain API and manifest compatibility, resource costs and any added dependencies. For performance claims include the baseline, source dimensions, frame count, device, browser, cache state and measurement method. Identify emulation explicitly.

AI-assisted changes are welcome. The submitter should understand the diff, verify the result and be able to address review feedback. Avoid generated bulk rewrites, unrelated formatting or pasted conversations. Use synthetic fixtures or media you have permission to share. Leave personal footage, credentials and generated frames out of commits.

Maintainers review the diff and evidence before merging. Passing automation alone does not grant merge access. The required GitHub checks are verify (20), verify (22) and e2e. Contributors do not need repository secrets or publishing credentials. Contributions are accepted under the [MIT license](LICENSE).
