import { gates, printGate, runGate } from '../lib/gates.mjs';
import { writeReport } from '../lib/report.mjs';

export const about = 'Runs every gate in order, stops at the first failure, and writes the report';

export function run() {
  let checks = {};
  let ok = true;
  for (const name of Object.keys(gates)) {
    const result = runGate(name);
    printGate(result);
    checks = { ...checks, ...result.checks };
    ok = result.ok;
    if (!ok) break;
  }
  console.log(`\n${writeReport(checks)}\n\nSaved in evidence/report.txt`);
  return ok;
}
