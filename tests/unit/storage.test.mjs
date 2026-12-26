import assert from 'node:assert/strict';
import { beforeEach, describe, it } from 'node:test';
import { load, save } from '../../game/js/storage.js';

describe('saved settings', () => {
  beforeEach(() => {
    const items = new Map();
    globalThis.localStorage = { getItem: (key) => items.get(key) ?? null, setItem: (key, value) => items.set(key, value) };
  });

  it('start with sound on and no best score', () => {
    assert.deepEqual(load(), { best: 0, music: true, sound: true });
  });

  it('come back as they were saved', () => {
    save({ best: 900, music: false, sound: true });
    assert.deepEqual(load(), { best: 900, music: false, sound: true });
  });

  it('fall back to the defaults when the saved data is damaged', () => {
    localStorage.setItem('block-stacker', '{oops');
    assert.equal(load().best, 0);
  });

  it('do not stop the game when the browser refuses storage', () => {
    globalThis.localStorage = {
      getItem() { throw new Error('denied'); },
      setItem() { throw new Error('denied'); },
    };
    assert.equal(load().music, true);
    assert.doesNotThrow(() => save({ best: 1 }));
  });
});
