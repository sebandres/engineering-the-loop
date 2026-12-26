// The opinion of somebody who did not do the work: a person, or an agent with a fresh context.
// A review counts for the version it looked at, and for no other.
import { config, readJson, sourceVersion } from './project.mjs';

const REVIEW = 'evidence/review.json';

export function currentReview() {
  const review = readJson(REVIEW, null);
  if (!review) return { missing: 'None on file. `npm run review` writes the brief for one' };
  if (review.version !== sourceVersion()) return { missing: `The one on file, by ${review.by}, was of an earlier version` };
  return review;
}

export function reviewLines() {
  const { missing, by, findings } = currentReview();
  if (missing) return [`- ${missing}`];
  if (!findings.length) return [`- By ${by}: nothing found`];
  return findings.map(({ where, what }) => `- ${where}: ${what} (${by})`);
}

// What a review has to say about publishing. An open finding always holds it up.
export function reviewProblem() {
  const { missing, findings } = currentReview();
  if (findings?.length) return `The independent review has ${findings.length} open. Settle them, then have it reviewed again`;
  return missing && config.review === 'required' ? `An independent review is required. ${missing}` : null;
}
