import { execFileSync } from 'node:child_process';
import { mkdirSync, symlinkSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { afterEach, describe, expect, test } from 'vite-plus/test';

import { scratchDirectories } from './create-fixtures.mjs';
import { readViteTasks } from './vite-tasks-read.mjs';

const scratch = scratchDirectories('devkit-vite-tasks-');

afterEach(() => {
  scratch.drain();
});

const INSTALLED_VITE_PLUS = dirname(
  createRequire(import.meta.url).resolve('vite-plus/package.json'),
);

const SPAWN_TIMEOUT_MS = 40_000;

const DECLARED = ['vite-plus'];

const DECLARING = { devDependencies: { 'vite-plus': '1' } };

const writeJson = (path, value) =>
  writeFileSync(path, `${JSON.stringify(value)}\n`);

const installVitePlus = (directory) => {
  mkdirSync(join(directory, 'node_modules'));
  symlinkSync(
    INSTALLED_VITE_PLUS,
    join(directory, 'node_modules', 'vite-plus'),
    'junction',
  );
};

const appWithConfig = ({ config, installed = true }) => {
  const root = scratch.make();
  writeJson(join(root, 'package.json'), {
    ...DECLARING,
    name: 'app',
    scripts: { build: 'true' },
  });
  writeFileSync(join(root, 'vite.config.ts'), config);
  if (installed) installVitePlus(root);
  return root;
};

const READER_PROGRAM = [
  'const [moduleUrl, root] = process.argv.slice(1);',
  'const { readViteTasks } = await import(moduleUrl);',
  "console.log(JSON.stringify(readViteTasks({ dependencies: ['vite-plus'], root })));",
].join('\n');

const readInFreshProcess = ({ nodePath, root }) =>
  JSON.parse(
    execFileSync(
      process.execPath,
      [
        '--input-type=module',
        '--eval',
        READER_PROGRAM,
        new URL('vite-tasks-read.mjs', import.meta.url).href,
        root,
      ],
      { encoding: 'utf8', env: { ...process.env, NODE_PATH: nodePath } },
    ),
  );

const TEST_TASK_CONFIG = [
  "import { defineConfig } from 'vite-plus';",
  "export default defineConfig({ run: { tasks: { test: { command: 'true' } } } });",
  '',
].join('\n');

const packageInWorkspace = () => {
  const workspace = scratch.make();
  const root = join(workspace, 'packages', 'a');
  mkdirSync(root, { recursive: true });
  writeJson(join(workspace, 'package.json'), { ...DECLARING, name: 'mono' });
  writeFileSync(
    join(workspace, 'pnpm-workspace.yaml'),
    'packages:\n  - packages/*\n',
  );
  writeJson(join(root, 'package.json'), { ...DECLARING, name: 'a' });
  writeFileSync(join(root, 'vite.config.ts'), TEST_TASK_CONFIG);
  installVitePlus(workspace);
  return root;
};

describe('readViteTasks', { timeout: SPAWN_TIMEOUT_MS }, () => {
  test('names a task the config defines beside the scripts', () => {
    const root = appWithConfig({ config: TEST_TASK_CONFIG });

    expect(readViteTasks({ dependencies: DECLARED, root })).toEqual(
      expect.arrayContaining(['build', 'test']),
    );
  });

  test('names the tasks of a package whose workspace root installed Vite+', () => {
    expect(
      readViteTasks({ dependencies: DECLARED, root: packageInWorkspace() }),
    ).toEqual(['test']);
  });

  test('names none where the manifest does not declare Vite+', () => {
    const root = appWithConfig({ config: TEST_TASK_CONFIG });

    expect(readViteTasks({ dependencies: ['vitest'], root })).toEqual([]);
  });

  test('names none where Vite+ is declared but not installed', () => {
    const root = appWithConfig({ config: TEST_TASK_CONFIG, installed: false });

    expect(readViteTasks({ dependencies: DECLARED, root })).toEqual([]);
  });

  test('names none where only an inherited NODE_PATH reaches a Vite+', () => {
    const root = appWithConfig({ config: TEST_TASK_CONFIG, installed: false });

    expect(
      readInFreshProcess({ nodePath: dirname(INSTALLED_VITE_PLUS), root }),
    ).toEqual([]);
  });

  test('names none where the config fails to load', () => {
    const root = appWithConfig({ config: "throw new Error('broken');\n" });

    expect(readViteTasks({ dependencies: DECLARED, root })).toEqual([]);
  });
});
