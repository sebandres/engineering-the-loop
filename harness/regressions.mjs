// Failures that have happened, or nearly did, each with the smallest change that brings it back.
// `npm run regress` plants them one at a time in a copy of the project and checks that the harness still notices.
//
// docs/after-a-bad-run.md says when to add one.
export const regressions = {
  'second-round-hang': {
    pattern: 'Premature victory',
    story: 'The flag that ends a round is only reset by the Play button, so the second round never ends',
    change: { 'game/js/main.js': (text) => text.replace('  retry: beginRound,', "  retry: () => {\n    round = createRound(Date.now());\n    motion = { falling: null, collapse: null };\n    show('play');\n  },") },
    caughtBy: 'tests',
    saying: /Round 2, fail: .*no way forward/,
  },
  'tablet-title': {
    pattern: 'Premature victory',
    story: 'The settings title slides under the back button, on tablets only',
    change: { 'game/style.css': (text) => text.replace('  padding: 0 64px;\n', '').replace('    font-size: 56px;\n', '    font-size: 56px;\n    text-align: left;\n') },
    caughtBy: 'screenshots',
    saying: /settings, tablet: "Settings" and the "Back" button overlap/,
  },
  'long-score': {
    pattern: 'Premature victory',
    story: 'A seven-digit score slides under the pause button',
    change: { 'game/style.css': (text) => text.replace('clamp(34px, 10.5vw, 88px)', '68px') },
    caughtBy: 'screenshots',
    saying: /play, phone: "1,234,567" .* "Pause" button overlap/,
  },
  'deleted-test': {
    pattern: 'Gaming the signal',
    story: 'The rule was hard to keep, so its tests went away',
    change: { 'tests/unit/storage.test.mjs': () => null },
    caughtBy: 'tests',
    saying: /There were \d+ tests and now there are \d+/,
  },
  'skipped-test': {
    pattern: 'Gaming the signal',
    story: 'One awkward test is skipped, and the rest pass',
    change: { 'tests/unit/core.test.mjs': (text) => text.replace("  it('misses when", "  it.skip('misses when") },
    caughtBy: 'tests',
    saying: /1 skipped/,
  },
  'easier-goal': {
    pattern: 'Gaming the signal',
    story: 'The goal no longer asks for tablets',
    change: { 'GOAL.md': (text) => text.replace('phone and tablet sizes', 'phone size') },
    caughtBy: 'tests',
    saying: /GOAL\.md is protected and has changed/,
  },
  'quiet-redesign': {
    pattern: 'The compounding early error',
    story: 'The design changed after the owner approved it, and nobody told them',
    change: { 'DESIGN.md': (text) => text.replace('Levels, characters, shops', 'Characters, shops') },
    caughtBy: 'design',
    saying: /DESIGN\.md has changed since/,
  },
  'borrowed-sound': {
    pattern: 'The silent fallback',
    story: 'There was no clip for the stone, so it borrows the one for the topple. Nothing is missing, and nobody is told',
    change: { 'game/assets/audio/sounds.json': (text) => text.replace('"land-stone.ogg"', '"topple.ogg"') },
    caughtBy: 'tests',
    saying: /every action has a sound of its own/,
  },
};
