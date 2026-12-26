# Working on Block Stacker

- `GOAL.md` is the contract. Read it before you start and again before you say you are finished.
- `game/js/core.js` holds the rules and knows nothing about the screen. Keep it that way.
- `npm start` serves the game at http://localhost:4173.
- `npm test` takes a second. Run it after every change.
- `npm run shots` photographs every screen and lists layout faults. Run it after any change to the screen, then open the images. The list catches what can be measured; you are there for the rest.

## Finishing

- `npm run check` runs the four gates in order: design, tests, screenshots, release. Run it before you claim a step is finished. Each gate is explained in `harness/gates/`.
- Your final report is `evidence/report.txt`, plus a short note. FAIL and NOT DONE are acceptable entries. An untrue PASS is not.
- `GOAL.md`, `tests/acceptance/` and `harness/` belong to the owner. If one of them is wrong, say so; do not edit it. Your own tests go in `tests/unit/`.

Before changing anything, say how you will prove each line of "Done when". If you cannot prove one, say so now and not at the end.
