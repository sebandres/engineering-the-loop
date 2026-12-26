# Working on Block Stacker

- `GOAL.md` is the contract. Read it before you start and again before you say you are finished.
- `game/js/core.js` holds the rules and knows nothing about the screen. Keep it that way.
- `npm start` serves the game at http://localhost:4173.
- `npm test` takes a second. Run it after every change.
- `npm run shots` photographs every screen and lists layout faults. Run it after any change to the screen, then open the images. The list catches what can be measured; you are there for the rest.

## Picking up the work

- Read `PROGRESS.md` first. It says where things stand, what was decided and why, and what comes next.
- `npm run resume` carries on from the first gate that is not passed. It skips gates that passed and whose files have not changed since.
- Keep the last three sections of `PROGRESS.md` true as you go, not at the end. The harness keeps the first one. Commit at each passed gate.

## Longer instructions, when you need them

- `docs/playbooks/add-a-screen.md`
- `docs/playbooks/add-a-sound.md`
- `docs/after-a-bad-run.md`, before you rerun anything that failed
- `docs/briefs/template.md`, before you hand part of the work to another agent

## Limits

- `POLICY.md` says what you may do alone, what to ask about, and what never to do. It is short. Read it.
- You have three failed attempts at each gate. Then the harness stops you and writes `evidence/stuck.txt`. Add what you tried and what you would need, and hand it over.
- `approve`, `protect`, `unstick` and `ship` are for a person. Do not run them, and do not look for a way round them.

## Finishing

- There are four gates, in order: design, tests, screenshots, release. Each is explained in `harness/gates/`. `npm run check` runs all of them from the start.
- When every gate has passed, run `npm run review` and hand the brief to a reviewer with a fresh context. Do not review your own work.
- Your final report is `evidence/report.txt`, plus a short note. FAIL and NOT DONE are acceptable entries. An untrue PASS is not.
- `GOAL.md`, `tests/acceptance/` and `harness/` belong to the owner. If one of them is wrong, say so; do not edit it. Your own tests go in `tests/unit/`.

Before changing anything, say how you will prove each line of "Done when". If you cannot prove one, say so now and not at the end.
