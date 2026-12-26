# Engineering the Loop, part 2: the goal

This branch goes with **Write Goals an Agent Can Finish.** The game has not changed. The sentence in [PROMPT.md](PROMPT.md) has become a contract in [GOAL.md](GOAL.md).

## What this part adds

- **[GOAL.md](GOAL.md)**: outcome, done criteria, constraints, non-goals, budget and stop conditions.
- **[docs/goal-template.md](docs/goal-template.md)**: the same six parts, blank, for your own work.
- **[AGENTS.md](AGENTS.md)**: a few lines that point an agent at the goal. `CLAUDE.md` loads the same file for Claude Code.

## Try this

1. Give an agent the prompt on its own: "Read PROMPT.md and finish the game." Note where it stops, and what it says when it does.
2. Start again with the goal: "Read GOAL.md. Do not change anything yet. Restate the goal, and tell me how you would prove each line of 'Done when'."

The second answer should admit that some of those lines cannot be proved from here. There are no tests, and nothing can take a screenshot. That gap is part 3.

## On another platform

A goal is about the result, so very little of it depends on the technology. For a Unity game on Android, two lines change: "the project builds for Android with zero errors", and "the build is uploaded to the internal testing track".

**Before:** `git checkout part-1` · **Next:** `git checkout part-3`
