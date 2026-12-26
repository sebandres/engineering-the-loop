import { gates } from '../lib/gates.mjs';
import { currentChecks, gateState, runAndRecord } from '../lib/ledger.mjs';
import { writeReport } from '../lib/report.mjs';

export const about = 'Runs one gate, if the ones before it have passed: npm run gate tests';

export function run([name]) {
  const names = Object.keys(gates);
  if (!gates[name]) {
    console.error(`Name one gate: ${names.join(', ')}`);
    return false;
  }
  for (const earlier of names.slice(0, names.indexOf(name))) {
    const { state, why } = gateState(earlier);
    if (state !== 'passed') {
      console.error(`The ${earlier} gate comes first, and it is ${state}: ${why}.\nRun \`npm run gate ${earlier}\`, or \`npm run resume\` for everything in order.`);
      return false;
    }
  }
  const { ok } = runAndRecord(name);
  writeReport(currentChecks());
  return ok;
}
