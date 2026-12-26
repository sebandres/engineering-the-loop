// Some decisions belong to a person. This asks at a real keyboard, and refuses when there is none, which is
// the usual situation for an agent, a script or a build server.
import { createInterface } from 'node:readline/promises';

export async function askPerson(question, { input = process.stdin, output = process.stdout } = {}) {
  if (!input.isTTY || !output.isTTY) {
    console.error(
      [
        'This step needs a person at a terminal, and there is none here.',
        'If you are an agent: stop, and report that this is waiting for its owner. Do not look for a way round it.',
      ].join('\n'),
    );
    return null;
  }
  const lines = createInterface({ input, output });
  const answer = (await lines.question(question)).trim();
  lines.close();
  return answer || null;
}
