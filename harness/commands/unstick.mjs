import { gates } from '../lib/gates.mjs';
import { askPerson } from '../lib/human.mjs';
import { attemptsAt, grantAttempts, handover } from '../lib/ledger.mjs';

export const about = 'For a person: read what was tried at a gate that is stuck, and allow more attempts';

export async function run() {
  const stuck = Object.keys(gates).find((name) => attemptsAt(name).spent);
  if (!stuck) {
    console.log('Nothing is stuck.');
    return true;
  }
  console.log(handover(stuck));
  const name = await askPerson('What has changed that makes another try worthwhile? Say so to allow it, or press Enter to leave it: ');
  if (!name) return false;
  grantAttempts(stuck);
  console.log(`The ${stuck} gate has a new set of attempts.`);
  return true;
}
