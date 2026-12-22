/*
 * What `devkit create` commits around its install. The run is in-process
 * against a real git and a stub `vp` on PATH whose install writes a lockfile,
 * a generated tsconfig and a `node_modules` entry, so the history, the index
 * and the summary are read from the repository the run made.
 */

import { join } from 'node:path';
import { afterEach, describe, expect, test, vi } from 'vite-plus/test';

import { runCreate } from './command-create.mjs';
import { git, quietlyWith, scratchDirectories } from './create-fixtures.mjs';
import { writeStubs } from './create-setup-fixtures.mjs';
import { ENVIRONMENT_FILE } from './create-setup.mjs';
import { INITIAL_COMMIT_MESSAGE } from './create.mjs';

const scratches = scratchDirectories('devkit-create-install-');

afterEach(() => {
  vi.unstubAllEnvs();
  scratches.drain();
});

const INSTALL_WRITES = ['pnpm-lock.yaml', 'tsconfig.app.json'];

const createdWith = ({ args = [], env = {}, stubs = ['vp'] } = {}) => {
  const parent = scratches.make();
  const bin = join(parent, 'bin');
  writeStubs({ directory: bin, names: stubs });
  vi.stubEnv('PATH', bin);
  vi.stubEnv('SETUP_LOG', join(parent, 'setup.log'));
  vi.stubEnv('npm_config_user_agent', '');
  for (const [name, value] of Object.entries(env)) vi.stubEnv(name, value);
  const created = join(parent, 'p');
  const run = quietlyWith(vi, () =>
    runCreate(['p', '--no-db', ...args], parent),
  );
  return {
    ...run,
    messages: git(['log', '--format=%s'], created).split('\n'),
    porcelain: git(['status', '--porcelain', '--untracked-files=all'], created),
    tracked: git(['ls-files'], created).split('\n'),
  };
};

describe('what devkit create commits around its install', () => {
  test('a successful install is amended into the one initial commit, leaving a clean tree', () => {
    const { code, messages, porcelain, printed, tracked } = createdWith();

    expect(code).toBe(0);
    expect(messages).toEqual([INITIAL_COMMIT_MESSAGE]);
    expect(porcelain).toBe('');
    expect(tracked).toEqual(expect.arrayContaining(INSTALL_WRITES));
    expect(tracked).not.toContain(ENVIRONMENT_FILE);
    expect(tracked).not.toContain('node_modules/installed');
    expect(printed).toContain(
      'with everything above committed in one commit, the lockfile and the files the install generated included.',
    );
  });

  test('a tree with no gitignore still keeps node_modules out of the amended commit', () => {
    const { code, messages, porcelain, tracked } = createdWith({
      args: ['--profile', 'agent'],
    });

    expect(code).toBe(0);
    expect(messages).toEqual([INITIAL_COMMIT_MESSAGE]);
    expect(tracked).toEqual(expect.arrayContaining(INSTALL_WRITES));
    expect(tracked.filter((file) => file.includes('node_modules'))).toEqual([]);
    expect(porcelain).toBe('?? node_modules/installed');
  });

  test('--no-install commits once and claims no lockfile it never wrote', () => {
    const { code, messages, porcelain, printed, tracked } = createdWith({
      args: ['--no-install'],
    });

    expect(code).toBe(0);
    expect(messages).toEqual([INITIAL_COMMIT_MESSAGE]);
    expect(porcelain).toBe('');
    expect(tracked).not.toContain('pnpm-lock.yaml');
    expect(printed).toContain('with everything above committed.\n');
    expect(printed).toContain('Nothing is installed yet.');
    expect(printed).not.toMatch(/lockfile/i);
  });

  test('a failed install leaves the initial commit as it was and its output unstaged', () => {
    const { code, messages, porcelain, printed, tracked } = createdWith({
      env: { FAIL_INSTALL: '1' },
    });

    expect(code).toBe(1);
    expect(messages).toEqual([INITIAL_COMMIT_MESSAGE]);
    expect(tracked).not.toContain('pnpm-lock.yaml');
    expect(
      porcelain
        .split('\n')
        .toSorted((left, right) => left.localeCompare(right)),
    ).toEqual(INSTALL_WRITES.map((file) => `?? ${file}`));
    expect(printed).toContain(
      'with everything above committed except what the failed install wrote, which is left uncommitted.',
    );
  });

  test('a failed amend exits 1, keeps the initial commit and says the install output is uncommitted', () => {
    const { code, errors, messages, printed, tracked } = createdWith({
      env: { LOCK_INDEX: '1' },
    });

    expect(code).toBe(1);
    expect(errors).toContain('`git add` failed in `p`');
    expect(errors).toContain('index.lock');
    expect(printed).toContain(
      'with everything above committed except what the install wrote, which is left uncommitted because adding it to the commit failed.',
    );
    expect(messages).toEqual([INITIAL_COMMIT_MESSAGE]);
    expect(tracked).not.toContain('pnpm-lock.yaml');
  });

  test('a commit that refuses the amend exits 1 and names `git commit --amend`', () => {
    const { code, errors, messages, printed } = createdWith({
      env: { FAIL_SIGNING: '1' },
    });

    expect(code).toBe(1);
    expect(errors).toContain('`git commit --amend` failed in `p`');
    expect(printed).toContain('which is left uncommitted because adding it');
    expect(messages).toEqual([INITIAL_COMMIT_MESSAGE]);
  });
});
