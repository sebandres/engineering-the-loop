# Stacks: one harness, any platform

The harness knows about gates, evidence and approval. It does not know what a browser is. Everything about the platform sits in one file, named by `stack` in `harness.config.json`. It lists a command for each step and the result file that command must write.

| Step | Used by gate | Must write |
|---|---|---|
| `build` | tests | `{ "problems": [] }` |
| `test` | tests | `{ "run": 42, "passed": 42, "failed": 0, "skipped": 0, "failures": [{ "name": "", "where": "file:line" }] }` |
| `session` | tests | `{ "steps": [{ "name": "", "ok": true, "detail": "" }] }` |
| `shots` | screenshots | `{ "shots": [{ "screen": "play", "size": "phone", "file": "path.png", "findings": [{ "rule": "", "detail": "" }] }] }` |
| `release` | release | `{ "problems": [] }` |
| `publish` | none: `npm run ship` runs it after a person says yes | nothing |
| `live` | none: `npm run live` | `{ "url": "", "problems": [] }` |

A step's `run` is one command, or a list of commands to run in order.

Two rules make this trustworthy:

- **The old result is deleted before a step runs.** If a command fails to write a new one, the gate fails and says so. Yesterday's evidence cannot pass today's gate.
- **The gate reads the result and decides for itself.** A command that ends happily with a skipped test in its result still fails.

Next to each `.json` result, a `.txt` file of the same name holds the version for people. The report links to that one.

- [browser.json](browser.json) is the stack this repo uses.
- [unity.example.json](unity.example.json) is a starting point for Unity.
