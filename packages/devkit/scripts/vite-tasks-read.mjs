/*
 * Asking the Vite+ install a repository declares for the tasks it can run.
 *
 * The answer comes from `vp run --json` rather than from parsing `vite.config`,
 * because a config is code and Vite+ is what reads it. The bin is the one the
 * repository installed, found by walking up its `node_modules` directories and
 * run with this Node, so neither PATH nor an inherited NODE_PATH picks it.
 * A repository that does not declare Vite+, has not installed it, or whose
 * config fails to load contributes no task, and `init` infers as before.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, realpathSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import process from 'node:process';

import { viteTaskNames } from './vite-tasks.mjs';

const VITE_PLUS = 'vite-plus';

const VITE_PLUS_BIN = 'vp';

const READ_TIMEOUT_MS = 30_000;

const ancestorsOf = (directory) => {
  const parent = dirname(directory);
  return parent === directory
    ? [directory]
    : [directory, ...ancestorsOf(parent)];
};

const installedManifest = (root) =>
  ancestorsOf(resolve(root))
    .map((directory) =>
      join(directory, 'node_modules', VITE_PLUS, 'package.json'),
    )
    .find((path) => existsSync(path));

const installedBin = (root) => {
  const manifestPath = installedManifest(root);
  if (manifestPath === undefined) return;
  try {
    const bin = JSON.parse(readFileSync(manifestPath, 'utf8')).bin?.[
      VITE_PLUS_BIN
    ];
    return typeof bin === 'string'
      ? join(dirname(manifestPath), bin)
      : undefined;
  } catch {
    return;
  }
};

const printedGraph = ({ bin, root }) => {
  const result = spawnSync(process.execPath, [bin, 'run', '--json'], {
    cwd: root,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'ignore'],
    timeout: READ_TIMEOUT_MS,
  });
  if (result.error !== undefined || result.status !== 0) return;
  try {
    return JSON.parse(result.stdout);
  } catch {
    return;
  }
};

/**
 * @param {{ dependencies: readonly string[], root: string }} args
 * @returns {string[]} the tasks Vite+ can run in the package at `root`
 */
export const readViteTasks = ({ dependencies, root }) => {
  if (!dependencies.includes(VITE_PLUS)) return [];
  const bin = installedBin(root);
  if (bin === undefined) return [];
  const canonicalRoot = realpathSync(root);
  return viteTaskNames({
    graph: printedGraph({ bin, root: canonicalRoot }),
    root: canonicalRoot,
  });
};
