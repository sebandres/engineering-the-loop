// The brutal test of written state: stop anywhere, start again with no memory, and lose nothing.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { GOOD, sandbox } from './sandbox.mjs';

const BROKEN_SHOTS = { shots: [{ ...GOOD.shots.shots[0], findings: [{ rule: 'overlap', detail: 'Two things collide' }] }] };

describe('resume', { concurrency: true }, () => {
  it('carries on from the gate that failed, and repeats nothing before it', (t) => {
    const { write, harness } = sandbox(t);
    write('answers/shots.json', BROKEN_SHOTS);
    assert.ok(!harness('check').ok);

    write('answers/shots.json', GOOD.shots);
    const { ok, text } = harness('resume');
    assert.ok(ok, text);
    assert.match(text, /Gate "tests": skipped/);
    assert.doesNotMatch(text, /> node step\.mjs test/);
    assert.match(text, /> node step\.mjs shots/);
  });

  it('does nothing twice', (t) => {
    const { harness } = sandbox(t);
    harness('check');
    assert.doesNotMatch(harness('resume').text, />/);
  });

  it('reopens a gate when a file it looks at changes', (t) => {
    const { write, harness } = sandbox(t);
    harness('check');
    write('game/rules.js', 'export const changed = true;');
    const { text } = harness('status');
    assert.match(text, /passed +design/);
    assert.match(text, /stale +tests .*game\/rules\.js changed since/);
  });

  it('reopens a gate when a new file appears', (t) => {
    const { write, harness } = sandbox(t);
    harness('check');
    write('game/more.js', '');
    assert.match(harness('status').text, /stale +tests .*game\/more\.js changed since/);
  });

  it('does not run a gate before the ones it depends on', (t) => {
    const { harness } = sandbox(t);
    const { ok, text } = harness('gate', 'release');
    assert.ok(!ok);
    assert.match(text, /The design gate comes first/);
  });

  it('leaves stale results out of the report', (t) => {
    const { write, read, harness } = sandbox(t);
    harness('check');
    write('game/rules.js', 'export const changed = true;');
    write('answers/build.json', { problems: ['It does not compile'] });
    harness('resume');
    assert.match(read('evidence/report.txt'), /4\. It looks right: NOT DONE\n {3}blocked by 1/);
  });

  it('keeps the gates in PROGRESS.md, and leaves the rest of the file alone', (t) => {
    const { write, read, harness } = sandbox(t);
    write('PROGRESS.md', '# Progress\n\n<!-- gates -->\n<!-- end -->\n\n## Decisions\n\n- Portrait only.\n');
    write('answers/shots.json', BROKEN_SHOTS);
    harness('check');
    const text = read('PROGRESS.md');
    assert.match(text, /- \[x\] Core mechanic playable, 10 tests passing/);
    assert.match(text, /- \[ \] All screens built/);
    assert.match(text, /- Portrait only\./);
  });
});
