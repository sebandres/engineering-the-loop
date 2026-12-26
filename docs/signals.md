# Signal audit

For each line of "Done when" in [GOAL.md](../GOAL.md): what can the agent use to check it, without asking anyone?

| Done criterion | Signal | Fast | Specific | Truthful |
|---|---|---|---|---|
| Builds with zero errors | None yet | - | - | - |
| All tests pass | `npm test` | yes | yes | partly |
| A full session works end to end | None yet | - | - | - |
| No overlapping or clipped UI | `npm run shots` | yes | yes | partly |
| Published to the test page | None yet | - | - | - |
| *It is fun* (not a criterion) | None the agent can get | - | - | - |

Two of the answers are "partly". The tests cover the rules and never open the game. The screenshots cover a phone, and the goal says phone **and tablet**. Those are the places to expect trouble.

## When to run what

- **After every change:** `npm test`. About a second.
- **After any change to the screen:** `npm run shots`. A few seconds.

## Reading the output

Both commands print the answer first and stay quiet about what passed. A failure names the file and line, or the screen and the image to open. The same results are saved in `evidence/`.
