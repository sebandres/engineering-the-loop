// Every screen the player can reach, staged with the longest content it will ever have to hold.
// Screenshots of the easy case only prove that the easy case works.
const TOWER = [
  ['plank', 184, 124, 0.8],
  ['stone', 178, 92, 2],
  ['crate', 190, 96, 1],
  ['cushion', 181, 104, 0.4],
  ['gift', 188, 76, 0.8],
  ['crate', 176, 96, 1],
];
const LONGEST = 1234567;

export const screens = {
  title: { on: 'title', best: LONGEST },
  play: { on: 'play', blocks: TOWER, score: LONGEST, best: LONGEST },
  pause: { on: 'pause', blocks: TOWER, score: LONGEST, best: LONGEST },
  settings: { on: 'settings' },
  gameover: { on: 'gameover', score: LONGEST, best: LONGEST, verdict: 'Missed the tower' },
};
