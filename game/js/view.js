// Draws the round onto the canvas. It reads the state and never changes it.
import { BLOCK_HEIGHT, FIELD_WIDTH, KINDS } from './core.js';

const ART = 'assets/art/';
const VISIBLE_HEIGHT = 560;
const GROUND = 92;
// Sky colours from the ground upwards. The higher the tower, the later the hour.
const SKY = [
  { at: 0, top: [94, 184, 236], bottom: [205, 236, 250] },
  { at: 14, top: [104, 142, 222], bottom: [255, 205, 170] },
  { at: 28, top: [62, 66, 140], bottom: [240, 140, 150] },
  { at: 45, top: [22, 26, 66], bottom: [70, 72, 140] },
];

function loadArt(names) {
  return Promise.all(
    names.map(
      (name) =>
        new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve([name, image]);
          image.onerror = () => reject(new Error(`Art "${name}" is missing from ${ART}`));
          image.src = `${ART}${name}.svg`;
        }),
    ),
  ).then(Object.fromEntries);
}

function skyAt(height) {
  const next = SKY.findIndex((band) => band.at > height);
  if (next === -1) return SKY[SKY.length - 1];
  const a = SKY[next - 1];
  const b = SKY[next];
  const t = (height - a.at) / (b.at - a.at);
  const mix = (from, to) => from.map((value, i) => value + (to[i] - value) * t);
  return { top: mix(a.top, b.top), bottom: mix(a.bottom, b.bottom) };
}

const rgb = (colour) => `rgb(${colour.map(Math.round).join(' ')})`;

export async function createView(canvas) {
  const context = canvas.getContext('2d');
  const blocks = Object.keys(KINDS).map((kind) => `block-${kind}`);
  const art = await loadArt([...blocks, 'base', 'hook', 'hills', 'cloud']);
  let camera = 0;

  // `motion` carries what is moving but is not part of the rules: the block in the air, and the collapse.
  function draw(state, motion, seconds) {
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const scale = Math.min(width / FIELD_WIDTH, height / VISIBLE_HEIGHT);
    const viewHeight = height / scale;

    const target = Math.max(0, (state.blocks.length - 1) * BLOCK_HEIGHT + GROUND - viewHeight * 0.42);
    camera = seconds === null ? target : camera + (target - camera) * Math.min(1, seconds * 6);

    context.setTransform(ratio, 0, 0, ratio, 0, 0);
    const sky = skyAt(camera / BLOCK_HEIGHT);
    const gradient = context.createLinearGradient(0, 0, 0, height);
    gradient.addColorStop(0, rgb(sky.top));
    gradient.addColorStop(1, rgb(sky.bottom));
    context.fillStyle = gradient;
    context.fillRect(0, 0, width, height);

    // From here on, one unit is one field unit, and y grows upwards from the ground.
    context.translate((width - FIELD_WIDTH * scale) / 2, height);
    context.scale(scale, scale);
    const sideways = (width / scale - FIELD_WIDTH) / 2;

    for (let i = 0; i < 9; i++) {
      const y = 330 + i * 190 - camera * 0.6;
      const x = ((i * 173) % (FIELD_WIDTH + 2 * sideways)) - sideways - 40;
      context.globalAlpha = 0.85;
      context.drawImage(art.cloud, x, -y, 96, 40);
    }
    context.globalAlpha = 1;

    const hillsWidth = Math.max(720, FIELD_WIDTH + 2 * sideways);
    const hillsHeight = (hillsWidth * 220) / 720;
    context.drawImage(art.hills, (FIELD_WIDTH - hillsWidth) / 2, camera - hillsHeight, hillsWidth, hillsHeight);

    const floor = (level) => camera - GROUND - level * BLOCK_HEIGHT;
    context.drawImage(art.base, 95, camera - GROUND, 170, 44);

    state.blocks.forEach((block, level) => {
      if (level === 0) return;
      const fallen = motion.collapse !== null && state.brokeAt !== null && level > state.brokeAt;
      drawBlock(block, floor(level), fallen ? motion.collapse : 0, level);
    });

    if (motion.falling) {
      const from = floor(state.blocks.length - 1) - 150;
      const to = floor(state.blocks.length);
      drawBlock(motion.falling.block, from + (to - from) * motion.falling.progress ** 2, 0, 0);
    } else if (state.cause === 'miss' && motion.collapse !== null) {
      drawBlock(state.current, floor(state.blocks.length) + motion.collapse ** 2 * 900, motion.collapse, 0);
    } else if (state.status === 'playing' && motion.hook) {
      const y = floor(state.blocks.length - 1) - 150;
      context.fillStyle = '#24304F';
      context.fillRect(state.current.x - 1.5, y - 700, 3, 676);
      context.drawImage(art.hook, state.current.x - 20, y - 27, 40, 30);
      drawBlock(state.current, y, 0, 0);
    }
  }

  function drawBlock(block, y, collapse, level) {
    context.save();
    context.translate(block.x, y + BLOCK_HEIGHT / 2);
    if (collapse) {
      const side = block.x >= FIELD_WIDTH / 2 ? 1 : -1;
      context.translate(side * collapse * (60 + level * 9), collapse ** 2 * (420 + level * 20));
      context.rotate(side * collapse * (1.2 + (level % 3) * 0.5));
    }
    context.drawImage(art[`block-${block.kind}`], -block.width / 2, -BLOCK_HEIGHT / 2, block.width, BLOCK_HEIGHT);
    context.restore();
  }

  return { draw };
}
