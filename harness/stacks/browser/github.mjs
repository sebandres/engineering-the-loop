// Which GitHub repository this copy belongs to. Read from `origin`, so that a fork never acts on the original.
import { execFileSync } from 'node:child_process';

export function run(program, ...args) {
  try {
    return execFileSync(program, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
  } catch (error) {
    if (error.code === 'ENOENT') throw new Error(`${program} is not installed`);
    throw new Error(String(error.stderr || error.message).trim().split('\n')[0]);
  }
}

export function repository() {
  const match = run('git', 'remote', 'get-url', 'origin').match(/github\.com[/:]([^/]+\/[^/]+?)(\.git)?$/);
  if (!match) throw new Error('origin is not a GitHub repository');
  return match[1];
}
