// A person's approval of a file, tied to the exact content they read.
import { hashFile, readJson, writeJson } from './project.mjs';

const RECORD = 'harness/state/approvals.json';

export function approve(path, by) {
  writeJson(RECORD, { ...readJson(RECORD, {}), [path]: { by, hash: hashFile(path) } });
}

export function approvalProblem(path) {
  const approval = readJson(RECORD, {})[path];
  if (!approval) return `${path} has not been approved`;
  if (approval.hash !== hashFile(path)) return `${path} has changed since ${approval.by} approved it`;
  return null;
}
