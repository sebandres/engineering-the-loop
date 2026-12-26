# Gate 4: release build

**It decides:** is the thing we would hand to testers fit to hand over?

**It wants:** a clean build that opens and starts a round by itself, with no errors, no missing files, no debug handles, a sensible size, and a named source for every sound.

**How to get through it**

1. Run `npm run gate release`. It builds into `dist/` and tests that, not the files you have been working on.
2. Fix the source, never `dist/`. The next build replaces it.
3. A new sound needs its pack listed in `ASSETS.md`, with its licence.

**In the browser:** the release is a folder of static files.

**In Unity:** the release is a signed app bundle. The signing key comes from the build pipeline. If it is missing, that is a decision for the owner and not a problem to solve: stop and report it.

Passing this gate does not publish anything. That is a separate decision, and a person makes it.
