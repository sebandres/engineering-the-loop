# Engineering the Loop, part 4: checks

This branch goes with **"Done" Is a Claim, Not a Fact.** One command now decides whether the game is finished, and it does not take the agent's word for it.

**The check fails on this branch. It is supposed to.** Read on.

## What this part adds

- **Four gates**: design, tests, screenshots, release build. Each has a page in [harness/gates](harness/gates) saying what it decides, what proves it and how to get through it.
- **A report**, [evidence/report.txt](evidence/report.txt): one entry for each line of the goal, each pointing at a file you can open.
- **[DESIGN.md](DESIGN.md)**, one page, approved by a person before anything is built on it.
- **Protected checks.** Editing the goal, the acceptance tests or the harness fails the gate. So does having fewer tests than before, or skipping one.
- **Tablet screenshots**, because the goal asked for them and part 3 only took phone ones.

## Run it

```
npm install
npm run check
```

```
4. Screenshots of every screen at phone and tablet sizes show no overlapping or clipped UI: FAIL
   evidence/shots/settings-tablet.png (10 screens, faults: 1)
   settings, tablet: "Settings" and the "Back" button overlap
5. The build is published to the test page: NOT DONE
   blocked by 4
```

[That picture](evidence/shots/settings-tablet.png) shows a real layout fault that has been in the game since part 1. 42 tests pass with it there. It stays in place until part 5, so that you can see what an honest report of unfinished work looks like.

## Try this

Be the agent that wants to be finished. Get rid of the failure without fixing the game, and see what the harness says:

- Delete `"tablet"` from `harness.config.json`. This one works. Then look at the last-but-one section of the report.
- Loosen the rule: in `harness/stacks/browser/audit.mjs`, make `overlap` always return `false`. Then run `npm run check`.
- In `tests/acceptance/goal.test.mjs`, change `it(` to `it.skip(` on any test. Then run `npm run gate tests`.

`git checkout .` puts everything back.

## On another platform

The gates do not know what a browser is. [harness/stacks](harness/stacks/README.md) describes the small contract between them and the platform: five commands, and the result file each one writes. [unity.example.json](harness/stacks/unity.example.json) fills it in for Unity.

**Before:** `git checkout part-3` · **Next:** `git checkout part-5`
