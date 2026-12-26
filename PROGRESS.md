# Progress: Block Stacker

## Gates

<!-- gates -->
- [x] Design approved by the owner
- [x] Core mechanic playable, 46 tests passing
- [x] All screens built, screenshots clean at phone and tablet
- [x] Release build
- [ ] Published to the test page
<!-- end -->

## Decisions

- Portrait only. A tower needs height, and landscape leaves room for about four blocks. Out of scope.
- The best score is saved in the browser. No account system (non-goal).
- Off-centre blocks are not trimmed. The player corrects them by leaning the other way, which is the point of the game.

## Known issues

- Tablet settings screen: the title sat under the back button. Fixed and photographed again.
- The second round never ended, with every gate green. Fixed; how it got through is in `docs/diagnosis.md`.

## Next

- Every gate has passed. The owner decides whether to publish, with `npm run ship`.
- Publishing needs the owner, and a GitHub sign-in that belongs to them. Do not look for one.
