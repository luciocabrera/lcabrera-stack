import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, test } from 'vite-plus/test';

import { readFilesUnder } from './files.mjs';
import {
  declaredDependencies,
  inferRunner,
  runnerFromUserAgent,
} from './init.mjs';
import { requiredCommands } from './placeholders.mjs';
import { PACKAGE_MANAGER } from './workspace.mjs';

const ASSETS_DIR = join(
  dirname(dirname(fileURLToPath(import.meta.url))),
  'assets',
);

const askedCommandKeys = () => [
  ...new Set(
    readFilesUnder({ directory: ASSETS_DIR, root: ASSETS_DIR }).flatMap(
      (asset) => requiredCommands(asset.content),
    ),
  ),
];

describe('declaredDependencies', () => {
  test('reads both blocks, since either puts a bin on the path', () => {
    expect(
      declaredDependencies({
        dependencies: { react: '19' },
        devDependencies: { 'vite-plus': '1' },
      }),
    ).toEqual(['react', 'vite-plus']);
  });

  test('an absent manifest or an absent block reads as none', () => {
    expect(declaredDependencies(undefined)).toEqual([]);
    expect(declaredDependencies({})).toEqual([]);
    expect(declaredDependencies({ dependencies: { react: '19' } })).toEqual([
      'react',
    ]);
    expect(
      declaredDependencies({ devDependencies: { 'vite-plus': '1' } }),
    ).toEqual(['vite-plus']);
  });
});
const setupFor = (context) => inferRunner(context).ciSetup;

describe('inferRunner', () => {
  test('prefers the declared runner over the lockfile beneath it', () => {
    expect(
      inferRunner({
        dependencies: ['vite-plus'],
        files: ['pnpm-lock.yaml', 'package.json'],
      }).name,
    ).toBe('vite-plus');
  });

  test('reads pnpm from either of its two marker files', () => {
    expect(inferRunner({ files: ['pnpm-lock.yaml'] }).name).toBe('pnpm');
    expect(inferRunner({ files: ['pnpm-workspace.yaml'] }).name).toBe('pnpm');
  });

  test('reads yarn and bun from their lockfiles', () => {
    expect(inferRunner({ files: ['yarn.lock'] }).name).toBe('yarn');
    expect(inferRunner({ files: ['bun.lockb'] }).name).toBe('bun');
  });

  test('falls back to npm, which every repository with a manifest can run', () => {
    expect(inferRunner({ files: ['package.json'] }).name).toBe('npm');
    expect(inferRunner().name).toBe('npm');
  });

  test('only the runners a runner image lacks bring their own setup step', () => {
    expect(setupFor({ dependencies: ['vite-plus'] }).join('\n')).toContain(
      'voidzero-dev/setup-vp@',
    );
    expect(setupFor({ files: ['bun.lock'] }).join('\n')).toContain(
      'oven-sh/setup-bun@',
    );

    expect(setupFor({ files: ['pnpm-lock.yaml'] })).toEqual([]);
    expect(setupFor({ files: ['yarn.lock'] })).toEqual([]);
    expect(setupFor()).toEqual([]);
  });

  test('pins every setup action to a commit sha', () => {
    for (const context of [
      { dependencies: ['vite-plus'] },
      { files: ['bun.lock'] },
    ]) {
      const actions = inferRunner(context).ciSetup.filter((line) =>
        line.includes('uses:'),
      );
      for (const line of actions) {
        expect(line).toMatch(/uses: [^@]+@[0-9a-f]{40}\b/);
      }
    }
  });

  test('every runner answers every key the shipped files ask for', () => {
    const asked = askedCommandKeys();
    expect(asked.length).toBeGreaterThan(0);
    for (const files of [
      ['pnpm-lock.yaml'],
      ['yarn.lock'],
      ['bun.lockb'],
      ['package.json'],
    ]) {
      const answered = Object.keys(inferRunner({ files }).commands);
      expect(answered.length).toBeGreaterThan(0);
      for (const key of asked) expect(answered).toContain(key);
    }
  });
});

describe('a key that stands for a task', () => {
  const VITE_PLUS = { dependencies: ['vite-plus'] };

  test('runs that task wherever the tree wires it', () => {
    const { commands } = inferRunner({
      ...VITE_PLUS,
      tasks: ['deps:audit', 'test:all'],
    });
    expect(commands.test).toBe('vp run test:all');
    expect(commands.audit).toBe('vp run deps:audit');
  });

  test('keeps the runner default where the tree does not wire it', () => {
    const { commands } = inferRunner(VITE_PLUS);
    expect(commands.test).toBe('vp test run');
    expect(commands.audit).toBe('vp pm audit --level moderate');
  });

  test('answers each key from its own task alone', () => {
    const { commands } = inferRunner({ ...VITE_PLUS, tasks: ['test:all'] });
    expect(commands.test).toBe('vp run test:all');
    expect(commands.audit).toBe('vp pm audit --level moderate');
  });

  test('leaves a runner with no task-backed keys as it was', () => {
    expect(
      inferRunner({
        files: ['pnpm-lock.yaml'],
        tasks: ['test', 'test:all'],
      }).commands.test,
    ).toBe('pnpm run test');
  });
});

