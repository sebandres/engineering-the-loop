// Small helpers for reading the project.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';

export const readJson = (path, otherwise) => (existsSync(path) || otherwise === undefined ? JSON.parse(readFileSync(path, 'utf8')) : otherwise);

export function writeText(path, text) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text);
}

export const writeJson = (path, data) => writeText(path, `${JSON.stringify(data, null, 2)}\n`);

export const config = readJson('harness.config.json');
export const stack = readJson(config.stack);

// Names the exact state of the thing being built, so that a published copy can be recognised.
export const sourceVersion = () =>
  createHash('sha256').update(filesUnder(config.source).map((path) => path + hashFile(path)).join()).digest('hex').slice(0, 12);

// Every file under a path, in a fixed order. A path that is a file gives itself.
export function filesUnder(path) {
  if (!existsSync(path)) return [];
  if (statSync(path).isFile()) return [path];
  return readdirSync(path, { recursive: true })
    .map((name) => join(path, name).replaceAll('\\', '/'))
    .filter((name) => statSync(name).isFile())
    .sort();
}

// The same content gives the same hash on every machine, whatever line endings git chose.
export function hashFile(path) {
  const content = readFileSync(path);
  const same = content.includes(0) ? content : content.toString('utf8').replaceAll('\r\n', '\n');
  return createHash('sha256').update(same).digest('hex').slice(0, 16);
}
