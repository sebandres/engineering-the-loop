// Builds the site that would be published: the game, without the debug handles, with every file accounted for.
import { cpSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, posix } from 'node:path';
import { sourceVersion } from '../../lib/project.mjs';

const { source } = JSON.parse(readFileSync('harness.config.json', 'utf8'));
mkdirSync('dist', { recursive: true });
for (const old of readdirSync('dist')) rmSync(join('dist', old), { recursive: true });
cpSync(source, 'dist', { recursive: true });

writeFileSync('dist/version.txt', `${sourceVersion()}\n`);
rmSync('dist/js/debug.js');
const page = readFileSync('dist/index.html', 'utf8');
writeFileSync('dist/index.html', page.replace(/\s*<script[^>]*debug\.js[^>]*><\/script>/, ''));

const files = readdirSync('dist', { recursive: true })
  .map((name) => name.replaceAll('\\', '/'))
  .filter((name) => statSync(join('dist', name)).isFile());

// Every file named in the page, the styles or the scripts has to exist.
const problems = [];
for (const file of files.filter((name) => /\.(html|css|js)$/.test(name))) {
  const text = readFileSync(join('dist', file), 'utf8');
  const named = [
    ...[...text.matchAll(/(?:src|href)="([^"#:]+)"/g)].map((m) => m[1]),
    ...[...text.matchAll(/url\(["']?([^"')#:]+)["']?\)/g)].map((m) => m[1]),
    ...[...text.matchAll(/from '(\.[^']+)'/g)].map((m) => m[1]),
  ];
  for (const name of named) {
    const target = posix.join(posix.dirname(file), name);
    if (!existsSync(join('dist', target))) problems.push(`${file} asks for ${name}, which does not exist`);
  }
}
const sounds = JSON.parse(readFileSync('dist/assets/audio/sounds.json', 'utf8'));
for (const [name, { file }] of Object.entries(sounds)) {
  if (!existsSync(join('dist/assets/audio', file))) problems.push(`sounds.json lists ${file} for "${name}", which does not exist`);
}

const bytes = files.reduce((sum, name) => sum + statSync(join('dist', name)).size, 0);
const text = [...problems.map((problem) => `ERROR ${problem}`), `Build: ${files.length} files, ${(bytes / 1e6).toFixed(1)} MB, ${problems.length} errors`].join('\n');
mkdirSync(dirname('evidence/build.json'), { recursive: true });
writeFileSync('evidence/build.json', `${JSON.stringify({ files: files.length, bytes, problems }, null, 2)}\n`);
writeFileSync('evidence/build.txt', `${text}\n`);
console.log(text);
process.exitCode = problems.length ? 1 : 0;
