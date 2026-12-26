import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import {
  BASE_WIDTH, FIELD_WIDTH, KINDS, PERFECT_WITHIN, POINTS_PER_BLOCK, POINTS_PER_PERFECT, SWING,
  balance, createRound, drop, step, swingSpeed,
} from '../../game/js/core.js';

const CENTRE = FIELD_WIDTH / 2;
const base = { kind: 'base', width: BASE_WIDTH, mass: 0, x: CENTRE };
const block = (x, width = 100, mass = 1) => ({ kind: 'crate', x, width, mass });

// Drops the next block with its centre at x, whatever kind it is.
function dropAt(round, x) {
  round.current.x = x;
  return drop(round);
}

describe('a new round', () => {
  it('starts with only the base standing', () => {
    const round = createRound(1);
    assert.equal(round.blocks.length, 1);
    assert.equal(round.blocks[0].kind, 'base');
  });

  it('starts with no score, no height and no streak', () => {
    const { score, height, streak, status } = createRound(1);
    assert.deepEqual({ score, height, streak, status }, { score: 0, height: 0, streak: 0, status: 'playing' });
  });

  it('has a block ready to drop', () => {
    assert.ok(Object.keys(KINDS).includes(createRound(1).current.kind));
  });

  it('gives the same blocks for the same seed', () => {
    const kinds = (seed) => {
      const round = createRound(seed);
      return Array.from({ length: 20 }, () => dropAt(round, CENTRE).block.kind);
    };
    assert.deepEqual(kinds(42), kinds(42));
    assert.notDeepEqual(kinds(42), kinds(43));
  });

  it('uses every kind of block before long', () => {
    const round = createRound(5);
    const kinds = new Set(Array.from({ length: 60 }, () => dropAt(round, CENTRE).block.kind));
    assert.equal(kinds.size, Object.keys(KINDS).length);
  });
});

describe('the swinging block', () => {
  it('moves by its speed', () => {
    const round = createRound(1);
    const from = round.current.x;
    step(round, 0.1);
    assert.ok(Math.abs(Math.abs(round.current.x - from) - swingSpeed(0) * 0.1) < 1e-9);
  });

  it('turns round at both ends and never leaves its track', () => {
    const round = createRound(1);
    const directions = new Set();
    for (let i = 0; i < 2000; i++) {
      step(round, 1 / 60);
      directions.add(round.current.direction);
      assert.ok(Math.abs(round.current.x - CENTRE) <= SWING + 1e-9);
    }
    assert.equal(directions.size, 2);
  });

  it('stays on its track when a frame takes far too long', () => {
    const round = createRound(1);
    step(round, 30);
    assert.ok(Math.abs(round.current.x - CENTRE) <= SWING);
  });

  it('speeds up as the tower grows', () => {
    assert.ok(swingSpeed(10) > swingSpeed(0));
  });

  it('stops speeding up at some point', () => {
    assert.equal(swingSpeed(1000), swingSpeed(500));
  });

  it('comes in from alternate sides', () => {
    const round = createRound(1);
    const first = Math.sign(round.current.x - CENTRE);
    dropAt(round, CENTRE);
    assert.equal(Math.sign(round.current.x - CENTRE), -first);
  });
});

describe('dropping a block', () => {
  it('adds it to the tower', () => {
    const round = createRound(1);
    dropAt(round, CENTRE + 20);
    assert.equal(round.blocks.length, 2);
    assert.equal(round.blocks[1].x, CENTRE + 20);
    assert.equal(round.height, 1);
  });

  it('is perfect within the margin, and snaps into line', () => {
    const round = createRound(1);
    assert.equal(dropAt(round, CENTRE + PERFECT_WITHIN).result, 'perfect');
    assert.equal(round.blocks[1].x, CENTRE);
  });

  it('is not perfect just outside the margin', () => {
    const round = createRound(1);
    assert.equal(dropAt(round, CENTRE + PERFECT_WITHIN + 0.5).result, 'landed');
  });

  it('misses when nothing overlaps', () => {
    const round = createRound(1);
    const reach = (round.current.width + BASE_WIDTH) / 2;
    assert.equal(dropAt(round, CENTRE + reach).result, 'miss');
    assert.equal(round.status, 'over');
    assert.equal(round.cause, 'miss');
  });

  it('topples when it hangs too far over the edge', () => {
    const round = createRound(1);
    assert.equal(dropAt(round, CENTRE + BASE_WIDTH / 2 + 5).result, 'topple');
    assert.equal(round.cause, 'topple');
    assert.equal(round.brokeAt, 0);
  });

  it('does nothing once the round is over', () => {
    const round = createRound(1);
    dropAt(round, CENTRE + 400);
    const height = round.blocks.length;
    assert.equal(drop(round), null);
    assert.equal(round.blocks.length, height);
  });

  it('leaves the block still once the round is over', () => {
    const round = createRound(1);
    dropAt(round, CENTRE + 400);
    const { x } = round.current;
    step(round, 1);
    assert.equal(round.current.x, x);
  });
});

