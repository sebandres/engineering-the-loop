# Engineering the Loop, part 8: more than one agent

This branch goes with **Many Agents, and the Engineer's New Job.** It adds the second agent worth having first, a reviewer who did not do the work, and the brief that any further agent needs.

## What this part adds

- **`npm run review`** writes a brief for an independent reviewer: the goal, the pictures and what to look for, without a word about why things were done the way they were.
- **[A reviewer agent](.claude/agents/reviewer.md)** for Claude Code. In any other tool, open a new session and give it `evidence/review-brief.md`.
- **The review goes in the report.** An open finding holds up `npm run ship`. A review counts only for the version it looked at.
- **[Briefs](docs/briefs/example.md)**: the same handover written thin and written in full, a [template](docs/briefs/template.md), and what to settle before several agents start at once.
- **[CHECKLIST.md](CHECKLIST.md)**: the whole series on one page.

## Try this

```
npm install
npm run check
npm run review
```

Hand the brief to an agent in a new session. Then make the game worse in a way no check here can measure: in `game/style.css`, change the `--ink` colour to `#b9d9ee`. Run `npm run resume`, and see that every gate still passes. Run `npm run review` again and hand the new brief to another fresh agent. That difference is what a second pair of eyes is for.

To insist on a review before anything is published, set `"review": "required"` in `harness.config.json`.

## On another platform

The brief lists pictures, a report and a goal. Nothing in it depends on what made them.

**Before:** `git checkout part-7` · **The finished version:** `git checkout main`
