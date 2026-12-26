// The rules of the game. No screen, no sound, no clock: everything here can be tested in milliseconds.
//
// A block swings from side to side. The player drops it onto the tower. The tower stands for as long as
// the weight above every block sits over the block that carries it. Off-centre drops are allowed, and can
// be corrected by leaning the other way.

export const FIELD_WIDTH = 360;
export const BLOCK_HEIGHT = 36;
export const BASE_WIDTH = 170;
export const PERFECT_WITHIN = 3;
export const SWING = 130;
export const POINTS_PER_BLOCK = 100;
export const POINTS_PER_PERFECT = 50;

export const KINDS = {
  crate: { width: 96, mass: 1 },
  plank: { width: 124, mass: 0.8 },
  stone: { width: 92, mass: 2 },
  cushion: { width: 104, mass: 0.4 },
  gift: { width: 76, mass: 0.8 },
};

const CENTRE = FIELD_WIDTH / 2;
const names = Object.keys(KINDS);

// A small seeded generator, so that the same seed always gives the same blocks.
function nextRandom(state) {
  state.seed = (state.seed + 0x6d2b79f5) | 0;
  let t = Math.imul(state.seed ^ (state.seed >>> 15), 1 | state.seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

export function swingSpeed(height) {
  return Math.min(95 + height * 5, 230);
}

function hangNextBlock(state) {
  const kind = names[Math.floor(nextRandom(state) * names.length)];
  const fromLeft = state.height % 2 === 0;
  state.current = {
    kind,
    ...KINDS[kind],
    x: CENTRE + (fromLeft ? -SWING : SWING),
    direction: fromLeft ? 1 : -1,
  };
}

export function createRound(seed = 1) {
  const state = {
    seed,
    blocks: [{ kind: 'base', width: BASE_WIDTH, mass: 0, x: CENTRE }],
    current: null,
    height: 0,
    score: 0,
    streak: 0,
    status: 'playing',
    cause: null,
    brokeAt: null,
  };
  hangNextBlock(state);
  return state;
}

export function step(state, seconds) {
  if (state.status !== 'playing') return;
  const block = state.current;
  block.x += block.direction * swingSpeed(state.height) * seconds;
  const left = CENTRE - SWING;
  const right = CENTRE + SWING;
  if (block.x > right) {
    block.x = Math.max(left, 2 * right - block.x);
    block.direction = -1;
  } else if (block.x < left) {
    block.x = Math.min(right, 2 * left - block.x);
    block.direction = 1;
  }
}

// How close the tower is to falling. `lean` runs from -1 (about to fall left) to 1 (about to fall right),
// and `at` is the block carrying the worst load. Beyond 1 in either direction, it falls.
export function balance(blocks) {
  let worst = { lean: 0, at: 0 };
  let mass = 0;
  let moment = 0;
  for (let i = blocks.length - 2; i >= 0; i--) {
    const above = blocks[i + 1];
    const below = blocks[i];
    mass += above.mass;
    moment += above.mass * above.x;
    const left = Math.max(above.x - above.width / 2, below.x - below.width / 2);
    const right = Math.min(above.x + above.width / 2, below.x + below.width / 2);
    const lean = (moment / mass - (left + right) / 2) / ((right - left) / 2);
    if (Math.abs(lean) > Math.abs(worst.lean)) worst = { lean, at: i };
  }
  return worst;
}

export function drop(state) {
  if (state.status !== 'playing') return null;
  const block = state.current;
  const top = state.blocks[state.blocks.length - 1];
  const offset = block.x - top.x;

  if (Math.abs(offset) >= (block.width + top.width) / 2) {
    state.status = 'over';
    state.cause = 'miss';
    return { result: 'miss', block };
  }

  const perfect = Math.abs(offset) <= PERFECT_WITHIN;
  if (perfect) block.x = top.x;
  state.blocks.push({ kind: block.kind, width: block.width, mass: block.mass, x: block.x });

  const { lean, at } = balance(state.blocks);
  if (Math.abs(lean) > 1) {
    state.status = 'over';
    state.cause = 'topple';
    state.brokeAt = at;
    return { result: 'topple', block };
  }

  state.height += 1;
  state.streak = perfect ? state.streak + 1 : 0;
  state.score += POINTS_PER_BLOCK + (perfect ? POINTS_PER_PERFECT * Math.min(state.streak, 10) : 0);
  hangNextBlock(state);
  return { result: perfect ? 'perfect' : 'landed', block };
}
