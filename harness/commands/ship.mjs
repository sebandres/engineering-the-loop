import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { askPerson } from '../lib/human.mjs';
import { currentChecks, nextGate } from '../lib/ledger.mjs';
import { config, stack } from '../lib/project.mjs';
import { writeReport } from '../lib/report.mjs';
import { reviewProblem } from '../lib/review.mjs';

export const about = 'For a person: read the report, and publish the game';

export async function run() {
  const next = nextGate();
  if (next) {
    console.error(`Not yet. The ${next} gate has not passed. \`npm run resume\` carries on from there.`);
    return false;
  }
  const problem = reviewProblem();
  if (problem) {
    console.error(`Not yet. ${problem}.`);
    return false;
  }
  writeReport(currentChecks());
  console.log(`${readFileSync('evidence/report.txt', 'utf8')}\nPublishing puts the game where other people can open it.`);
  const answer = await askPerson(`Type "${config.game}" to publish it, or press Enter to leave it: `);
  if (answer !== config.game) return false;
  return spawnSync(stack.steps.publish.run, { shell: true, stdio: 'inherit' }).status === 0;
}
