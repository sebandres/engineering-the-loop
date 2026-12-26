// Runs one step of the stack and hands back the result file it wrote.
import { spawnSync } from 'node:child_process';
import { existsSync, rmSync } from 'node:fs';
import { readJson, stack } from './project.mjs';

export function runStep(name) {
  const step = stack.steps[name];
  if (!step) return { missing: `The ${stack.name} stack has no "${name}" step. Add one to its file; harness/stacks/README.md says what it must write.` };

  // The old result goes first. A step that quietly did nothing must not be able to pass on yesterday's evidence.
  rmSync(step.writes, { force: true });
  let last;
  for (const command of [step.run].flat()) {
    console.log(`\n> ${command}`);
    last = `"${command}" ended with code ${spawnSync(command, { shell: true, stdio: 'inherit' }).status}`;
  }
  if (!existsSync(step.writes)) return { missing: `${last} and did not write ${step.writes}` };
  return { ...readJson(step.writes), proof: step.writes.replace(/\.json$/, '.txt') };
}
