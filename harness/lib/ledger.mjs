// Remembers which gates have passed, and for exactly which files. A pass counts for as long as those files
// stay the same; change one and the gate is open again. Any agent, or person, can carry on from here.
import { existsSync, readFileSync } from 'node:fs';
import { gates, printGate, runGate } from './gates.mjs';
import { config, filesUnder, hashFile, readJson, writeJson, writeText } from './project.mjs';

const LEDGER = 'harness/state/ledger.json';
const PROGRESS = 'PROGRESS.md';

const LOOKS_AT = {
  design: ['DESIGN.md', 'harness/state/approvals.json'],
  tests: [config.source, 'tests', 'GOAL.md', 'harness.config.json', 'harness/stacks', 'harness/state/protected.json'],
  screenshots: [config.source, 'harness.config.json', 'harness/stacks'],
  release: [config.source, 'ASSETS.md', 'harness/stacks'],
};
const TITLES = {
  design: () => 'Design approved by the owner',
  tests: (checks) => `Core mechanic playable, ${checks?.tests?.note?.match(/\d+ passed/)?.[0].replace(' passed', ' tests') ?? 'tests'} passing`,
  screenshots: () => `All screens built, screenshots clean at ${Object.keys(config.sizes).join(' and ')}`,
  release: () => 'Release build',
};

const ledger = () => readJson(LEDGER, { gates: {} });
const filesFor = (name) => Object.fromEntries(LOOKS_AT[name].flatMap(filesUnder).map((path) => [path, hashFile(path)]));

export function gateState(name) {
  const entry = ledger().gates[name];
  if (!entry) return { state: 'open', why: 'not passed yet' };
  if (!entry.ok) return { state: 'failed', why: `failed on ${entry.on}`, entry };
  const now = filesFor(name);
  const changed = [...new Set([...Object.keys(now), ...Object.keys(entry.files)])].filter((path) => now[path] !== entry.files[path]);
  if (changed.length) {
    const more = changed.length > 1 ? ` and ${changed.length - 1} more` : '';
    return { state: 'stale', why: `passed on ${entry.on}, but ${changed[0]}${more} changed since` };
  }
  return { state: 'passed', why: `passed on ${entry.on}, nothing it looks at has changed`, entry };
}

export const nextGate = () => Object.keys(gates).find((name) => gateState(name).state !== 'passed');

export function runAndRecord(name) {
  const result = runGate(name);
  const { ok, checks } = result;
  const data = ledger();
  data.gates[name] = { ok, on: new Date().toISOString().slice(0, 10), checks, files: filesFor(name) };
  writeJson(LEDGER, data);
  writeProgress();
  printGate(result);
  return result;
}

// What is known about the work right now, leaving out anything that has gone stale.
export function currentChecks() {
  return Object.assign({}, ...Object.keys(gates).map((name) => gateState(name).entry?.checks));
}

// The harness keeps the list of gates in PROGRESS.md. The rest of that file is written by whoever does the work.
export function writeProgress() {
  if (!existsSync(PROGRESS)) return;
  const lines = Object.keys(gates).map((name) => {
    const { state, entry } = gateState(name);
    return `- [${state === 'passed' ? 'x' : ' '}] ${TITLES[name](entry?.checks)}`;
  });
  lines.push('- [ ] Published to the test page');
  const text = readFileSync(PROGRESS, 'utf8');
  writeText(PROGRESS, text.replace(/(<!-- gates -->\n)[\s\S]*?(<!-- end -->)/, `$1${lines.join('\n')}\n$2`));
}
