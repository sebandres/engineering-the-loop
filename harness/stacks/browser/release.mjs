// Opens the built site, as a tester would get it, and checks that it is fit to publish.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { serve } from '../../../tools/serve.mjs';
import { openBrowser, openGame } from './open-browser.mjs';

const LARGEST = 4e6;
const { sizes } = JSON.parse(readFileSync('harness.config.json', 'utf8'));
const problems = [];

execFileSync(process.execPath, ['harness/stacks/browser/build.mjs'], { stdio: 'inherit' });
const { bytes } = JSON.parse(readFileSync('evidence/build.json', 'utf8'));
if (bytes > LARGEST) problems.push(`The site is ${(bytes / 1e6).toFixed(1)} MB; ${LARGEST / 1e6} MB is the limit`);

const site = await serve('dist');
const browser = await openBrowser();
const { page, problems: errors } = await openGame(browser, site.url, sizes.phone);
await page.getByRole('button', { name: 'Play', exact: true }).click();
await page.waitForSelector('body[data-screen="play"]');
await page.waitForTimeout(500);
if (await page.evaluate(() => 'game' in window || '__game' in window)) problems.push('The debug handles are still in the release build');
problems.push(...errors);
await browser.close();
site.close();

const sounds = JSON.parse(readFileSync('dist/assets/audio/sounds.json', 'utf8'));
const credits = existsSync('ASSETS.md') ? readFileSync('ASSETS.md', 'utf8') : '';
for (const pack of new Set(Object.values(sounds).map((sound) => sound.pack))) {
  if (!credits.includes(pack)) problems.push(`ASSETS.md does not say where "${pack}" came from`);
}

const lines = [...problems.map((problem) => `ERROR ${problem}`), `Release: ${problems.length ? 'not ready' : 'ready in dist/'}`];
writeFileSync('evidence/release.json', `${JSON.stringify({ ok: !problems.length, problems }, null, 2)}\n`);
writeFileSync('evidence/release.txt', `${lines.join('\n')}\n`);
console.log(lines.join('\n'));
process.exitCode = problems.length ? 1 : 0;
