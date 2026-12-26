// The harness. `npm run harness` on its own lists what it can do.
//
// Nothing in this file, in lib/ or in commands/ knows what is being built. That knowledge lives in the
// stack named in harness.config.json, which says which command does each step and where it leaves its result.
import { existsSync, readdirSync } from 'node:fs';

const [command, ...args] = process.argv.slice(2);
const folder = new URL('./commands/', import.meta.url);

if (!command || !/^[a-z]+$/.test(command) || !existsSync(new URL(`${command}.mjs`, folder))) {
  if (command) console.error(`There is no command called "${command}".\n`);
  console.log('Commands:');
  for (const file of readdirSync(folder)) {
    const { about } = await import(new URL(file, folder));
    console.log(`  npm run ${file.replace('.mjs', '').padEnd(10)} ${about}`);
  }
  process.exit(command ? 1 : 0);
}

const { run } = await import(new URL(`${command}.mjs`, folder));
process.exitCode = (await run(args)) ? 0 : 1;
