/**
 * The two reads every `repo-fallow-gate` analysis shares: a fallow run and the
 * diff against the merge base. Both go through the effects they are handed.
 * Governed by .claude/rules/scripts.md.
 */
import { errorMessage } from './error-message.mjs';
import {
  diffOfFiles,
  gitDiffArgs,
  joinDiffs,
  parseDiff,
  untrackedFileDiff,
} from './fallow-gate-diff.mjs';
import { parseReport } from './fallow-gate-report.mjs';

export const runFallow = ({ args, effects, stdout = 'inherit' }) => {
  const child = effects.spawn(args, stdout);
  if (child.error !== undefined) {
    throw new Error(`fallow could not start: ${errorMessage(child.error)}`);
  }
  return child;
};

export const readJson = ({ args, effects }) => {
  const child = runFallow({ args, effects, stdout: 'pipe' });
  if (child.status !== 0) {
    effects.write(child.stdout ?? '');
    throw new Error(
      `fallow ${args[0]} exited ${child.status ?? 'abnormally'}.`,
    );
  }
  return parseReport(child.stdout);
};

export const readDiff = ({ base, effects }) => {
  const child = effects.git(gitDiffArgs(base));
  if (child.exceeded !== undefined) {
    throw new Error(
      `git diff against ${base} is larger than the ${child.exceeded} bytes this gate reads, so no change can be attributed.`,
    );
  }
  if (child.status !== 0) {
    throw new Error(
      `git diff against ${base} failed, so no change can be attributed.`,
    );
  }
  return child.stdout;
};

export const changesDiff = ({ diff, effects, files }) => {
  const listed = parseDiff(diff);
  return joinDiffs([
    diffOfFiles({ diff, files }),
    ...files
      .filter((file) => !listed.has(file))
      .map((path) =>
        untrackedFileDiff({ content: effects.readFile(path), path }),
      ),
  ]);
};
