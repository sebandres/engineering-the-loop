import { existsSync, readFileSync } from 'node:fs';
import { gates } from '../lib/gates.mjs';
import { RUNS } from '../lib/ledger.mjs';

export const about = 'Shows how the gates have gone on this machine, over all runs so far';

export function run() {
  if (!existsSync(RUNS)) {
    console.log('No runs yet. `npm run check` makes the first.');
    return true;
  }
  const runs = readFileSync(RUNS, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  console.log('gate          runs   first time   average   last failure');
  for (const name of Object.keys(gates)) {
    const mine = runs.filter((one) => one.gate === name);
    if (!mine.length) continue;
    const firsts = mine.filter((one) => one.attempt === 1);
    const passed = firsts.filter((one) => one.ok).length;
    const seconds = mine.reduce((sum, one) => sum + one.seconds, 0) / mine.length;
    const failure = mine.findLast((one) => !one.ok)?.problem ?? 'none';
    console.log(`${name.padEnd(12)} ${String(mine.length).padStart(5)} ${`${passed} of ${firsts.length}`.padStart(12)} ${`${seconds.toFixed(1)} s`.padStart(9)}   ${failure.slice(0, 80)}`);
  }
  console.log('\n"First time" is how often the gate passed at the first attempt. One run says little; fifty show which stage is fragile.');
  return true;
}
