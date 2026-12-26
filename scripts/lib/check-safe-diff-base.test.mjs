/**
 * What `check-safe.yml` diffs a pull request against, held against a real
 * repository in the state that broke it (#2087): the merge ref was built, then
 * another pull request merged, then the job fetched. A gate that reads a file at
 * the base must get the content the merge ref was built on, not the newer one.
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vite-plus/test';

import { runGitStatus } from '../../packages/repo-standards/scripts/git-exec.mjs';
import { readRepoFile } from './workflow-inspect.mjs';

const WORKFLOW = readRepoFile('.github/workflows/check-safe.yml');

const PULL_REQUEST_BASE =
  /DIFF_BASE:[^}]*github\.event_name == 'pull_request' &&\s*'([^']+)'/u;

const pullRequestBase = PULL_REQUEST_BASE.exec(WORKFLOW)?.[1] ?? '';

const IDENTITY = ['-c', 'user.name=test', '-c', 'user.email=test@localhost'];

const repository = mkdtempSync(join(tmpdir(), 'check-safe-diff-base-'));

const git = (...args) => {
  const { status, stderr, stdout } = runGitStatus({
    args: [...IDENTITY, ...args],
    cwd: repository,
  });
  if (status !== 0) throw new Error(`git ${args.join(' ')}: ${stderr}`);
  return stdout;
};

const commitFile = ({ content, name }) => {
  writeFileSync(join(repository, name), content);
  git('add', name);
  git('commit', '--quiet', '-m', name);
};

beforeAll(() => {
  git('init', '--quiet', '--initial-branch=main');
  commitFile({ content: 'before', name: 'surface.txt' });
  git('checkout', '--quiet', '-b', 'change');
  commitFile({ content: 'mine', name: 'own.txt' });
  git('checkout', '--quiet', '--detach', 'main');
  git('merge', '--quiet', '--no-ff', '-m', 'merge ref', 'change');
  git('branch', 'merge-ref');
  git('checkout', '--quiet', 'main');
  commitFile({ content: 'after', name: 'surface.txt' });
  git('update-ref', 'refs/remotes/origin/main', 'main');
  git('checkout', '--quiet', '--detach', 'merge-ref');
});

afterAll(() => {
  rmSync(repository, { force: true, recursive: true });
});

describe('the base a pull request is diffed against', () => {
  it('reads a file as it was when the merge ref was built', () => {
    expect(pullRequestBase).not.toBe('');
    expect(git('show', 'origin/main:surface.txt')).toBe('after');
    expect(git('show', `${pullRequestBase}:surface.txt`)).toBe('before');
  });

  it('leaves only the pull request’s own change in the diff', () => {
    expect(git('diff', '--name-only', pullRequestBase, 'HEAD')).toBe('own.txt');
  });
});

describe('the checkouts that read it', () => {
  it('each fetch the history the base commit needs', () => {
    const checkouts = WORKFLOW.match(/uses: actions\/checkout@/gu) ?? [];
    const fullDepth = WORKFLOW.match(/fetch-depth: 0$/gmu) ?? [];

    expect(checkouts.length).toBeGreaterThan(0);
    expect(fullDepth).toHaveLength(checkouts.length);
  });
});
