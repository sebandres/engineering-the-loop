// Photographs every screen at every size, audits each one, and says which file shows what.
import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { serve } from '../../../tools/serve.mjs';
import { audit } from './audit.mjs';
import { openBrowser, openGame } from './open-browser.mjs';
import { screens } from './screens.mjs';

const { source, sizes } = JSON.parse(readFileSync('harness.config.json', 'utf8'));
mkdirSync('evidence/shots', { recursive: true });
for (const old of readdirSync('evidence/shots')) rmSync(`evidence/shots/${old}`);

const site = await serve(source);
const browser = await openBrowser();
const shots = [];
for (const [size, viewport] of Object.entries(sizes)) {
  const { page, problems } = await openGame(browser, site.url, viewport);
  for (const [screen, state] of Object.entries(screens)) {
    const file = `evidence/shots/${screen}-${size}.png`;
    await page.evaluate((staged) => window.__game.stage(staged), state);
    await page.screenshot({ path: file, animations: 'disabled' });
    shots.push({ screen, size, file, findings: await page.evaluate(audit) });
  }
  if (problems.length) shots.at(-1).findings.push(...problems.map((detail) => ({ rule: 'error', detail })));
  await page.close();
}
await browser.close();
site.close();

const lines = shots.flatMap(({ screen, size, file, findings }) => [
  `${findings.length ? 'LOOK' : 'ok  '} ${screen}, ${size}: ${file}`,
  ...findings.map(({ rule, detail }) => `       ${rule}: ${detail}`),
]);
const faults = shots.reduce((sum, { findings }) => sum + findings.length, 0);
lines.push(`Screens: ${shots.length} captured, ${faults} ${faults === 1 ? 'fault' : 'faults'} found`);
if (faults) lines.push('Open the images marked LOOK, fix the layout in game/style.css, and run `npm run shots` again.');

writeFileSync('evidence/shots.json', `${JSON.stringify({ shots }, null, 2)}\n`);
writeFileSync('evidence/shots.txt', `${lines.join('\n')}\n`);
console.log(lines.join('\n'));
process.exitCode = faults ? 1 : 0;
