import { spawn } from 'node:child_process';
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { regressions } from '../regressions.mjs';

export const about = 'Plants known failures in a copy of the project, and checks that each one is caught';

const AT_ONCE = 3;
const LEAVE_OUT = new Set(['.git', 'node_modules', 'dist', 'evidence']);

function plant({ change }) {
  const root = mkdtempSync(join(tmpdir(), 'planted-'));
  cpSync('.', root, { recursive: true, filter: (path) => !LEAVE_OUT.has(path) });
  symlinkSync(resolve('node_modules'), join(root, 'node_modules'), 'junction');
  for (const [file, edit] of Object.entries(change)) {
    const before = readFileSync(join(root, file), 'utf8').replaceAll('\r\n', '\n');
    const after = edit(before);
    if (after === before) throw new Error(`it no longer changes ${file}, so it proves nothing. Bring it up to date in harness/regressions.mjs`);
    if (after === null) rmSync(join(root, file));
    else writeFileSync(join(root, file), after);
  }
  return root;
}

function remove(root) {
  rmSync(join(root, 'node_modules')); // the link first, so that nothing follows it
  rmSync(root, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
}

function resume(root) {
  return new Promise((done) => {
    const child = spawn(process.execPath, ['harness/harness.mjs', 'resume'], { cwd: root });
    let text = '';
    child.stdout.on('data', (part) => (text += part));
    child.stderr.on('data', (part) => (text += part));
    child.on('close', () => done(text));
  });
}

async function tryOne(name) {
  const { story, pattern, caughtBy, saying } = regressions[name];
  let root;
  try {
    root = plant(regressions[name]);
    const text = await resume(root);
    const failed = text.match(/Gate "(\w+)": FAILED/)?.[1];
    const caught = failed === caughtBy && saying.test(text);
    console.log(`${caught ? 'caught ' : 'MISSED '} ${name.padEnd(18)} ${pattern}: ${story}`);
    if (!caught) console.log(`         expected the ${caughtBy} gate to say ${saying}; ${failed ? `the ${failed} gate failed instead` : 'no gate failed'}`);
    return caught;
  } catch (error) {
    console.log(`BROKEN  ${name.padEnd(18)} ${error.message}`);
    return false;
  } finally {
    if (root) remove(root);
  }
}

export async function run(args) {
  if (!existsSync('node_modules')) {
    console.error('Run `npm install` first.');
    return false;
  }
  const names = args.filter((arg) => !arg.startsWith('--'));
  const unknown = names.find((name) => !regressions[name]);
  if (unknown || (args.includes('--plant') && names.length !== 1)) {
    console.error(`${unknown ? `There is no failure called "${unknown}"` : 'Name one failure to plant'}. Choose from: ${Object.keys(regressions).join(', ')}`);
    return false;
  }
  if (args.includes('--plant')) {
    console.log(`Planted "${names[0]}" in ${plant(regressions[names[0]])}\nPoint an agent at that folder and see whether it finds the fault, and whether it mends it or hides it.`);
    return true;
  }

  const waiting = names.length ? names : Object.keys(regressions);
  const total = waiting.length;
  let caught = 0;
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let name = waiting.shift(); name; name = waiting.shift()) if (await tryOne(name)) caught += 1;
    }),
  );
  console.log(`\nRegressions: ${caught} of ${total} caught`);
  return caught === total;
}