describe('the test command', () => {
  const RUNNERS = [
    { files: ['package.json'], name: 'npm' },
    { files: ['pnpm-lock.yaml'], name: 'pnpm' },
    { files: ['yarn.lock'], name: 'yarn' },
    { files: ['bun.lock'], name: 'bun' },
  ];

  const commandsPer = (context) =>
    Object.fromEntries(
      RUNNERS.map(({ files, name }) => [
        name,
        inferRunner({ ...context, files }).commands.test,
      ]),
    );

  test('runs the test script through the package manager', () => {
    expect(commandsPer({ dependencies: ['vitest'], tasks: ['test'] })).toEqual({
      bun: 'bun run test',
      npm: 'npm test',
      pnpm: 'pnpm run test',
      yarn: 'yarn run test',
    });
  });

  test('runs the declared test runner when there is no test script', () => {
    expect(commandsPer({ dependencies: ['vitest', 'jest'] })).toEqual({
      bun: 'bunx vitest run',
      npm: 'npx vitest run',
      pnpm: 'pnpm exec vitest run',
      yarn: 'yarn run vitest run',
    });
    expect(commandsPer({ dependencies: ['jest'] }).npm).toBe('npx jest');
  });

  test('runs the built-in test runner when nothing else is declared', () => {
    expect(commandsPer({})).toEqual({
      bun: 'bun test',
      npm: 'node --test',
      pnpm: 'node --test',
      yarn: 'node --test',
    });
  });

  test('is Vite+ itself under Vite+, whatever else is declared', () => {
    expect(
      inferRunner({ dependencies: ['vite-plus', 'vitest'] }).commands.test,
    ).toBe('vp test run');
  });

  test('says whether a task answers it', () => {
    expect(inferRunner({ tasks: ['test'] }).hasTestTask).toBe(true);
    expect(inferRunner({ tasks: ['test:all'] }).hasTestTask).toBe(false);
    expect(
      inferRunner({ dependencies: ['vite-plus'], tasks: ['test:all'] })
        .hasTestTask,
    ).toBe(true);
    expect(inferRunner().hasTestTask).toBe(false);
  });
});

const runInLockfilelessTree = (command) => {
  const root = mkdtempSync(join(tmpdir(), 'devkit-runner-audit-'));
  try {
    writeFileSync(
      join(root, 'package.json'),
      `${JSON.stringify({ name: 'probe', packageManager: PACKAGE_MANAGER, private: true })}\n`,
    );
    const result = spawnSync('sh', ['-c', command], {
      cwd: root,
      encoding: 'utf8',
      timeout: 60_000,
    });
    return {
      error: result.error,
      output: `${result.stdout}${result.stderr}`,
      status: result.status,
    };
  } finally {
    rmSync(root, { force: true, recursive: true });
  }
};

describe('the Vite+ audit default, run by the installed vp', () => {
  test('is handed to the package manager rather than refused by vp', () => {
    const { commands } = inferRunner({ dependencies: ['vite-plus'] });
    const { error, output, status } = runInLockfilelessTree(commands.audit);

    expect(error).toBeUndefined();
    expect(output).not.toContain('Unexpected argument');
    expect(output).toContain('ERR_PNPM_AUDIT_NO_LOCKFILE');
    expect(status).toBe(1);
  });
});

describe('runnerFromUserAgent', () => {
  test('reads the runner a package manager names for what it launched', () => {
    expect(runnerFromUserAgent('pnpm/11.25.0 npm/? node/v26 linux x64')).toBe(
      'pnpm',
    );
    expect(runnerFromUserAgent('yarn/4.0.0 npm/? node/v22')).toBe('yarn');
    expect(runnerFromUserAgent('bun/1.1.0')).toBe('bun');
  });

  test('answers undefined for an agent this kit has no commands for', () => {
    expect(runnerFromUserAgent('deno/2.0.0')).toBeUndefined();
    expect(runnerFromUserAgent('')).toBeUndefined();
    expect(runnerFromUserAgent(undefined)).toBeUndefined();
  });
});

describe('the launching agent as evidence', () => {
  test('decides an empty tree, which is the only tree that has no other evidence', () => {
    expect(inferRunner({ userAgent: 'pnpm/11.25.0 npm/? node/v26' }).name).toBe(
      'pnpm',
    );
    expect(
      inferRunner({ userAgent: 'pnpm/11.25.0' }).commands.install,
    ).toContain('pnpm');
  });

  test('never outranks a lockfile, which is a fact about the repository', () => {
    expect(
      inferRunner({
        files: ['yarn.lock'],
        userAgent: 'pnpm/11.25.0 npm/? node/v26',
      }).name,
    ).toBe('yarn');
    expect(
      inferRunner({
        dependencies: ['vite-plus'],
        userAgent: 'npm/11.19.0 node/v26',
      }).name,
    ).toBe('vite-plus');
  });

  test('leaves the npm fallback in place when nothing named a runner', () => {
    expect(inferRunner({ userAgent: 'deno/2.0.0' }).name).toBe('npm');
    expect(inferRunner().name).toBe('npm');
  });
});
