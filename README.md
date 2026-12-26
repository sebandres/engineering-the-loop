# Engineering the Loop, part 5: state

This branch goes with **The Harness Is the Product.** The work can now stop anywhere and be picked up by somebody who was not there.

## What this part adds

- **[PROGRESS.md](PROGRESS.md)**: where things stand, what was decided and why, what is wrong, what comes next. The harness ticks the gates; whoever does the work writes the rest.
- **A ledger**, [harness/state/ledger.json](harness/state/ledger.json). A pass is recorded together with a fingerprint of the files it looked at. Change one of those files and the gate opens again.
- **`npm run resume`** carries on from the first gate that is not passed. **`npm run status`** shows where that is without running anything.
- **[Playbooks](docs/playbooks)** for the jobs that come round again, loaded only when they are needed. [AGENTS.md](AGENTS.md) stays under a page and says where they are.
- **A fix** for the tablet settings screen that part 4 reported.

## Try this

This branch was committed with the release build still to do, as if the run had been cut off there. You are the fresh agent:

```
npm install
npm run status
npm run resume
```

```
Gate "design": skipped, passed on 2026-12-26, nothing it looks at has changed
Gate "tests": skipped, passed on 2026-12-26, nothing it looks at has changed
Gate "screenshots": skipped, passed on 2026-12-26, nothing it looks at has changed

> node harness/stacks/browser/release.mjs
```

Then change a colour in `game/style.css` and run `npm run status` again. Three gates open at once, because three of them looked at that file.

If you use an agent, start one with no history at all, and say only: "Read PROGRESS.md and carry on."

## On another platform

Nothing changes. The ledger records files and results, and does not care what made them. For Unity, set `source` in `harness.config.json` to `Assets`.

**Before:** `git checkout part-4` · **Next:** `git checkout part-6`
