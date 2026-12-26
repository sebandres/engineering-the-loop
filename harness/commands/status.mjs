import { gates } from '../lib/gates.mjs';
import { gateState, nextGate, writeProgress } from '../lib/ledger.mjs';

export const about = 'Shows where the work stands, without running anything';

export function run() {
  writeProgress();
  for (const name of Object.keys(gates)) {
    const { state, why } = gateState(name);
    console.log(`${state.padEnd(7)} ${name.padEnd(12)} ${why}`);
  }
  const next = nextGate();
  console.log(next ? `\nNext: the ${next} gate. \`npm run resume\` carries on from there.` : '\nEvery gate has passed. Publishing is up to a person.');
  return true;
}
