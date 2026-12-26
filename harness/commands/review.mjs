import { readFileSync } from 'node:fs';
import { nextGate } from '../lib/ledger.mjs';
import { filesUnder, sourceVersion, writeText } from '../lib/project.mjs';

export const about = 'Writes the brief for an independent reviewer';

export function run() {
  const next = nextGate();
  if (next) {
    console.error(`Not yet. The ${next} gate has not passed, and a reviewer should only see work that got that far. Try \`npm run resume\`.`);
    return false;
  }
  const goal = readFileSync('GOAL.md', 'utf8').replace(/^# .*\n+/, '').split('\n---')[0].replace(/^## /gm, '### ').trim();
  const shots = filesUnder('evidence/shots').map((path) => `- ${path}`).join('\n');
  writeText(
    'evidence/review-brief.md',
    `# Review brief

You did not make this. You have been told nothing about why it was made the way it was, and that is deliberate. Find what is wrong with it.

## Outcome

A list of every place where this version falls short of the goal, so that its owner can decide whether to publish it.

## The goal it was made to meet

${goal}

## Look at

${shots}
- evidence/report.txt, and each file it points to

Open every picture. The harness has measured overlaps, spills, small text and small buttons, so look for what cannot be measured:

- Text that is hard to read against what is behind it
- Anything that looks unfinished, misaligned or out of place
- A screen where it is not obvious what to do next
- A screen that looks different from the others for no reason
- A claim in the report that its evidence does not support

## Rules

- Change nothing. You report, and somebody else mends.
- Do not give a score. List faults.
- Report only what you can point at. If you find nothing, say so; that is a result.
- Do not read PROGRESS.md or the commit messages. They are the maker's reasons.

## Return

Write \`evidence/review.json\`, exactly in this form, with an empty list if you found nothing:

\`\`\`json
{
  "version": "${sourceVersion()}",
  "by": "who you are",
  "findings": [{ "where": "evidence/shots/play-phone.png", "what": "What is wrong, in one sentence" }]
}
\`\`\`
`,
  );
  console.log('Saved in evidence/review-brief.md\n\nGive it to somebody who has not seen the work: a colleague, or an agent in a new session.\nIn Claude Code: "Use the reviewer agent on evidence/review-brief.md".');
  return true;
}
