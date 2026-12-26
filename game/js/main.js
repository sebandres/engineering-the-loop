// Screens, input and the frame loop. The rules live in core.js and the drawing in view.js.
import { balance, createRound, drop, step } from './core.js';
import { createAudio } from './audio.js';
import { load, save } from './storage.js';
import { createView } from './view.js';

const FALL_SECONDS = 0.16;
const COLLAPSE_SECONDS = 0.9;
const LANDING_SOUND = { crate: 'land-wood', plank: 'land-wood', stone: 'land-stone', cushion: 'land-cushion', gift: 'land-gift' };

const $ = (id) => document.getElementById(id);
const settings = load();
const audio = createAudio(settings);
const view = await createView($('field'));

let round = createRound(Date.now());
let motion = { falling: null, collapse: null };
let screen = 'title';
let settingsCameFrom = 'title';
let ended = false;
let frozen = false;

function show(name) {
  screen = name;
  document.body.dataset.screen = name;
  motion.hook = name === 'play' || name === 'pause';
  for (const section of document.querySelectorAll('[data-for]')) {
    section.hidden = !section.dataset.for.split(' ').includes(name);
  }
  audio.playMusic(name === 'play' ? 'music-level' : 'music-menu');
  refresh();
}

function refresh() {
  const number = (value) => value.toLocaleString('en-GB');
  $('score').textContent = number(round.score);
  $('best').textContent = `Best ${number(settings.best)}`;
  $('title-best').textContent = settings.best ? `Best ${number(settings.best)}` : 'Keep the weight over the middle';
  $('final-score').textContent = number(round.score);
  $('final-best').textContent = `Best ${number(settings.best)}`;
  $('music').setAttribute('aria-checked', settings.music);
  $('sound').setAttribute('aria-checked', settings.sound);
  const lean = round.cause === 'topple' ? 0 : balance(round.blocks).lean;
  $('bubble').style.left = `${50 + Math.max(-1, Math.min(1, lean)) * 42}%`;
  $('level').dataset.danger = Math.abs(lean) > 0.7;
}

function start() {
  ended = false;
  round = createRound(Date.now());
  motion = { falling: null, collapse: null };
  show('play');
}

function retry() {
  round = createRound(Date.now());
  motion = { falling: null, collapse: null };
  show('play');
}

// The collapse and a late tap can both finish a round, so make sure it only ends once.
function endRound() {
  if (ended) return;
  ended = true;
  const isBest = round.score > settings.best;
  if (isBest) {
    settings.best = round.score;
    save(settings);
  }
  $('verdict').textContent = isBest ? 'New best!' : round.cause === 'miss' ? 'Missed the tower' : 'It fell over';
  audio.play(isBest ? 'new-best' : 'game-over');
  show('gameover');
}

function tapField() {
  if (screen !== 'play' || motion.falling || round.status !== 'playing') return;
  motion.falling = { block: { ...round.current }, progress: 0 };
}

function land() {
  motion.falling = null;
  const { result, block } = drop(round);
  if (result === 'miss' || result === 'topple') {
    audio.play(result);
    motion.collapse = 0;
  } else {
    audio.play(LANDING_SOUND[block.kind]);
    if (result === 'perfect') audio.play('perfect');
  }
  refresh();
}

function advance(seconds) {
  if (screen !== 'play') return;
  if (motion.falling) {
    motion.falling.progress += seconds / FALL_SECONDS;
    if (motion.falling.progress >= 1) land();
  } else if (motion.collapse !== null) {
    motion.collapse += seconds / COLLAPSE_SECONDS;
    if (motion.collapse >= 1) endRound();
  } else {
    step(round, seconds);
  }
}

const buttons = {
  play: start,
  retry,
  pause: () => show('pause'),
  resume: () => show('play'),
  home: () => show('title'),
  settings: () => {
    settingsCameFrom = screen;
    show('settings');
  },
  back: () => show(settingsCameFrom),
  music: () => toggle('music'),
  sound: () => toggle('sound'),
};

function toggle(name) {
  settings[name] = !settings[name];
  save(settings);
  audio.refresh();
  refresh();
}

document.addEventListener('click', (event) => {
  const button = event.target.closest('[data-do]');
  if (!button) return;
  audio.unlock();
  const action = button.dataset.do;
  audio.play(action === 'back' ? 'back' : action === 'music' || action === 'sound' ? 'toggle' : 'button');
  buttons[action]();
  button.blur();
});

$('field').addEventListener('pointerdown', tapField);
document.addEventListener('keydown', (event) => {
  if (event.repeat || event.target.closest('button')) return;
  if (event.code === 'Space') {
    event.preventDefault();
    tapField();
  }
  if (event.code === 'Escape' && screen === 'play') show('pause');
});

let last = performance.now();
function frame(now) {
  const seconds = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!frozen) {
    advance(seconds);
    view.draw(round, motion, seconds);
  }
  requestAnimationFrame(frame);
}

show('title');
requestAnimationFrame(frame);
document.body.dataset.ready = 'true';

// For debug.js, which the release build leaves out.
export const game = {
  state: () => ({ screen, round, falling: Boolean(motion.falling), collapsing: motion.collapse !== null }),
  loseNow() {
    ended = false;
    round.cause = 'topple';
    endRound();
  },
  // Holds one screen still, in a chosen state, so that it can be photographed.
  stage({ on, blocks = [], score = 0, best = 0, verdict }) {
    frozen = true;
    round = createRound(7);
    for (const [kind, x, width, mass] of blocks) round.blocks.push({ kind, x, width, mass });
    round.height = blocks.length;
    round.score = score;
    round.current.x = 228;
    settings.best = best;
    motion = { falling: null, collapse: null };
    if (verdict) $('verdict').textContent = verdict;
    show(on);
    view.draw(round, motion, null);
  },
};
