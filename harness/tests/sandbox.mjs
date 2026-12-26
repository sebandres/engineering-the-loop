// Makes a throwaway project with a pretend platform, so the harness can be tested without a game or a browser.
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

export const GOOD = {
  build: { problems: [] },
  test: { run: 10, passed: 10, failed: 0, skipped: 0, failures: [] },
  session: { steps: [{ name: 'Start', ok: true }] },
  shots: { shots: [{ screen: 'play', size: 'phone', file: 'evidence/play.png', findings: [] }] },
  release: { problems: [] },
};

export function sandbox(t) {
  const root = mkdtempSync(join(tmpdir(), 'harness-'));
  t.after(() => rmSync(root, { recursive: true, force: true, maxRetries: 5 }));
  const write = (path, content) => {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    writeFileSync(join(root, path), typeof content === 'string' ? content : JSON.stringify(content));
  };
  const node = (...args) => {
    const { status, stdout, stderr } = spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8' });
    return { ok: status === 0, text: stdout + stderr };
  };
  cpSync('harness', join(root, 'harness'), { recursive: true, filter: (path) => !/harness[\\/](tests|state)/.test(path) });

  // Each step of the pretend platform copies a prepared answer into place.
  write('step.mjs', `
    import { existsSync, copyFileSync, mkdirSync } from 'node:fs';
    mkdirSync('evidence', { recursive: true });
    const name = process.argv[2];
    if (existsSync('answers/' + name + '.json')) copyFileSync('answers/' + name + '.json', 'evidence/' + name + '.json');
  `);
  write('pretend.json', {
    name: 'pretend',
    steps: Object.fromEntries([...Object.keys(GOOD), 'publish', 'live'].map((name) => [name, { run: `node step.mjs ${name}`, writes: `evidence/${name}.json` }])),
  });
  write('harness.config.json', {
    game: 'Pretend', stack: 'pretend.json', source: 'game', workArea: [''], sizes: { phone: {} }, screens: ['play'], notVerified: [],
    budget: { attemptsPerGate: 3 },
  });
  write('GOAL.md', '# Goal\n\n## Done when\n\n1. It builds.\n2. Tests pass.\n3. A session works.\n4. It looks right.\n5. It is published.\n');
  write('DESIGN.md', '# Pretend\n\n## Core mechanic\n\n## Session loop\n\n## Screens\n\n## Out of scope\n');
  write('evidence/play.png', 'a picture');
  write('game/rules.js', 'export {};');
  write('tests/acceptance/one.test.mjs', '// the owner wrote this');
  for (const [name, answer] of Object.entries(GOOD)) write(`answers/${name}.json`, answer);

  const owner = (script) =>
    node('--input-type=module', '-e', `
      import { approve } from './harness/lib/approval.mjs';
      import { protect } from './harness/lib/protect.mjs';
      ${script}
    `);
  owner("approve('DESIGN.md', 'Owner'); protect(10, 'Owner');");

  return {
    write,
    owner,
    read: (path) => readFileSync(join(root, path), 'utf8'),
    remove: (path) => rmSync(join(root, path), { recursive: true }),
    harness: (...args) => node('harness/harness.mjs', ...args),
  };
}