describe('scoring', () => {
  it('gives points for a block that stays up', () => {
    const round = createRound(1);
    dropAt(round, CENTRE + 15);
    assert.equal(round.score, POINTS_PER_BLOCK);
  });

  it('pays more for each perfect drop in a row', () => {
    const round = createRound(1);
    dropAt(round, CENTRE);
    dropAt(round, CENTRE);
    assert.equal(round.score, 2 * POINTS_PER_BLOCK + (1 + 2) * POINTS_PER_PERFECT);
  });

  it('stops raising the bonus after ten in a row', () => {
    const round = createRound(1);
    for (let i = 0; i < 11; i++) dropAt(round, CENTRE);
    const before = round.score;
    dropAt(round, CENTRE);
    assert.equal(round.score - before, POINTS_PER_BLOCK + 10 * POINTS_PER_PERFECT);
  });

  it('starts the streak again after an ordinary drop', () => {
    const round = createRound(1);
    dropAt(round, CENTRE);
    dropAt(round, CENTRE + 10);
    assert.equal(round.streak, 0);
  });

  it('gives nothing for the drop that ends the round', () => {
    const round = createRound(1);
    dropAt(round, CENTRE);
    const { score } = round;
    dropAt(round, CENTRE + 400);
    assert.equal(round.score, score);
  });
});

describe('balance', () => {
  it('is level when everything is centred', () => {
    assert.equal(balance([base, block(CENTRE), block(CENTRE)]).lean, 0);
  });

  it('leans towards the side with the weight', () => {
    assert.ok(balance([base, block(CENTRE), block(CENTRE + 30)]).lean > 0);
    assert.ok(balance([base, block(CENTRE), block(CENTRE - 30)]).lean < 0);
  });

  it('can be corrected by leaning the other way', () => {
    const leaning = [base, block(CENTRE), block(CENTRE + 40)];
    const corrected = [...leaning, block(CENTRE + 5)];
    assert.ok(Math.abs(balance(corrected).lean) < Math.abs(balance(leaning).lean));
  });

  it('counts a heavy block for more than a light one', () => {
    const tower = (mass) => [base, block(CENTRE), block(CENTRE + 40, 100, mass), block(CENTRE + 10)];
    assert.ok(balance(tower(4)).lean > balance(tower(0.2)).lean);
  });

  it('names the block that is carrying the worst load', () => {
    const tower = [base, block(CENTRE), block(CENTRE), block(CENTRE + 45)];
    assert.equal(balance(tower).at, 2);
  });
});

describe('playing it', () => {
  // A player who aims at the middle and is off by up to `error` units each time.
  function play(seed, error, limit = 60) {
    const round = createRound(seed);
    let noise = seed;
    for (let i = 0; i < limit && round.status === 'playing'; i++) {
      noise = (noise * 16807) % 2147483647;
      dropAt(round, CENTRE + ((noise / 2147483647) * 2 - 1) * error);
    }
    return round.height;
  }
  const average = (error) => Array.from({ length: 40 }, (_, i) => play(i + 1, error)).reduce((a, b) => a + b) / 40;

  it('lets a careful player build high', () => {
    assert.ok(average(15) > 30, `average height was ${average(15)}`);
  });

  it('does not let a careless player get far', () => {
    assert.ok(average(80) < 12, `average height was ${average(80)}`);
  });
});
