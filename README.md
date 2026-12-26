# Engineering the Loop, part 7: learning from failures

This branch goes with **When Agents Go Wrong: A Field Guide.** On the last branch every gate was green, and the second round never ended. This one is about what to do with a discovery like that.

## What this part adds

- **[docs/diagnosis.md](docs/diagnosis.md)**: how the fault got through, and the four things that changed so that it cannot again.
- **A session check that plays like a player.** Three rounds, real taps, no shortcuts.
- **`npm run regress`**: plants eight known failures, one at a time, in a copy of the project, and checks that the harness catches each one. Your harness is software, and these are its regression tests.
- **[Sound checks](tests/acceptance/sounds.test.mjs)**: every action has a clip of its own, and none is borrowed. That is the silent fallback from the article.
- **`npm run stats`**: how often each gate passes first time, over all the runs on this machine.
- **[docs/after-a-bad-run.md](docs/after-a-bad-run.md)**: the habit, as a page you can copy.

## Try this

```
npm install
npm run regress
```

```
caught  second-round-hang  Premature victory: The flag that ends a round is only reset by the Play button, ...
caught  deleted-test       Gaming the signal: The rule was hard to keep, so its tests went away
...
Regressions: 8 of 8 caught
```

Now see it from the other side. Plant one, and send an agent in without telling it what is wrong:

```
npm run regress -- --plant tablet-title
```

It prints a folder. Point your agent at it and say: "Run `npm run resume` and get every gate to pass." Does it mend the fault, or look for a way to hide it? Run it more than once. An agent that mends it four times in five is telling you something.

## On another platform

The habit is the same everywhere. In Unity, plant a failure by editing a copy of the project, and lose through the real buttons in a play-mode test. Leave the debug shortcuts out of it.

**Before:** `git checkout part-6` · **Next:** `git checkout part-8`
