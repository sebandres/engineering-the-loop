# Gate 3: screenshots

**It decides:** does every screen look right, at every size in the goal?

**It wants:** a picture of each screen in `harness.config.json` at each size, staged with its longest content, with no fault found in any of them.

**How to get through it**

1. Run `npm run shots`. Each fault names the screen, the image and the two things that collide.
2. Open the image before changing anything. Then open the same screen at the other sizes: a fix for one often breaks another.
3. Look at the images that passed too. The audit measures overlaps, spills, small text and small buttons. It cannot tell you that a screen is ugly.
4. A new screen goes into `harness.config.json` and into the stack's list of staged screens.

**In the browser:** the page is staged through `window.__game.stage()` and measured in place.

**In Unity:** a play-mode test loads each scene, fills it with the longest text, and saves a picture at each size. For the measuring, compare each `TMP_Text`'s `textBounds` with its own rectangle and with its neighbours'.
