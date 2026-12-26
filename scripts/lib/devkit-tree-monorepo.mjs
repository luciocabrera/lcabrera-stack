/**
 * The created-workspace gate's second tree. The gate builds a `full` tree, and
 * that rung replaces part of the `monorepo` application with its own files, so
 * nothing run in it reads the copies a `monorepo` consumer gets. This creates
 * that rung beside it, installs it from the same scratch registry, and runs
 * the tasks the `full` tree runs. The server and the database stay with that one.
 */

import { dirname, join } from 'node:path';

import {
  createFindings,
  developerEnv,
  installFindings,
  taskRunFindings,
  treeFindings,
} from './devkit-tree-run.mjs';

const RUNG = 'monorepo';

const TREE = `made-${RUNG}`;

const inRung = (finding) => `at the \`${RUNG}\` rung, ${finding}`;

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
  const found = await treeFindings({
    checks: [taskRunFindings],
    prerequisites: [
      () =>
        createFindings({
          args: ['create', TREE, '--profile', RUNG, '--no-install'],
          bin: devkit,
          parent,
        }),
      (sibling) => {
        pointAtRegistry(sibling);
        return installFindings(sibling, developerEnv());
      },
    ],
    tree: join(parent, TREE),
  });
  return found.map((finding) => inRung(finding));
};
