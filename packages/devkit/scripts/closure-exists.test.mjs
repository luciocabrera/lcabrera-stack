import { mkdirSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { afterEach, describe, expect, test } from 'vite-plus/test';

import { existsInRepository } from './closure-exists.mjs';
import {
  appendTo,
  packageCopies,
  shippedClosure,
} from './closure-plant-fixtures.mjs';
import { scratchDirectories } from './create-fixtures.mjs';
import { runGitOrThrow } from './git-exec.mjs';

const scratch = scratchDirectories('closure-exists-');
const copies = packageCopies('closure-exists-package-');

const write = ({ content = '', path, root }) => {
  mkdirSync(dirname(join(root, path)), { recursive: true });
  writeFileSync(join(root, path), content);
};

const repository = ({ tracked = [], untracked = [] }) => {
  const root = scratch.make();
  runGitOrThrow({ args: ['init', '--quiet'], cwd: root });
  for (const path of tracked) write({ path, root });
  if (tracked.length > 0) runGitOrThrow({ args: ['add', '-A'], cwd: root });
  for (const path of untracked) write({ path, root });
  return root;
};

const shippedNaming = ({ isTracked, text }) => {
  const root = copies.make();
  appendTo(
    join(root, 'assets', 'skills', 'worktree-housekeeping', 'SKILL.md'),
    `\n${text}\n`,
  );
  write({
    content: isTracked ? '' : 'local/\nnode_modules\n',
    path: '.gitignore',
    root,
  });
  write({ path: 'local/settings.json', root });
  runGitOrThrow({ args: ['init', '--quiet'], cwd: root });
  runGitOrThrow({
    args: ['add', '.gitignore', 'assets', 'package.json', 'scripts'],
    cwd: root,
  });
  if (isTracked) runGitOrThrow({ args: ['add', 'local'], cwd: root });
  const { status, stderr, stdout } = shippedClosure(root, 'full');
  return { output: `${stdout}${stderr}`, status };
};

afterEach(() => {
  scratch.drain();
  copies.drain();
});

describe('existsInRepository', () => {
  test('holds a tracked file and each directory above it', () => {
    const exists = existsInRepository(
      repository({ tracked: ['docs/guides/a.md'] }),
    );
    expect(
      ['docs/guides/a.md', 'docs/guides', 'docs', '.'].map((path) =>
        exists(path),
      ),
    ).toEqual([true, true, true, true]);
  });

  test('does not hold a file git does not track, or its directory', () => {
    const exists = existsInRepository(
      repository({ tracked: ['a.md'], untracked: ['local/settings'] }),
    );
    expect(['local/settings', 'local'].map((path) => exists(path))).toEqual([
      false,
      false,
    ]);
  });

  test('does not hold a tracked file that is gone from the disk', () => {
    const root = repository({ tracked: ['a.md', 'b.md'] });
    rmSync(join(root, 'b.md'));
    expect(existsInRepository(root)('b.md')).toBe(false);
  });

  test('follows a symlinked directory to the tracked file behind it', () => {
    const root = repository({ tracked: ['skills/demo/SKILL.md'] });
    symlinkSync('skills', join(root, 'linked'));
    const exists = existsInRepository(root);
    expect(
      ['linked/demo/SKILL.md', 'linked/demo/none.md'].map((path) =>
        exists(path),
      ),
    ).toEqual([true, false]);
  });

  test('goes by the disk in a repository that tracks nothing yet', () => {
    const exists = existsInRepository(repository({ untracked: ['a.md'] }));
    expect([exists('a.md'), exists('b.md')]).toEqual([true, false]);
  });

  test('goes by the disk outside any repository', () => {
    const root = scratch.make();
    write({ path: 'a.md', root });
    expect(existsInRepository(root)('a.md')).toBe(true);
  });

  test('reads the repository a nested root belongs to', () => {
    const root = repository({
      tracked: ['kit/a.md'],
      untracked: ['kit/local.md'],
    });
    const exists = existsInRepository(join(root, 'kit'));
    expect([exists('a.md'), exists('local.md')]).toEqual([true, false]);
  });

  test('throws when git cannot read the repository', () => {
    const root = repository({ tracked: ['a.md'] });
    write({ content: 'broken', path: '.git/index', root });
    expect(() => existsInRepository(root)).toThrow(/index/u);
  });
});

describe('the shipped closure of a repository with a local file', () => {
  test('passes when a shipped file names an ignored file on the disk', () => {
    const { output, status } = shippedNaming({
      isTracked: false,
      text: 'Copy `local/settings.json` first.',
    });
    expect(output).not.toContain('local/settings.json');
    expect(status).toBe(0);
  });

  test('fails when the file it names is tracked but not shipped', () => {
    const { output, status } = shippedNaming({
      isTracked: true,
      text: 'Copy `local/settings.json` first.',
    });
    expect(output).toMatch(/SKILL\.md:\d+ {2}needs local\/settings\.json/u);
    expect(status).toBe(1);
  });

  test('reports a script that is neither tracked nor on the disk', () => {
    const { output, status } = shippedNaming({
      isTracked: false,
      text: 'Run `node local/gone.mjs`.',
    });
    expect(output).toContain('runs nonexistent local/gone.mjs');
    expect(status).toBe(1);
  });
});
