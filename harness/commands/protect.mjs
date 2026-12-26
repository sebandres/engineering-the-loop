import { askPerson } from '../lib/human.mjs';
import { readJson } from '../lib/project.mjs';
import { changedChecks, protect } from '../lib/protect.mjs';

export const about = 'For a person: accept a change to the goal, the acceptance tests or the harness';

export async function run() {
  const { run: tests } = readJson('evidence/tests.json');
  const changes = changedChecks(tests);
  if (!changes.length) {
    console.log('Nothing protected has changed.');
    return true;
  }
  console.log(changes.slice(0, -1).map((change) => `- ${change}`).join('\n'));
  const name = await askPerson('Have you read these changes? Type your name to accept them, or press Enter to leave them: ');
  if (!name) return false;
  protect(tests, name);
  console.log(`Accepted by ${name}.`);
  return true;
}
