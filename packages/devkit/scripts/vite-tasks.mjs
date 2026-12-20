/*
 * The tasks one package has in the graph `vp run --json` prints.
 *
 * That graph holds a `package.json` script and a `run.tasks` entry from
 * `vite.config` alike, so a task the config defines is one `vp run <name>` can
 * run even where the manifest has no script by that name. The graph covers the
 * whole workspace and keys each package by its path from the workspace root.
 */

import { relative, sep } from 'node:path';

const ROOT_PACKAGE = '.';

const packagePathFor = ({ root, workspaceRoot }) => {
  const path = relative(workspaceRoot, root).split(sep).join('/');
  return path === '' ? ROOT_PACKAGE : path;
};

/**
 * @param {{ graph: unknown, root: string }} args
 * @returns {string[]} the task names of the package at `root`, or none when
 *   the graph is not one `vp run --json` printed
 */
export const viteTaskNames = ({ graph, root }) => {
  const workspaceRoot = graph?.workspaceRoot;
  const tasks = graph?.tasks;
  if (typeof workspaceRoot !== 'string' || typeof tasks !== 'object') {
    return [];
  }
  const packagePath = packagePathFor({ root, workspaceRoot });
  return Object.values(tasks ?? {})
    .filter(
      (task) => task?.package === packagePath && typeof task.name === 'string',
    )
    .map((task) => task.name);
};
