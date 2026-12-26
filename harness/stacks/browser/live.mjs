// Opens the published page and checks that it is the version that passed the gates.
import { sourceVersion, writeJson, writeText } from '../../lib/project.mjs';
import { repository, run } from './github.mjs';

const problems = [];
let url = process.env.PAGE_URL;
try {
  url ??= run('gh', 'api', `repos/${repository()}/pages`, '--jq', '.html_url');
  const response = await fetch(new URL('version.txt', url), { cache: 'no-store' });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  const live = (await response.text()).trim();
  if (live !== sourceVersion()) problems.push(`${url} is serving version ${live}, and this is version ${sourceVersion()}`);
} catch (error) {
  problems.push(`The test page could not be checked. ${error.message}`);
}
writeJson('evidence/live.json', { url, problems });
writeText('evidence/live.txt', `${problems.join('\n') || `${url} is serving this version, ${sourceVersion()}`}\n`);
process.exitCode = problems.length ? 1 : 0;
