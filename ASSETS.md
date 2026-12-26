# Assets

Everything here can be copied, changed and shipped in your own fork. No attribution is required, though the sound authors appreciate it.

## Art

Drawn for this repo and covered by its MIT licence.

- `game/assets/art/*.svg`: the originals, used by the browser game.
- `art-png/*.png`: the same art as PNG files with transparent backgrounds, for engines such as Unity that do not import SVG.

| Files | What they are |
|---|---|
| `block-crate`, `block-plank`, `block-stone`, `block-cushion`, `block-gift` | The five blocks. All are 36 units tall; the widths match `KINDS` in `game/js/core.js` |
| `base`, `hook` | What the tower stands on, and what the next block hangs from |
| `hills`, `cloud` | Scenery |
| `icon-*`, `app-icon` | Buttons and the logo |

## Sound and music

All of it is [CC0](https://creativecommons.org/publicdomain/zero/1.0/), which places it in the public domain. The files are unedited apart from being renamed after the action they play for. `game/assets/audio/sounds.json` records the original name of each one.

| Pack | Author | Used for |
|---|---|---|
| [100 CC0 metal and wood SFX](https://opengameart.org/content/100-cc0-metal-and-wood-sfx) | rubberduck | Wooden landings, the topple, the miss |
| [100 CC0 SFX](https://opengameart.org/content/100-cc0-sfx) | rubberduck | Stone and cushion landings |
| [Interface Sounds](https://opengameart.org/content/interface-sounds) | Kenney | Buttons, switches, the gift landing, the perfect drop |
| [85 Short music jingles](https://opengameart.org/content/85-short-music-jingles) | Kenney | The end of a round |
| [Two Simple Game Music Loops](https://opengameart.org/content/two-simple-game-music-loops) | qubodup | Menu and level music |

The files are Ogg Vorbis. A browser that cannot play that format runs the game in silence.
