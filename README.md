# Engineering the Loop, part 3: signals

This branch goes with **Signals: Giving the Agent Eyes.** The goal said what finished means. Now the agent can find out how close it is.

## What this part adds

- **`npm test`**: 34 tests of the rules, in about a second. It prints only what failed, and where.
- **`npm run shots`**: a photograph of every screen, staged with the longest content it will ever hold, and a list of any text that overlaps, spills or runs off the edge. The images land in [evidence/shots](evidence/shots).
- **[docs/signals.md](docs/signals.md)**: the signal audit, including the gaps.
- **A fix.** The first photograph of the play screen showed a long score sliding under the pause button. No unit test would have noticed. The layout now leaves room for it.

## Run it

You need Node 20 or later, and Chrome or Edge.

```
npm install
npm test
npm run shots
```

## Try this

Bring the fault back and watch the signal find it. In `game/style.css`, change the font size of `.score` to `68px` and run `npm run shots`:

```
LOOK play, phone: evidence/shots/play-phone.png
       off screen: "1,234,567" (#score) runs past the edge of the screen
       overlap: "1,234,567" (#score) and the "Pause" button overlap
```

That message names the screen, the file to open and the two things that collide. An agent can act on it without a second question.

## On another platform

The ladder is the same and the instruments change. In Unity, the fast tests are edit-mode tests, and the photographs come from a play-mode test that loads each scene, fills it with the longest strings, and calls `ScreenCapture.CaptureScreenshot` at each size.

**Before:** `git checkout part-2` · **Next:** `git checkout part-4`
