/*
 * Whether a path a shipped file names is part of the repository. Git's tracked
 * files decide, so an ignored file on one machine cannot change the answer for
 * a commit. A tree git tracks nothing in, such as one just created, has only
 * the disk to go by.
 */

import { existsSync, realpathSync } from 'node:fs';
import { posix, resolve } from 'node:path';

import { readGit } from './git-exec.mjs';

const ancestorsOf = (path) => {
  const parent = posix.dirname(path);
  return parent === '.' ? [path, ''] : [path, ...ancestorsOf(parent)];
};

const trackedPaths = (root) => {
  const realRoot = realpathSync(root);
  return new Set(
    readGit({ args: ['ls-files', '-z'], cwd: root })
      .split('\0')
      .filter((path) => path !== '')
      .flatMap((path) => ancestorsOf(path))
      .map((path) => resolve(realRoot, path)),
  );
};

/**
 * @param {string} root
 * @returns {(repoRelativePath: string) => boolean}
 */
export const existsInRepository = (root) => {
  const tracked = trackedPaths(root);
  const isOnDisk = (path) => existsSync(resolve(root, path));
  if (tracked.size === 0) return isOnDisk;

  return (path) =>
    isOnDisk(path) && tracked.has(realpathSync(resolve(root, path)));
};
