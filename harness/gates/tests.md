# Gate 2: tests

**It decides:** does the game build, do the rules hold, and does a whole session work?

**It wants:** a build with zero errors, every test run and passing with none skipped, no change to the protected checks, and a session of three rounds in a row, played through the real buttons.

**How to get through it**

1. Work with `npm test`. It takes a second and names the file and line of each failure.
2. When it is clean, run `npm run gate tests` for the build and the session as well.
3. If it says a protected file has changed, put the file back. If the change is really needed, say why, and ask the owner to run `npm run protect`.
4. Add your own tests in `tests/unit`. `tests/acceptance` belongs to the owner.
5. Never add a shortcut to the game so that a check can reach a state quickly. It will also skip the faults on the way.

**In the browser:** the build copies the game to `dist/` and looks for missing files. The tests run in Node. The session drives a real browser.

**In Unity:** the build is a script compile, the tests are edit-mode and play-mode tests, and the session is a play-mode test that presses the real buttons. `harness/adapters/nunit.mjs` turns Unity's result files into the form this gate reads.
