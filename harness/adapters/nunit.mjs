// Turns NUnit result files, which Unity and .NET write, into the form the tests gate reads.
//   node harness/adapters/nunit.mjs evidence/editmode.xml evidence/playmode.xml
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { writeJson, writeText } from '../lib/project.mjs';

const unescape = (text) =>
  text.replace(/&(lt|gt|quot|apos|amp);/g, (_, name) => ({ lt: '<', gt: '>', quot: '"', apos: "'", amp: '&' })[name]);

export function readNunit(xml) {
  const result = { run: 0, passed: 0, failed: 0, skipped: 0, failures: [] };
  for (const [, attributes, , body = ''] of xml.matchAll(/<test-case\b((?:\s[\w-]+="[^"]*")*)\s*(\/>|>([\s\S]*?)<\/test-case>)/g)) {
    const read = (name) => unescape(attributes.match(new RegExp(`\\s${name}="([^"]*)"`))?.[1] ?? '');
    result.run += 1;
    if (read('result') === 'Passed') result.passed += 1;
    else if (read('result') === 'Failed') {
      result.failed += 1;
      const where = body.match(/\bin (.+?:(?:line )?\d+)/)?.[1] ?? 'no line given';
      result.failures.push({ name: read('fullname') || read('name'), where });
    } else result.skipped += 1; // skipped, ignored and inconclusive all prove nothing
  }
  return result;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const files = process.argv.slice(2);
  const missing = files.filter((file) => !existsSync(file));
  if (!files.length || missing.length) {
    console.error(`No test results at ${missing.join(', ') || 'any path'}. Unity writes none when it cannot start: read its log file first.`);
    process.exit(1);
  }
  const total = { run: 0, passed: 0, failed: 0, skipped: 0, failures: [] };
  for (const file of files) {
    for (const [key, value] of Object.entries(readNunit(readFileSync(file, 'utf8')))) {
      total[key] = Array.isArray(value) ? [...total[key], ...value] : total[key] + value;
    }
    rmSync(file); // so that these results cannot be counted again next time
  }
  const text = [
    ...total.failures.map(({ name, where }) => `FAIL ${name}\n  ${where}`),
    `Tests: ${total.run} run, ${total.passed} passed, ${total.failed} failed, ${total.skipped} skipped`,
  ].join('\n');
  writeJson('evidence/tests.json', total);
  writeText('evidence/tests.txt', `${text}\n`);
  console.log(text);
  process.exitCode = total.failed || !total.run ? 1 : 0;
}
