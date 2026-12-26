/**
 * The mutation half of `repo-fallow-gate`: one fallow run per workspace root,
 * and one from the repository root for files outside every workspace. A file
 * that tests import must have every changed line covered; a file no test
 * imports is mutated without that bar. Governed by .claude/rules/scripts.md.
 */
import { parseReport } from './fallow-gate-report.mjs';
import { changesDiff, readDiff, runFallow } from './fallow-gate-run.mjs';
import {
  COULD_NOT_RUN,
  gateExit,
  isStyleModule,
  mutationArgs,
  mutationPlanArgs,
  mutationRoots,
  REPOSITORY_ROOT,
  splitByTests,
  worstStatus,
} from './fallow-gate.mjs';

const mutate = ({ base, diff, effects, files, requiresCoverage, root }) =>
  effects.withTempFile(changesDiff({ diff, effects, files }), (diffFile) =>
    gateExit({
      analysis: 'mutation',
      status: runFallow({
        args: mutationArgs({
          base,
          diffFile,
          requiresCoverage,
          root,
          setupTimeout: effects.mutationSetupTimeout,
        }),
        effects,
      }).status,
    }),
  );

const readPlan = ({ base, diff, effects, files, root }) =>
  effects.withTempFile(changesDiff({ diff, effects, files }), (diffFile) => {
    const { status, stdout } = runFallow({
      args: mutationPlanArgs({ base, diffFile, root }),
      effects,
      stdout: 'pipe',
    });
    return status === 0 ? parseReport(stdout) : undefined;
  });

const mutateUntested = ({ effects, files, ...run }) => {
  effects.write(
    `fallow mutation: no test imports ${files.join(', ')}. Uncovered lines there do not fail this gate; \`coverage-gaps\` judges a file without tests.\n`,
  );
  return mutate({ ...run, effects, files, requiresCoverage: false });
};

const mutatePlanned = ({ files, plan, ...run }) => {
  const { tested, untested } = splitByTests({ files, plan, root: run.root });
  return worstStatus([
    ...(tested.length === 0
      ? []
      : [mutate({ ...run, files: tested, requiresCoverage: true })]),
    ...(untested.length === 0
      ? []
      : [mutateUntested({ ...run, files: untested })]),
  ]);
};

const mutateRoot = ({ effects, root, ...change }) => {
  effects.write(`\nfallow mutation: ${root}\n`);
  const run = { ...change, effects, root };
  const plan = readPlan(run);
  const status =
    plan === undefined ? COULD_NOT_RUN : mutatePlanned({ ...run, plan });
  if (status === COULD_NOT_RUN) {
    effects.writeError(
      `repo-fallow-gate: fallow mutation could not run in ${root}.\n`,
    );
  }
  return status;
};

const mutateOutside = ({ base, diff, effects, outside }) => {
  effects.write(
    `\nfallow mutation: ${outside.length} changed file(s) outside every workspace, from the repository root: ${outside.join(', ')}\n`,
  );
  return mutateRoot({
    base,
    diff,
    effects,
    files: outside,
    root: REPOSITORY_ROOT,
  });
};

const mutateFiles = ({ base, effects, files }) => {
  const diff = readDiff({ base, effects });
  const { outside, roots } = mutationRoots({
    files,
    workspaceDirs: effects.workspaceDirs(),
  });
  return worstStatus([
    ...roots.map(({ files: owned, root }) =>
      mutateRoot({ base, diff, effects, files: owned, root }),
    ),
    ...(outside.length === 0
      ? []
      : [mutateOutside({ base, diff, effects, outside })]),
  ]);
};

export const gateOnMutation = ({ base, effects, files }) => {
  const styleModules = files.filter(isStyleModule);
  const mutable = files.filter((file) => !isStyleModule(file));
  for (const file of styleModules) {
    effects.write(`fallow mutation: not mutated (style module): ${file}\n`);
  }
  if (mutable.length === 0) {
    effects.write(
      'fallow mutation: no changed source file besides style modules, so there is nothing to mutate.\n',
    );
    return 0;
  }
  return mutateFiles({ base, effects, files: mutable });
};
