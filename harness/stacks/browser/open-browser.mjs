// Starts Chrome, Edge or Playwright's own Chromium, whichever is found first.
import { chromium } from 'playwright-core';

export async function openBrowser() {
  const choices = process.env.BROWSER_PATH
    ? [{ executablePath: process.env.BROWSER_PATH }]
    : [{ channel: 'chrome' }, { channel: 'msedge' }, {}];
  for (const choice of choices) {
    try {
      return await chromium.launch(choice);
    } catch {
      // Not installed. Try the next one.
    }
  }
  console.error(
    [
      'No browser found, so the game cannot be opened.',
      '  Install Chrome or Edge, or run `npx playwright-core install chromium`.',
      '  If a browser is installed somewhere unusual, set BROWSER_PATH to its program file.',
    ].join('\n'),
  );
  process.exit(1);
}

// Opens the game and collects everything that goes wrong while it runs.
export async function openGame(browser, url, size) {
  const page = await browser.newPage({ viewport: size });
  const problems = [];
  page.on('pageerror', (error) => problems.push(`Uncaught error: ${error.message}`));
  page.on('console', (message) => {
    if (['error', 'warning'].includes(message.type())) problems.push(`Console ${message.type()}: ${message.text()}`);
  });
  page.on('response', (response) => {
    if (response.status() >= 400) problems.push(`Missing file: ${new URL(response.url()).pathname}`);
  });
  await page.goto(url);
  await page.waitForSelector('body[data-ready]');
  return { page, problems };
}
