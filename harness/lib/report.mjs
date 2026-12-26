// Turns the results into claims and proof, one entry for each line of "Done when" in GOAL.md.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { config, writeText } from './project.mjs';
import { reviewLines } from './review.mjs';

// Which check proves which done criterion, in the order the goal lists them.
const PROVED_BY = ['build', 'tests', 'session', 'shots', 'publish'];

function doneCriteria() {
  const section = readFileSync('GOAL.md', 'utf8').split(/^## /m).find((part) => part.startsWith('Done when'));
  return [...section.matchAll(/^\d+\. (.+)$/gm)].map((match) => match[1].replace(/\.$/, ''));
}

function changedOutside() {
  try {
    const changes = execFileSync('git', ['status', '--porcelain', '-uall'], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] });
    return changes
      .split('\n')
      .filter(Boolean)
      .map((line) => line.slice(3).replace(/^.* -> /, ''))
      .filter((path) => !config.workArea.some((area) => path.startsWith(area)));
  } catch {
    return ['Unknown: this is not a git repository'];
  }
}

export function writeReport(checks) {
  const criteria = doneCriteria();
  const failed = criteria.findIndex((_, i) => checks[PROVED_BY[i]]?.status === 'FAIL');
  const waitingFor = checks.release?.status === 'PASS' ? 'waiting for a person' : 'the gates before it come first';
  const lines = ['DONE CRITERIA'];
  criteria.forEach((criterion, i) => {
    const check = checks[PROVED_BY[i]];
    if (!PROVED_BY[i]) lines.push(`${i + 1}. ${criterion}: NOT CHECKED`, '   nothing in the harness proves this line');
    else if (!check) lines.push(`${i + 1}. ${criterion}: NOT DONE`, `   ${failed === -1 ? waitingFor : `blocked by ${failed + 1}`}`);
    else {
      lines.push(`${i + 1}. ${criterion}: ${check.status}`, `   ${check.proof ?? 'no proof'}${check.note ? ` (${check.note})` : ''}`);
      lines.push(...check.problems.map((problem) => `   ${problem}`));
    }
  });
  for (const name of ['design', 'release']) {
    if (checks[name]?.status === 'FAIL') lines.push('', `STOPPED AT THE ${name.toUpperCase()} GATE`, ...checks[name].problems.map((problem) => `- ${problem}`));
  }
  const outside = changedOutside();
  lines.push('', 'CHANGED OUTSIDE THE BRIEF, SINCE THE LAST COMMIT', ...(outside.length ? outside : ['None']).map((path) => `- ${path}`));
  lines.push('', 'INDEPENDENT REVIEW', ...reviewLines());
  lines.push('', 'NOT VERIFIED', ...config.notVerified.map((item) => `- ${item}`));
  writeText('evidence/report.txt', `${lines.join('\n')}\n`);
  return lines.join('\n');
}
