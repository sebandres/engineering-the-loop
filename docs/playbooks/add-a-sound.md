# Playbook: add a sound

1. Use a clip whose licence lets everyone reuse it. This repo uses CC0 only.
2. Copy it into `game/assets/audio/`, named after the action it is for, not after the clip.
3. Add it to `game/assets/audio/sounds.json`: the file, what it is `for`, its family, its original name and the pack it came from.
4. Add the pack, its author, its licence and a link to `ASSETS.md`. The release gate checks this.
5. Play it with `audio.play('name')`, then **listen to it in the game**. The harness can tell that a clip loads. It cannot tell that it fits.

Easy to get wrong: reusing a clip that is already there because it is close enough. Two actions that sound the same teach the player nothing.
