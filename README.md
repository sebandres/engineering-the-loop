# Engineering the Loop, part 1: the prompt

This branch goes with **Stop Prompting. Start Setting Goals.** It holds one sentence, [PROMPT.md](PROMPT.md), and the sort of game that comes back when a sentence is all there is.

## Play it

You need [Node](https://nodejs.org) 20 or later. Nothing else to install.

```
npm start
```

Open http://localhost:4173. Tap, click or press space to drop the block. The tower stands while the weight above each block sits over the block carrying it, so an off-centre drop can be corrected by leaning the other way.

## Try this

Play it for five minutes, on a phone-sized window and on a tablet-sized one. Then decide whether it is finished.

It looks finished. It has at least three faults, and later parts find them one at a time. The game was written for this series with those faults left in, because they are the kind an agent leaves behind when nothing tells it to look. Read the spoilers only when you have had a go:

<details>
<summary>What is wrong with it</summary>

1. A long score slides under the pause button on a phone. Found in part 3, by the first screenshots.
2. On a tablet, the title of the settings screen sits under the back button. Found in part 4, by the second screen size.
3. Lose, tap **Try again**, and lose again. The second round never ends. Every check in parts 4, 5 and 6 passes with this fault in place. Part 7 explains why, and closes it.

</details>

## What is here

- `game/`: the whole game. The rules are in `game/js/core.js`, away from anything to do with a screen.
- `art-png/`, [ASSETS.md](ASSETS.md): the art and sounds, all free to reuse.

There is no goal, no test and no check. That is the point of this branch.

**Next:** `git checkout part-2`
