import { currentChecks, recordLive } from '../lib/ledger.mjs';
import { writeReport } from '../lib/report.mjs';
import { runStep } from '../lib/steps.mjs';

export const about = 'Checks that the published page is up, and is this version';

export function run() {
  const result = runStep('live');
  const problems = result.missing ? [result.missing] : result.problems;
  recordLive({ status: problems.length ? 'FAIL' : 'PASS', problems, proof: result.url ?? result.proof });
  console.log(problems.join('\n') || `Live: ${result.url}`);
  writeReport(currentChecks());
  return !problems.length;
}
