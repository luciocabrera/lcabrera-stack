/*
 * Which branch `init` records as the trunk.
 *
 * Why not the one checked out: a repository adopts this kit on a topic branch,
 * since the change arrives by pull request, and a topic branch recorded as the
 * trunk points every gate at the wrong base. Only refs already on disk are
 * read, so the answer needs no network.
 */

import { readGit } from './git-exec.mjs';

const REMOTE_HEAD = '/HEAD';

const ORIGIN = 'refs/remotes/origin/';

const USUAL_TRUNKS = ['main', 'master'];

const REF_FORMAT = '%(refname) %(symref)';

const remoteDefaults = (refs) =>
  refs
    .filter(({ name }) => name.endsWith(REMOTE_HEAD))
    .map(({ name, target }) => ({
      remote: name.slice(0, 1 - REMOTE_HEAD.length),
      target,
    }))
    .filter(({ remote, target }) => target.startsWith(remote))
    .map(({ remote, target }) => ({
      branch: target.slice(remote.length),
      remote,
    }));

const branchIn = ({ name }) => {
  const [, kind, ...rest] = name.split('/');
  return (kind === 'heads' ? rest : rest.slice(1)).join('/');
};

/**
 * @param {{ checkedOut: string, refs: string }} args `refs` is one
 * `<refname> <symref target>` per line
 * @returns {{ branch: string, source: 'remote' | 'existing' | 'checked-out' }}
 */
export const trunkFrom = ({ checkedOut, refs }) => {
  const listed = refs.split('\n').map((line) => {
    const [name, target = ''] = line.split(' ', 2);
    return { name, target };
  });
  const defaults = remoteDefaults(listed);
  const remoteDefault =
    defaults.find(({ remote }) => remote === ORIGIN) ?? defaults[0];
  if (remoteDefault !== undefined) {
    return { branch: remoteDefault.branch, source: 'remote' };
  }

  const branches = new Set(listed.map((ref) => branchIn(ref))).add(checkedOut);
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
