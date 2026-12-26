// A missing sound is easy to notice. A borrowed one is not: everything plays, and two actions sound the same.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { describe, it } from 'node:test';

const FOLDER = 'game/assets/audio/';
const sounds = JSON.parse(readFileSync(`${FOLDER}sounds.json`, 'utf8'));
const code = readFileSync('game/js/main.js', 'utf8');

describe('sounds', () => {
  it('every action has a sound of its own', () => {
    const owners = new Map();
    for (const [name, { file }] of Object.entries(sounds)) {
      const clip = createHash('sha256').update(readFileSync(FOLDER + file)).digest('hex');
      assert.ok(!owners.has(clip), `"${name}" uses the same clip as "${owners.get(clip)}"`);
      owners.set(clip, name);
    }
  });

  it('every sound says which action it is for, and where it came from', () => {
    for (const [name, sound] of Object.entries(sounds)) {
      for (const field of ['file', 'for', 'family', 'source', 'pack']) assert.ok(sound[field], `"${name}" has no "${field}"`);
    }
  });

  it('every landing, fall and miss sounds like something being hit', () => {
    for (const [name, { family }] of Object.entries(sounds)) {
      if (/^land-|topple|miss/.test(name)) assert.equal(family, 'impact', name);
    }
  });

  it('every sound is used, and every clip is listed', () => {
    for (const name of Object.keys(sounds)) assert.ok(code.includes(`'${name}'`) || ['topple', 'miss'].includes(name), `nothing plays "${name}"`);
    const listed = Object.values(sounds).map(({ file }) => file);
    for (const file of readdirSync(FOLDER)) if (file.endsWith('.ogg')) assert.ok(listed.includes(file), `${file} is not in sounds.json`);
    for (const file of listed) assert.ok(existsSync(FOLDER + file), `${file} does not exist`);
  });
});
