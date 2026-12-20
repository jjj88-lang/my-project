# Design toolkit

Third-party skills installed for design work on `admissions-platform/`. They are copies of other people's work, kept here so every session has them. Do not edit them by hand; reinstall to update.

| Skill | What it is for | Source | Version installed | Licence |
|---|---|---|---|---|
| `design-taste-frontend` | Art direction, layout and copy checks for websites; a local responsive browser check | github.com/Leonxlnx/taste-skill | commit `bada7b7` (Taste Skill 2.6) | MIT |
| `emil-design-eng` | Interaction polish: press and hover states, easing, durations, reduced motion | github.com/emilkowalski/skills | commit `82d613b` | MIT |
| `impeccable` | Critique, polish and audit playbooks; reads `admissions-platform/PRODUCT.md` and `DESIGN.md` | github.com/pbakaus/impeccable | 4.13.16, commit `0c75515` | Apache 2.0 |
| `playwright-cli` | Drives a browser from the terminal for screenshots and checks | npm `@playwright/cli` | 0.1.27 | Apache 2.0 |

Exact commits and hashes for the first three are in `skills-lock.json` at the repository root. Licence texts are in `licenses/`.

## Things to know

- **Size.** `design-taste-frontend` is about 122 MB, almost all of it example photographs, fonts and reference pages in its `assets/` folder.
- **Hooks.** `design-taste-frontend` declares a Stop hook in its `SKILL.md` that runs its own `scripts/gate.mjs`. It does nothing unless a build has been started with that skill's kit (a `.taste-skill/build.json` file), which this project does not use.
- **Impeccable was installed from GitHub**, with `npx skills add`, because the cloud environment's network policy does not allow `impeccable.style`, which `npx impeccable install` downloads from. The skill is the same; the installer's optional editor hooks are not wired. Its command-line engine is downloaded from GitHub releases on first use and checked against `scripts/engine-checksums.txt`. Telemetry was turned off on the machine that installed it; that setting is per machine (`npx impeccable telemetry off`).
- **Playwright CLI** itself is a global npm package and is not in the repository, so a new machine or cloud session has to install it again: `npm install -g @playwright/cli@latest`. In Claude Code cloud sessions it uses the Chromium that is already installed; do not download another browser.

## Reinstalling

```bash
npx skills add https://github.com/Leonxlnx/taste-skill --skill design-taste-frontend -a claude-code
```

```bash
npx skills add https://github.com/emilkowalski/skills --skill emil-design-eng -a claude-code
```

```bash
npx skills add https://github.com/pbakaus/impeccable --skill impeccable -a claude-code
```

```bash
npm install -g @playwright/cli@latest && playwright-cli install --skills
```
