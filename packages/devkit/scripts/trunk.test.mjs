import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { git, scratchDirectories } from './create-fixtures.mjs';
import { readGit } from './git-exec.mjs';
import { readRefs, trunkFrom } from './trunk.mjs';

vi.mock('./git-exec.mjs', async (importActual) => {
  const actual = await importActual();
  return { ...actual, readGit: vi.fn(actual.readGit) };
});

const scratch = scratchDirectories('devkit-trunk-');

afterEach(() => {
  scratch.drain();
});

const refs = (...lines) => lines.join('\n');

const trunkIn = (listing) =>
  trunkFrom({ checkedOut: 'topic', refs: listing }).branch;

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
    expect(trunkIn(refs(fork, origin))).toBe('trunk');
    expect(trunkIn(fork)).toBe('dev');
  });

  test('passes over a remote HEAD that names no branch of that remote', () => {
    const detached = 'refs/remotes/fork/HEAD';
    const elsewhere = 'refs/remotes/fork/HEAD refs/heads/dev';
    const origin = 'refs/remotes/origin/HEAD refs/remotes/origin/trunk';
    expect(trunkIn(refs(detached, origin))).toBe('trunk');
    expect(trunkIn(elsewhere)).toBe('topic');
  });

  test('does not read a branch called HEAD as a default', () => {
    expect(trunkIn('refs/heads/fix/HEAD')).toBe('topic');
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

  test('keeps the slash when it compares a branch name', () => {
    expect(trunkIn('refs/heads/mas/ter')).toBe('topic');
  });

  test('knows a main or master that has no commit yet', () => {
    expect(trunkFrom({ checkedOut: 'master', refs: '' })).toEqual({
      branch: 'master',
      source: 'existing',
    });
  });

  test('falls back to the branch checked out, or to nothing', () => {
    expect(trunkFrom({ checkedOut: 'develop', refs: '' }).branch).toBe(
      'develop',
    );
    expect(trunkFrom({ checkedOut: '', refs: '' }).branch).toBe('');
  });
});

describe('readRefs', () => {
  test('lists the branches of a repository', () => {
    const root = scratch.make();
    git(['init', '--quiet', '--initial-branch', 'main', '.'], root);
    expect(readRefs(root)).toBe('');

    const identity = ['-c', 'user.name=t', '-c', 'user.email=t@t.invalid'];
    git([...identity, 'commit', '--quiet', '--allow-empty', '-m', 'x'], root);
    expect(readRefs(root)).toBe('refs/heads/main');
  });

  test('answers nothing on a machine with no git', () => {
    vi.mocked(readGit).mockImplementationOnce(() => {
      throw new Error('no git executable');
    });

    expect(readRefs('/anywhere')).toBe('');
  });
});
