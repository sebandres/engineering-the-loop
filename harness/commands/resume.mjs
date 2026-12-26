import { gates } from '../lib/gates.mjs';
import { currentChecks, gateState, runAndRecord } from '../lib/ledger.mjs';
import { writeReport } from '../lib/report.mjs';

export const about = 'Carries on from the first gate that is not passed';

export function run() {
  let ok = true;
  for (const name of Object.keys(gates)) {
    const { state, why } = gateState(name);
    if (state === 'passed') {
      console.log(`Gate "${name}": skipped, ${why}`);
      continue;
    }
    ok = runAndRecord(name).ok;
    if (!ok) break;
  }
  console.log(`\n${writeReport(currentChecks())}\n\nSaved in evidence/report.txt`);
  return ok;
}
