// Runs the tests, prints only the failures, and saves the result where others can read it.
import { mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { run } from 'node:test';

const files = readdirSync('tests', { recursive: true })
  .filter((name) => name.endsWith('.test.mjs'))
  .map((name) => resolve('tests', name))
  .sort();

const result = { run: 0, passed: 0, failed: 0, skipped: 0, failures: [], names: [] };
for await (const { type, data } of run({ files })) {
  if ((type !== 'test:pass' && type !== 'test:fail') || data.details?.type === 'suite') continue;
  if (files.includes(resolve(data.name))) continue; // the file itself, not a test in it
  result.run += 1;
  result.names.push(data.name);
  if (data.skip !== undefined || data.todo !== undefined) result.skipped += 1;
  else if (type === 'test:pass') result.passed += 1;
  else {
    result.failed += 1;
    const cause = data.details.error?.cause ?? data.details.error;
    result.failures.push({
      name: data.name,
      where: `${relative('.', data.file).replaceAll('\\', '/')}:${data.line}`,
      message: String(cause?.message ?? cause).trim(),
    });
  }
}

const summary = `${result.run} run, ${result.passed} passed, ${result.failed} failed, ${result.skipped} skipped`;
const details = result.failures.map(({ name, where, message }) => `FAIL ${name}\n  ${where}\n  ${message.replaceAll('\n', '\n  ')}`);
const text = [...details, `Tests: ${summary}`].join('\n');

mkdirSync('evidence', { recursive: true });
writeFileSync(join('evidence', 'tests.json'), `${JSON.stringify(result, null, 2)}\n`);
writeFileSync(join('evidence', 'tests.txt'), `${text}\n`);
console.log(text);
process.exitCode = result.failed || !result.run ? 1 : 0;
