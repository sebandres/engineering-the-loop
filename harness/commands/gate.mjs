import { gates, printGate, runGate } from '../lib/gates.mjs';

export const about = 'Runs one gate: npm run gate tests';

export function run([name]) {
  if (!gates[name]) {
    console.error(`Name one gate: ${Object.keys(gates).join(', ')}`);
    return false;
  }
  const result = runGate(name);
  printGate(result);
  return result.ok;
}
