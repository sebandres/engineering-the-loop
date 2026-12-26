// Plays one session, from the title screen to a second round, and records each step.
import { readFileSync, writeFileSync } from 'node:fs';
import { serve } from '../../../tools/serve.mjs';
import { openBrowser, openGame } from './open-browser.mjs';

const { source, sizes } = JSON.parse(readFileSync('harness.config.json', 'utf8'));
const site = await serve(source);
const browser = await openBrowser();
const { page, problems } = await openGame(browser, site.url, sizes.phone);
page.setDefaultTimeout(5000);

const steps = [];
async function check(name, action) {
  if (steps.some((step) => !step.ok)) return; // later steps mean nothing once one has failed
  try {
    await action();
    steps.push({ name, ok: true });
  } catch (error) {
    steps.push({ name, ok: false, detail: error.message.split('\n')[0] });
  }
}
const press = (label) => page.getByRole('button', { name: label, exact: true }).click();
const onScreen = (name) => page.waitForFunction((want) => window.__game.state().screen === want, name);

await check('Start: tapping Play begins a round', async () => {
  await press('Play');
  await onScreen('play');
});
await check('Play: a dropped block lands on the tower', async () => {
  await page.waitForFunction(() => Math.abs(window.__game.state().round.current.x - 180) < 20);
  await page.locator('#field').click();
  await page.waitForFunction(() => window.__game.state().round.height === 1);
});
await check('Fail: the round ends', async () => {
  await page.evaluate(() => window.__game.loseNow());
  await onScreen('gameover');
});
await check('See score: the result shows the points', async () => {
  const score = await page.locator('#final-score').textContent();
  if (Number(score.replaceAll(',', '')) < 100) throw new Error(`The screen shows "${score}" after one block landed`);
});
await check('Restart: Try again begins a new round', async () => {
  await press('Try again');
  await onScreen('play');
  await page.waitForFunction(() => window.__game.state().round.height === 0);
});
await check('Nothing went wrong in the background', () => {
  if (problems.length) throw new Error(problems.join('; '));
});

await browser.close();
site.close();

const failed = steps.filter((step) => !step.ok).length;
const lines = steps.map(({ name, ok, detail }) => `${ok ? 'ok  ' : 'FAIL'} ${name}${detail ? `\n       ${detail}` : ''}`);
lines.push(`Session: ${steps.length} steps, ${failed} failed`);
writeFileSync('evidence/session.json', `${JSON.stringify({ steps }, null, 2)}\n`);
writeFileSync('evidence/session.txt', `${lines.join('\n')}\n`);
console.log(lines.join('\n'));
process.exitCode = failed ? 1 : 0;
