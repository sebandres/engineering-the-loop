// The harness is software, so it gets tests. Each of these is a way for a bad run to look like a good one.
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { readNunit } from '../adapters/nunit.mjs';
import { GOOD, sandbox as fresh } from './sandbox.mjs';

// The design gate comes first, so most of these start with it passed.
function sandbox(t) {
  const project = fresh(t);
  project.harness('gate', 'design');
  return project;
}

describe('the gates', { concurrency: true }, () => {
  it('pass when every step does', (t) => {
    const { harness, read } = sandbox(t);
    const { ok, text } = harness('check');
    assert.ok(ok, text);
    assert.match(read('evidence/report.txt'), /5\. It is published: NOT DONE\n {3}waiting for a person/);
  });

  it('fail when a step writes nothing, even with an old result lying there', (t) => {
    const project = sandbox(t);
    assert.ok(project.harness('check').ok);
    project.remove('answers/test.json');
    const { ok, text } = project.harness('gate', 'tests');
    assert.ok(!ok);
    assert.match(text, /did not write evidence\/test\.json/);
  });

  it('fail when a test was skipped', (t) => {
    const { write, harness } = sandbox(t);
    write('answers/test.json', { ...GOOD.test, passed: 9, skipped: 1 });
    assert.match(harness('gate', 'tests').text, /1 skipped/);
  });

  it('fail when there are fewer tests than before', (t) => {
    const { write, harness } = sandbox(t);
    write('answers/test.json', { ...GOOD.test, run: 7, passed: 7 });
    assert.match(harness('gate', 'tests').text, /There were 10 tests and now there are 7/);
  });

  it('fail when no tests ran', (t) => {
    const { write, harness } = sandbox(t);
    write('answers/test.json', { ...GOOD.test, run: 0, passed: 0 });
    assert.match(harness('gate', 'tests').text, /No tests ran/);
  });

  it('fail when an acceptance test was edited, added or deleted', (t) => {
    const { write, remove, harness } = sandbox(t);
    write('tests/acceptance/one.test.mjs', '// the agent wrote this');
    assert.match(harness('gate', 'tests').text, /one\.test\.mjs is protected and has changed/);
    remove('tests/acceptance/one.test.mjs');
    write('tests/acceptance/two.test.mjs', '');
    const { text } = harness('gate', 'tests');
    assert.match(text, /one\.test\.mjs is protected and has been deleted/);
    assert.match(text, /two\.test\.mjs is new/);
  });

  it('fail when the goal was made easier', (t) => {
    const { write, harness } = sandbox(t);
    write('GOAL.md', '# Goal\n\n## Done when\n\n1. It builds.\n');
    assert.match(harness('gate', 'tests').text, /GOAL\.md is protected and has changed/);
  });

  it('do not mind which line endings git chose', (t) => {
    const { read, write, harness } = sandbox(t);
    write('GOAL.md', read('GOAL.md').replaceAll('\n', '\r\n'));
    assert.ok(harness('gate', 'tests').ok);
  });

  it('fail when a screen was not photographed', (t) => {
    const { write, harness } = sandbox(t);
    write('answers/shots.json', { shots: [] });
    harness('gate', 'tests');
    assert.match(harness('gate', 'screenshots').text, /no picture of play at phone size/);
  });

  it('fail when the design changed after it was approved', (t) => {
    const { read, write, harness } = sandbox(t);
    write('DESIGN.md', `${read('DESIGN.md')}\nAnd leaderboards.\n`);
    assert.match(harness('gate', 'design').text, /has changed since Owner approved it/);
  });

  it('stop at the first failure, and say what it blocks', (t) => {
    const { write, read, harness } = sandbox(t);
    write('answers/session.json', { steps: [{ name: 'Start', ok: false, detail: 'Nothing happened' }] });
    assert.ok(!harness('check').ok);
    const report = read('evidence/report.txt');
    assert.match(report, /3\. A session works: FAIL/);
    assert.match(report, /4\. It looks right: NOT DONE\n {3}blocked by 3/);
  });
});

describe('decisions that belong to a person', { concurrency: true }, () => {
  for (const command of ['approve', 'protect']) {
    it(`"${command}" refuses when nobody is at the keyboard`, (t) => {
      const { write, harness } = sandbox(t);
      write('evidence/tests.json', GOOD.test);
      write('GOAL.md', 'something easier');
      const { ok, text } = harness(command);
      assert.ok(!ok);
      assert.match(text, /needs a person/);
    });
  }
});

describe('results from Unity and .NET', () => {
  it('are counted, and failures keep their place in the code', () => {
    const { failures, ...counts } = readNunit(`
      <test-run><test-suite name="All">
        <test-case id="1" name="Lands" fullname="Core.Lands" result="Passed" />
        <test-case id="2" name="Falls" fullname="Core.Falls&lt;int&gt;" result="Failed"><failure>
          <stack-trace><![CDATA[at Core.Falls () [0x0001] in C:\\game\\Core.cs:42]]></stack-trace></failure></test-case>
        <test-case id="3" name="Later" fullname="Core.Later" result="Skipped"><reason/></test-case>
      </test-suite></test-run>`);
    assert.deepEqual(counts, { run: 3, passed: 1, failed: 1, skipped: 1 });
    assert.deepEqual(failures, [{ name: 'Core.Falls<int>', where: 'C:\\game\\Core.cs:42' }]);
  });
});
