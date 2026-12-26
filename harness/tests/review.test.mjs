import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { sandbox } from './sandbox.mjs';

// Fills in the form at the end of the brief, the way a reviewer would.
function review({ read, write }, findings) {
  const [, form] = read('evidence/review-brief.md').match(/```json\n([\s\S]*?)```/);
  write('evidence/review.json', { ...JSON.parse(form), by: 'Fresh eyes', findings });
}

describe('an independent review', { concurrency: true }, () => {
  it('is not asked for until the gates have passed', (t) => {
    const { harness } = sandbox(t);
    assert.match(harness('review').text, /Not yet\. The design gate/);
  });

  it('gets the goal and the pictures, and is told not to read the maker\'s reasons', (t) => {
    const { read, harness } = sandbox(t);
    harness('check');
    assert.ok(harness('review').ok);
    const brief = read('evidence/review-brief.md');
    assert.match(brief, /4\. It looks right\./);
    assert.match(brief, /Do not read PROGRESS\.md/);
  });

  it('holds up publishing while it has something open', (t) => {
    const project = sandbox(t);
    project.harness('check');
    project.harness('review');
    review(project, [{ where: 'evidence/play.png', what: 'The score is the same colour as the sky' }]);
    assert.match(project.harness('ship').text, /The independent review has 1 open/);
    project.harness('resume');
    assert.match(project.read('evidence/report.txt'), /INDEPENDENT REVIEW\n- evidence\/play\.png: The score is the same colour as the sky \(Fresh eyes\)/);
  });

  it('counts only for the version it looked at', (t) => {
    const project = sandbox(t);
    project.harness('check');
    project.harness('review');
    review(project, []);
    project.harness('resume');
    assert.match(project.read('evidence/report.txt'), /By Fresh eyes: nothing found/);
    project.write('game/rules.js', 'export const changed = true;');
    project.harness('resume');
    assert.match(project.read('evidence/report.txt'), /was of an earlier version/);
  });

  it('can be made compulsory', (t) => {
    const project = sandbox(t);
    project.write('harness.config.json', { ...JSON.parse(project.read('harness.config.json')), review: 'required' });
    project.harness('check');
    assert.match(project.harness('ship').text, /An independent review is required/);
  });
});
