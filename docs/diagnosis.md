# Diagnosis: the second round that never ended

**What happened.** Every gate was green. A player lost, tapped **Try again**, lost again, and the game sat there: a fallen tower, no score, no button.

**Pattern.** Premature victory. "A full session works end to end" was reported as met.

**The fault.** A flag called `ended` stops a round from ending twice. The Play button cleared it. The Try again button did not. So the first round ended, and the second was already marked as over.

**The gap.** The session check went start, play, fail, see score, restart, and stopped there. That is one round and the first moment of another. And it did not lose the way a player does. It called `loseNow()`, a shortcut left in the game for testing, and the first thing `loseNow()` did was clear the flag. The check was truthful about a path that no player ever takes.

**What changed.**

- **Goal:** a session is now "three rounds in a row".
- **Check:** the session plays three rounds with real taps, and after each loss it asks whether there is a way forward.
- **Shortcut:** `loseNow()` is gone, so no later check can lean on it.
- **Regression:** `second-round-hang` in `harness/regressions.mjs` puts the fault back and makes sure it is caught.

The fix to the game was a few lines: both buttons now begin a round in the same place.
