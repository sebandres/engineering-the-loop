# Before your next agent run

The whole series on one page. Each line links to where this repo does it.

**Goal** ([GOAL.md](GOAL.md))

- [ ] Is the outcome stated, with the reason?
- [ ] Are the done criteria observable facts?
- [ ] Are the constraints, non-goals, budget and stop conditions written down?

**Signals** ([docs/signals.md](docs/signals.md))

- [ ] Does every done criterion have a signal the agent can obtain alone?
- [ ] Are the signals fast, specific and truthful?
- [ ] Can the agent see the result the way a user would?

**Checks** ([harness/gates](harness/gates))

- [ ] Does the agent have to show evidence, not just report?
- [ ] Is the checker independent of the maker?
- [ ] Are the checks protected from the agent being checked?
- [ ] Is a human validating the plan before the expensive work?

**Context, tools and state** ([AGENTS.md](AGENTS.md), [PROGRESS.md](PROGRESS.md))

- [ ] Are the standing instructions short, with detail loaded on demand?
- [ ] Are the tools few, distinct and safe to repeat?
- [ ] Could a fresh agent resume the run from the written state?

**Limits** ([POLICY.md](POLICY.md))

- [ ] Are irreversible, outward-facing actions behind a human confirmation?
- [ ] Is there a budget, and a rule for stopping usefully?

**Learning** ([docs/after-a-bad-run.md](docs/after-a-bad-run.md))

- [ ] After a failure, did the harness gain something: a goal line, a signal, a check, better state or a limit?
