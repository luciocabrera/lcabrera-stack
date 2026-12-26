/**
 * The created-workspace gate's second tree. The gate builds a `full` tree, and
 * that rung replaces part of the `monorepo` application with its own files, so
 * nothing run in it reads the copies a `monorepo` consumer gets. This creates
 * that rung beside it, installs it from the same scratch registry, and runs its
 * check and its tests. The build and the server stay with the `full` tree.
 */

import { dirname, join } from 'node:path';

import {
  createFindings,
  developerEnv,
  execute,
  installFindings,
  treeFindings,
} from './devkit-tree-run.mjs';
import { commandLabel, taskFindings } from './devkit-workspace.mjs';

const RUNG = 'monorepo';

const TREE = `made-${RUNG}`;

/**
 * @type {ReadonlyArray<readonly string[]>}
 */
export const MONOREPO_TASKS = [['check'], ['run', 'test:all']];

const inRung = (finding) => `at the \`${RUNG}\` rung, ${finding}`;

const taskCheck =
  (args) =>
  ({ tree }) =>
    taskFindings({
      label: commandLabel(args),
      ...execute({ args, command: 'vp', cwd: tree }),
    });

/**
 * @param {{ devkit: string, pointAtRegistry: (tree: string) => void,
 *           tree: string }} args
 * @returns {Promise<string[]>}
 */
export const monorepoTreeFindings = async ({
  devkit,
  pointAtRegistry,
  tree,
}) => {
  const parent = dirname(tree);
  const sibling = join(parent, TREE);
  const created = createFindings({
    args: ['create', TREE, '--profile', RUNG, '--no-install'],
    bin: devkit,
    parent,
  });
  if (created.length > 0) return created.map((finding) => inRung(finding));
  pointAtRegistry(sibling);
  const found = await treeFindings({
    checks: MONOREPO_TASKS.map((args) => taskCheck(args)),
    prerequisites: [(path) => installFindings(path, developerEnv())],
    tree: sibling,
  });
  return found.map((finding) => inRung(finding));
};

/**
 * @returns {string}
 */
export const monorepoTasksLabel = () =>
  MONOREPO_TASKS.map((args) => commandLabel(args)).join(' and ');
