// Plays three rounds in a row, using only what a player has: the screen and a finger. No shortcuts.
// A shortcut that loses the round for you also skips the code a player goes through, faults included.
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

const round = () => page.evaluate(() => window.__game.state().round);
const settled = () => page.waitForFunction(() => !window.__game.state().falling);

// Waits for the block to be over (or well away from) the tower, and taps.
async function dropWhen(centred) {
  await page.waitForFunction((want) => {
    const distance = Math.abs(window.__game.state().round.current.x - 180);
    return want ? distance < 15 : distance > 120;
  }, centred);
  await page.locator('#field').click();
  await settled();
}

await check('Start: tapping Play begins a round', async () => {
  await press('Play');
  await onScreen('play');
});
for (const number of [1, 2, 3]) {
  await check(`Round ${number}, play: a dropped block lands on the tower`, async () => {
    await dropWhen(true);
    const { height } = await round();
    if (height !== 1) throw new Error(`The tower is ${height} blocks high after one good drop`);
  });
  await check(`Round ${number}, fail: a bad drop ends it, and there is a way forward`, async () => {
    for (let i = 0; i < 5 && (await round()).status === 'playing'; i++) await dropWhen(false);
    if ((await round()).status === 'playing') throw new Error('Five bad drops in a row did not end the round');
    await onScreen('gameover').catch(() => {
      throw new Error('The tower has fallen and nothing follows: no score, no button, no way forward');
    });
  });
  await check(`Round ${number}, see score: the result shows the points`, async () => {
    const score = await page.locator('#final-score').textContent();
    if (Number(score.replaceAll(',', '')) < 100) throw new Error(`The screen shows "${score}" after one block landed`);
  });
  await check(`Round ${number}, restart: Try again begins a new round`, async () => {
    await press('Try again');
    await onScreen('play');
    if ((await round()).height !== 0) throw new Error('The new round started with blocks already on the tower');
  });
}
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
