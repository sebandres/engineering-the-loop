# A thin brief and a full one

Two agents are about to work on the game at the same time: one on the pause screen, one on the music. This is the handover for the first.

## Thin

> Add a restart button to the pause screen.

## Full

**Outcome.** A player who has made a mess of the first few blocks can start again without losing on purpose. Testers asked for it.

**Done when**

- The pause screen has a "Start again" button that begins a new round with a score of 0.
- `npm test` and `npm run shots` pass, and you have opened both pictures of the pause screen.
- `DESIGN.md` lists the button. That changes the design, so the design gate will be open when you finish. That is expected: the owner approves it.

**Constraints**

- Every round begins in `beginRound()` in `game/js/main.js`. Use it. A second way to start a round is how the second-round fault happened (`docs/diagnosis.md`).
- Touch only `game/index.html`, `game/js/main.js` and `DESIGN.md`. Another agent is working in `game/js/audio.js` and `game/assets/audio/`.
- No confirmation box. A round lasts a minute.

**Return.** The files you changed, the output of the two commands, and anything that looked wrong but was outside this brief.

## What the second one carries

Three things the worker could not have known: that there is one right place to start a round, and why; that an open gate at the end is expected and not a failure to work round; and that somebody else is next door.

## Before you start several at once

- **One writer per file.** Give each agent its own files, or its own working copy with `git worktree`.
- **Look for what they share.** A port, a build folder, a cache, the `evidence/` folder. Two agents running `npm run check` in the same copy will overwrite each other's results. In separate working copies they will not.
- **A report is a claim.** Run `npm run check` on the assembled whole, after merging, against `GOAL.md` and not against the briefs.
