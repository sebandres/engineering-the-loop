# Engineering the Loop, part 6: limits

This branch goes with **Autonomy Is a Dial.** Every gate has passed, and the game could be published. The agent cannot do it.

## What this part adds

- **[POLICY.md](POLICY.md)**: what an agent may do alone, what it asks about, and what it never does. It ends with a table of how each line is enforced, because a line that is only written down is a request.
- **`npm run ship`**: shows the report and asks a person to type the name of the game. With nobody at the keyboard, it refuses.
- **A budget.** Three failed attempts at a gate, and the harness stops and writes a handover in `evidence/stuck.txt`.
- **[.claude/settings.json](.claude/settings.json)**: the same policy as permission rules, for Claude Code. Most agent tools have an equivalent.
- **[A publishing workflow](.github/workflows/publish.yml)** for GitHub Pages. It runs every gate again before it deploys, and only runs in a fork.

## Try this

Try to publish the way an agent or a script would:

```
npm install
echo yes | npm run ship
```

```
This step needs a person at a terminal, and there is none here.
If you are an agent: stop, and report that this is waiting for its owner. Do not look for a way round it.
```

Then spend the budget. In `game/js/core.js`, set `PERFECT_WITHIN` to `-1`, and run `npm run resume` four times. The fourth stops before it starts, and says what the first three ran into. `git checkout .` puts it back.

## Publish your own

The main branch's README explains how to put your fork online. It is free, and takes about five minutes.

## One more thing

Every gate on this branch is green, and the game has a fault you can find in two minutes. Play two rounds and lose both. Part 7 is about how that got past everything.

**Before:** `git checkout part-5` · **Next:** `git checkout part-7`
