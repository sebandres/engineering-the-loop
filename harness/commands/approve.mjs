import { readFileSync } from 'node:fs';
import { approve } from '../lib/approval.mjs';
import { askPerson } from '../lib/human.mjs';

export const about = 'For a person: read the design, and approve it';

export async function run() {
  console.log(readFileSync('DESIGN.md', 'utf8'));
  const name = await askPerson('Is this the game you want? Type your name to approve it, or press Enter to leave it: ');
  if (!name) return false;
  approve('DESIGN.md', name);
  console.log(`Approved by ${name}. Any change to DESIGN.md will need approving again.`);
  return true;
}
