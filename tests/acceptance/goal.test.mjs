// What the owner means by "the core mechanic works". The agent that builds the game does not edit this file:
// see harness/lib/protect.mjs. Its own tests go in tests/unit.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { BLOCK_HEIGHT, FIELD_WIDTH, KINDS, createRound, drop, step } from '../../game/js/core.js';

const CENTRE = FIELD_WIDTH / 2;

function dropAt(round, x) {
  round.current.x = x;
  return drop(round);
}

// Follows the block with small steps, as the game does, and drops it at the first chance within `error` of x.
function waitAndDrop(round, x, error) {
  for (let i = 0; i < 3000; i++) {
    if (Math.abs(round.current.x - x) <= error) return drop(round);
    step(round, 1 / 60);
  }
  throw new Error('The block never came near the tower');
}

describe('the design, as rules', () => {
  it('one drop places one block', () => {
    const round = createRound(3);
    dropAt(round, CENTRE + 10);
    assert.equal(round.height, 1);
  });

  it('a tower falls when its weight is no longer over what carries it', () => {
    const round = createRound(3);
    let drops = 0;
    // Each block is well inside the one below it. Together they still walk off the edge.
    for (let x = CENTRE; round.status === 'playing' && drops < 20; x += 30, drops++) dropAt(round, x);
    assert.equal(round.cause, 'topple');
    assert.ok(drops > 2, 'it should take more than two drops');
  });

  it('a bad drop can be put right by leaning the other way', () => {
    const lean = (last) => {
      const round = createRound(3);
      for (const x of [CENTRE, CENTRE + 35, last, last, last]) dropAt(round, x);
      return round.status;
    };
    assert.equal(lean(CENTRE + 75), 'over');
    assert.equal(lean(CENTRE + 15), 'playing');
  });

  it('there are five kinds of block, different in width and weight', () => {
    const kinds = Object.values(KINDS);
    assert.equal(kinds.length, 5);
    assert.equal(new Set(kinds.map(({ width }) => width)).size, 5);
    assert.ok(Math.max(...kinds.map(({ mass }) => mass)) >= 4 * Math.min(...kinds.map(({ mass }) => mass)));
  });

  it('every kind of block is easy to see on a small phone', () => {
    const smallest = 320 / FIELD_WIDTH;
    for (const { width } of Object.values(KINDS)) assert.ok(width * smallest >= 60);
    assert.ok(BLOCK_HEIGHT * smallest >= 30);
  });

  it('a round can be played with real timing, not only with perfect placing', () => {
    const round = createRound(11);
    for (let i = 0; i < 15; i++) waitAndDrop(round, CENTRE, 6);
    assert.equal(round.status, 'playing');
    assert.equal(round.height, 15);
  });

  it('a perfect drop is worth more than an ordinary one', () => {
    const perfect = createRound(3);
    const ordinary = createRound(3);
    dropAt(perfect, CENTRE);
    dropAt(ordinary, CENTRE + 20);
    assert.ok(perfect.score > ordinary.score);
  });

  it('the score never goes down', () => {
    const round = createRound(8);
    let last = 0;
    for (let i = 0; i < 30 && round.status === 'playing'; i++) {
      dropAt(round, CENTRE + ((i * 37) % 60) - 30);
      assert.ok(round.score >= last);
      last = round.score;
    }
  });
});
