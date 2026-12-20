/*
 * Which branch `init` records as the trunk.
 *
 * Why not the one checked out: a repository adopts this kit on a topic branch,
 * since the change arrives by pull request, and a topic branch recorded as the
 * trunk points every gate at the wrong base. Only refs already on disk are
 * read, so the answer needs no network.
 */

import { readGit } from './git-exec.mjs';

const HEADS = 'refs/heads/';

const REMOTE_HEAD = /^(?<remote>refs\/remotes\/.+\/)HEAD$/;

const REMOTE_BRANCH = /^refs\/remotes\/[^/]+\/(?<branch>[^/]+)$/;

const DEFAULT_REMOTE = 'refs/remotes/origin/';

const USUAL_TRUNKS = ['main', 'master'];

const REF_FORMAT = '%(refname) %(symref)';

const parsedRefs = (listing) =>
  listing
    .split('\n')
    .map((line) => line.trim().split(' '))
    .map(([name = '', target = '']) => ({ name, target }));

const remoteDefaults = (refs) =>
  refs
    .map(({ name, target }) => ({
      remote: REMOTE_HEAD.exec(name)?.groups.remote,
      target,
    }))
    .filter(
      ({ remote, target }) => remote !== undefined && target.startsWith(remote),
    )
    .map(({ remote, target }) => ({
      branch: target.slice(remote.length),
      remote,
    }));

const branchNames = (refs) =>
  new Set(
    refs.map(({ name }) =>
      name.startsWith(HEADS)
        ? name.slice(HEADS.length)
        : REMOTE_BRANCH.exec(name)?.groups.branch,
    ),
  );

/**
 * @param {{ checkedOut?: string, refs?: string }} args `refs` is one
 * `<refname> <symref target>` per line
 * @returns {{ branch: string, source: 'remote' | 'existing' | 'checked-out' }}
 */
export const trunkFrom = ({ checkedOut = '', refs = '' }) => {
  const parsed = parsedRefs(refs);

  const defaults = remoteDefaults(parsed);
  const remoteDefault =
    defaults.find(({ remote }) => remote === DEFAULT_REMOTE) ?? defaults[0];
  if (remoteDefault !== undefined) {
    return { branch: remoteDefault.branch, source: 'remote' };
  }

  const branches = branchNames(parsed).add(checkedOut);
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
