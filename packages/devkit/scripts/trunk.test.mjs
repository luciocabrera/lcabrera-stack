import { describe, expect, test } from 'vite-plus/test';

import { readRefs, trunkFrom } from './trunk.mjs';

const refs = (...lines) => lines.join('\n');

describe('trunkFrom', () => {
  test("takes the remote's default branch over a local main", () => {
    expect(
      trunkFrom({
        checkedOut: 'fix/1-topic',
        refs: refs(
          'refs/heads/main',
          'refs/remotes/origin/HEAD refs/remotes/origin/release/next',
          'refs/remotes/origin/release/next',
        ),
      }),
    ).toEqual({ branch: 'release/next', source: 'remote' });
  });

  test('prefers origin to another remote', () => {
    const fork = 'refs/remotes/fork/HEAD refs/remotes/fork/dev';
    const origin = 'refs/remotes/origin/HEAD refs/remotes/origin/trunk';
    expect(trunkFrom({ refs: refs(fork, origin) }).branch).toBe('trunk');
    expect(trunkFrom({ refs: fork }).branch).toBe('dev');
  });

  test('takes main, then master, where no remote default is known', () => {
    expect(
      trunkFrom({
        checkedOut: 'topic',
        refs: refs('refs/heads/master', 'refs/heads/main', 'refs/heads/topic'),
      }),
    ).toEqual({ branch: 'main', source: 'existing' });
    expect(
      trunkFrom({
        checkedOut: 'topic',
        refs: refs('refs/heads/master', 'refs/heads/topic'),
      }).branch,
    ).toBe('master');
  });

  test('finds a main that only the remote holds', () => {
    expect(
      trunkFrom({
        checkedOut: 'topic',
        refs: refs('refs/heads/topic', 'refs/remotes/origin/main'),
      }).branch,
    ).toBe('main');
  });

  test('does not read a topic branch ending in main as the trunk', () => {
    expect(
      trunkFrom({
        checkedOut: 'develop',
        refs: refs('refs/heads/fix/main', 'refs/remotes/origin/fix/main'),
      }),
    ).toEqual({ branch: 'develop', source: 'checked-out' });
  });

  test('knows a main or master that has no commit yet', () => {
    expect(trunkFrom({ checkedOut: 'master' })).toEqual({
      branch: 'master',
      source: 'existing',
    });
  });

  test('falls back to the branch checked out, or to nothing', () => {
    expect(trunkFrom({ checkedOut: 'develop' }).branch).toBe('develop');
    expect(trunkFrom({}).branch).toBe('');
  });
});

describe('readRefs', () => {
  test('answers nothing for a directory git cannot read', () => {
    expect(readRefs('/nonexistent/devkit')).toBe('');
  });
});
