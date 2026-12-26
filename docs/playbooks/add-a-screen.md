# Playbook: add a screen

1. Check `DESIGN.md`. A screen that is not listed there changes the design, and the owner approves that first.
2. Add the markup to `game/index.html` with `data-for="name"`, and the button that leads to it.
3. Add its button actions to `buttons` in `game/js/main.js`. Every screen needs a way out.
4. Ask the owner to add `name` to `screens` in `harness.config.json` and to stage it, with its longest content, in `harness/stacks/browser/screens.mjs`. Until then nobody is looking at it.
5. `npm run shots`, and open the new image at **both** sizes.
6. `npm run resume`.

Easy to get wrong: the large type starts at 700 pixels wide. A heading that fits on a phone can collide on a tablet.
