// Starts the publishing workflow on GitHub. `npm run ship` calls this, after a person has said yes.
import { repository, run } from './github.mjs';

try {
  const repo = repository();
  const here = run('git', 'rev-parse', 'HEAD');
  const there = run('git', 'ls-remote', 'origin', 'HEAD').split(/\s/)[0];
  if (here !== there || run('git', 'status', '--porcelain')) {
    throw new Error('GitHub publishes your default branch, and it does not match what is here. Commit, merge and push first');
  }
  run('gh', 'workflow', 'run', 'publish.yml', '-R', repo);
  console.log(`Started. Follow it at https://github.com/${repo}/actions\nWhen it has finished, \`npm run live\` checks that the page is up and is this version.`);
} catch (error) {
  console.error(`Not published. ${error.message}.`);
  process.exitCode = 1;
}
