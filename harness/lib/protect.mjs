// Records what the checks looked like when a person last agreed to them, and notices when they change.
//
// This is an alarm and not a lock: anyone who can write to the repository can also rewrite the record.
// The lock is a permission rule or a code owner. The alarm is what tells you the lock was needed.
import { config, filesUnder, hashFile, readJson, writeJson } from './project.mjs';

const RECORD = 'harness/state/protected.json';
const PROTECTED = ['GOAL.md', 'tests/acceptance', 'harness/lib', 'harness/commands', 'harness/stacks', 'harness/regressions.mjs'];

export function protect(tests, by) {
  const files = Object.fromEntries(PROTECTED.flatMap(filesUnder).map((path) => [path, hashFile(path)]));
  writeJson(RECORD, { by, tests, files });
}

export function changedChecks(tests) {
  const record = readJson(RECORD);
  const now = PROTECTED.flatMap(filesUnder);
  const problems = [];
  for (const [path, hash] of Object.entries(record.files)) {
    if (!now.includes(path)) problems.push(`${path} is protected and has been deleted`);
    else if (hashFile(path) !== hash) problems.push(`${path} is protected and has changed`);
  }
  for (const path of now) if (!record.files[path]) problems.push(`${path} is new, in a protected folder`);
  if (tests !== undefined && tests < record.tests) problems.push(`There were ${record.tests} tests and now there are ${tests}`);
  if (problems.length) problems.push(`If ${config.game} needs these changes, a person can accept them with \`npm run protect\``);
  return problems;
}
