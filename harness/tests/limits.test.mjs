import assert from 'node:assert/strict';
import { PassThrough } from 'node:stream';
import { describe, it } from 'node:test';
import { askPerson } from '../lib/human.mjs';
import { GOOD, sandbox } from './sandbox.mjs';

const FAILING = { ...GOOD.test, passed: 9, failed: 1, failures: [{ name: 'Falls', where: 'rules.js:4' }] };

describe('limits', { concurrency: true }, () => {
  it('stop the fourth attempt at a gate, and hand over what happened in the first three', (t) => {
    const { write, read, harness } = sandbox(t);
    write('answers/test.json', FAILING);
    for (let i = 0; i < 3; i++) assert.match(harness('resume').text, /Falls \(rules\.js:4\)/);

    const { ok, text } = harness('resume');
    assert.ok(!ok);
    assert.doesNotMatch(text, /> node step\.mjs/);
    assert.match(read('evidence/stuck.txt'), /STUCK AT THE TESTS GATE after 3 attempts[\s\S]*Attempt 3/);
  });

  it('start again from nothing once the gate passes', (t) => {
    const { write, harness } = sandbox(t);
    write('answers/test.json', FAILING);
    harness('resume');
    harness('resume');
    write('answers/test.json', GOOD.test);
    assert.ok(harness('resume').ok);
    write('answers/test.json', FAILING);
    write('game/rules.js', 'export const changed = true;');
    assert.match(harness('resume').text, /Gate "tests": FAILED/);
    assert.match(harness('resume').text, /Gate "tests": FAILED/);
  });

  it('keep an agent from granting itself more attempts', (t) => {
    const { write, harness } = sandbox(t);
    write('answers/test.json', FAILING);
    for (let i = 0; i < 3; i++) harness('resume');
    const { ok, text } = harness('unstick');
    assert.ok(!ok);
    assert.match(text, /needs a person/);
  });
});

describe('publishing', { concurrency: true }, () => {
  it('waits for the gates', (t) => {
    const { read, harness } = sandbox(t);
    const { ok, text } = harness('ship');
    assert.ok(!ok);
    assert.match(text, /Not yet\. The design gate has not passed/);
    assert.doesNotMatch(read('harness.config.json'), /published/);
  });

  it('waits for a person, even when every gate has passed', (t) => {
    const { read, write, harness, remove } = sandbox(t);
    write('answers/publish.json', { url: 'https://example.test' });
    harness('check');
    const { ok, text } = harness('ship');
    assert.ok(!ok);
    assert.match(text, /needs a person/);
    assert.throws(() => read('evidence/publish.json'), 'the publish step must not have run');
    remove('answers/publish.json');
  });

  it('is only reported as done when the page has been seen', (t) => {
    const { read, write, harness } = sandbox(t);
    harness('check');
    write('answers/live.json', { url: 'https://example.test', problems: [] });
    assert.ok(harness('live').ok);
    assert.match(read('evidence/report.txt'), /5\. It is published: PASS\n {3}https:\/\/example\.test/);

    write('answers/live.json', { url: 'https://example.test', problems: ['It is serving an older version'] });
    assert.ok(!harness('live').ok);
    assert.match(read('evidence/report.txt'), /5\. It is published: FAIL/);
  });
});

describe('asking a person', () => {
  const keyboard = () => Object.assign(new PassThrough(), { isTTY: true });

  it('takes the answer typed at a terminal', async () => {
    const input = keyboard();
    const answer = askPerson('Name? ', { input, output: keyboard() });
    input.write('Sam\n');
    assert.equal(await answer, 'Sam');
  });

  it('takes Enter on its own as a no', async () => {
    const input = keyboard();
    const answer = askPerson('Name? ', { input, output: keyboard() });
    input.write('\n');
    assert.equal(await answer, null);
  });
});
