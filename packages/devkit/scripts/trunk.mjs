/*
 * Which branch `init` records as the trunk.
 *
 * Why not the one checked out: a repository adopts this kit on a topic branch,
 * since the change arrives by pull request, and a topic branch recorded as the
 * trunk points every gate at the wrong base. Only refs already on disk are
 * read, so the answer needs no network.
 */

import { readGit } from './git-exec.mjs';

const REMOTE_DEFAULT =
  /refs\/remotes\/(?<remote>\S+)\/HEAD refs\/remotes\/\k<remote>\/(?<branch>\S+)/g;

const BRANCH = /refs\/(?:heads|remotes\/[^/]+)\/(?<branch>\S+)/g;

const USUAL_TRUNKS = ['main', 'master'];

const REF_FORMAT = '%(refname) %(symref)';

/**
 * @param {{ checkedOut: string, refs: string }} args `refs` is one
 * `<refname> <symref target>` per line
 * @returns {{ branch: string, source: 'remote' | 'existing' | 'checked-out' }}
 */
export const trunkFrom = ({ checkedOut, refs }) => {
  const defaults = refs
    .matchAll(REMOTE_DEFAULT)
    .map((match) => match.groups)
    .toArray();
  const remoteDefault =
    defaults.find(({ remote }) => remote === 'origin') ?? defaults[0];
  if (remoteDefault !== undefined) {
    return { branch: remoteDefault.branch, source: 'remote' };
  }

  const branches = new Set(
    refs.matchAll(BRANCH).map((match) => match.groups.branch),
  ).add(checkedOut);
  const existing = USUAL_TRUNKS.find((name) => branches.has(name));
  return existing === undefined
    ? { branch: checkedOut, source: 'checked-out' }
    : { branch: existing, source: 'existing' };
};

/**
 * @param {string} root
 * @returns {string} the repository's refs, or nothing where git cannot say
 */
export const readRefs = (root) => {
  try {
    return readGit({
      args: [
        'for-each-ref',
        `--format=${REF_FORMAT}`,
        'refs/heads',
        'refs/remotes',
      ],
      cwd: root,
    });
  } catch {
    return '';
  }
};
