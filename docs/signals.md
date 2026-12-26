# Signal audit

For each line of "Done when" in [GOAL.md](../GOAL.md): what can the agent use to check it, without asking anyone?

| Done criterion | Signal | Fast | Specific | Truthful |
|---|---|---|---|---|
| Builds with zero errors | `npm run gate tests` | yes | yes | yes |
| All tests pass | `npm test` | yes | yes | partly |
| A full session works end to end | `npm run gate tests` | yes | yes | partly |
| No overlapping or clipped UI | `npm run shots` | yes | yes | yes |
| Published to the test page | `npm run live` | yes | yes | yes |
| *It is fun* (not a criterion) | None the agent can get | - | - | - |

The session is "partly" truthful because it uses a shortcut to lose. Keep an eye on that one.

## When to run what

- **After every change:** `npm test`. About a second.
- **After any change to the screen:** `npm run shots`. A few seconds.
- **Before claiming a step is finished:** `npm run check`. All four gates, and the report.

## Reading the output

Both commands print the answer first and stay quiet about what passed. A failure names the file and line, or the screen and the image to open. The same results are saved in `evidence/`.
