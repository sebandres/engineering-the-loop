// The four gates, in order. Each one runs its steps, decides, and says what proves the decision.
// harness/gates/ describes each gate in words, and how to get through it.
import { existsSync, readFileSync, statSync } from 'node:fs';
import { approvalProblem } from './approval.mjs';
import { config } from './project.mjs';
import { changedChecks } from './protect.mjs';
import { runStep } from './steps.mjs';

const DESIGN = 'DESIGN.md';
const DESIGN_SECTIONS = ['Core mechanic', 'Session loop', 'Screens', 'Out of scope'];
const DESIGN_WORDS = 450;

const verdict = (problems, proof) => ({ status: problems.length ? 'FAIL' : 'PASS', problems, proof });

function design() {
  if (!existsSync(DESIGN)) return { design: verdict([`${DESIGN} does not exist`], DESIGN) };
  const text = readFileSync(DESIGN, 'utf8');
  const problems = DESIGN_SECTIONS.filter((name) => !text.includes(`\n## ${name}`)).map((name) => `${DESIGN} has no "${name}" section`);
  const words = text.split(/\s+/).length;
  if (words > DESIGN_WORDS) problems.push(`${DESIGN} is ${words} words. One page is ${DESIGN_WORDS} at most, so that somebody will read it`);
  const approval = approvalProblem(DESIGN);
  if (approval) problems.push(`${approval}. A person reads it, then runs \`npm run approve\``);
  return { design: verdict(problems, DESIGN) };
}

function tests() {
  const build = runStep('build');
  const checks = { build: verdict(build.missing ? [build.missing] : build.problems, build.proof) };
  if (checks.build.status === 'FAIL') return checks; // nothing else is worth looking at

  const result = runStep('test');
  if (result.missing) return { ...checks, tests: verdict([result.missing]) };
  const problems = result.failures.map(({ name, where }) => `${name} (${where})`);
  if (!result.run) problems.push('No tests ran');
  if (result.skipped) problems.push(`${result.skipped} skipped. A skipped test proves nothing`);
  problems.push(...changedChecks(result.run));
  checks.tests = { ...verdict(problems, result.proof), note: `${result.run} run, ${result.passed} passed, ${result.skipped} skipped` };
  if (checks.tests.status === 'FAIL') return checks;

  const session = runStep('session');
  const steps = session.steps ?? [];
  checks.session = verdict(
    session.missing ? [session.missing] : steps.filter((step) => !step.ok).map(({ name, detail }) => `${name}. ${detail}`),
    session.proof,
  );
  if (!session.missing && !steps.length) checks.session = verdict(['The session has no steps'], session.proof);
  return checks;
}

function screenshots() {
  const result = runStep('shots');
  if (result.missing) return { shots: verdict([result.missing]) };
  const problems = [];
  let proof = result.proof;
  for (const screen of config.screens) {
    for (const size of Object.keys(config.sizes)) {
      const shot = result.shots.find((one) => one.screen === screen && one.size === size);
      if (!shot || !existsSync(shot.file) || !statSync(shot.file).size) {
        problems.push(`There is no picture of ${screen} at ${size} size`);
        continue;
      }
      if (shot.findings.length && !problems.length) proof = shot.file;
      problems.push(...shot.findings.map(({ detail }) => `${screen}, ${size}: ${detail}`));
    }
  }
  return { shots: { ...verdict(problems, proof), note: `${result.shots.length} screens, faults: ${problems.length}` } };
}

function release() {
  const result = runStep('release');
  return { release: verdict(result.missing ? [result.missing] : result.problems, result.proof) };
}

export const gates = { design, tests, screenshots, release };

export function runGate(name) {
  const checks = gates[name]();
  const problems = Object.values(checks).flatMap((check) => check.problems);
  return { name, ok: !problems.length, checks, problems };
}

export function printGate({ name, ok, problems }) {
  console.log(`\nGate "${name}": ${ok ? 'PASSED' : 'FAILED'}`);
  for (const problem of problems) console.log(`  - ${problem}`);
  if (!ok) console.log(`  How to get through it: harness/gates/${name}.md`);
}
