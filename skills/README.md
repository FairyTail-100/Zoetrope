# Zoetrope workflow skills

Each [workflow](INDEX.md) is an independent folder with a SKILL.md entry point. Take the entire folder, including its assets and scripts. The installer and helpers use plain JavaScript. There is no model API, token, background service or install hook.

## Install directly from a checkout or extracted archive

Use Node 22.12+ or 26. From the consuming project, replace ../Zoetrope with the location of the repository or extracted folder. No workspace install or build is needed to copy skills.

```sh
node ../Zoetrope/skills/install.mjs --list
node ../Zoetrope/skills/install.mjs .agents/skills
```

To take only selected workflows, append their names.

```sh
node ../Zoetrope/skills/install.mjs .agents/skills zoetrope-compile-video zoetrope-verify
```

For tools with another discovery directory, substitute that directory or point the agent to the chosen SKILL.md. Paths in examples assume .agents/skills. Unchanged files are reused. Conflicting files are preserved and listed under skipped with exit code 2. Review any mixed versions before running. When upgrading older copies, retire obsolete preflight.ts only after checking for local changes.

## Use in an app

Install @zoetropejs/core and @zoetropejs/compiler in the app for playback and compilation. Check FFmpeg and ffprobe on PATH. Only the browser checker requires @playwright/test and Chromium. See the [package guide](../documentation/agents.md) for checkout versus published CLI support.

Try asking your agent to use zoetrope-compile-video, zoetrope-integrate and zoetrope-verify to add a reveal from an existing clip. Give it the actual clip path, page and desired crop. Ask it to return the manifest path, per-variant bytes, sampled frame results and anything it could not verify.
