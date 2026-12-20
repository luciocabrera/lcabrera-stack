import { join } from 'node:path';
import { describe, expect, test } from 'vite-plus/test';

import { viteTaskNames } from './vite-tasks.mjs';

const WORKSPACE = join('/', 'repo');

const task = (pkg, name, source = 'config') => ({
  command: 'true',
  name,
  package: pkg,
  source,
});

const graphOf = (...tasks) => ({
  packages: {},
  tasks: Object.fromEntries(
    tasks.map((entry) => [`${entry.package}#${entry.name}`, entry]),
  ),
  version: 1,
  workspaceRoot: WORKSPACE,
});

describe('viteTaskNames', () => {
  test('names the root package tasks, from the config and the manifest alike', () => {
    expect(
      viteTaskNames({
        graph: graphOf(task('.', 'test'), task('.', 'build', 'script')),
        root: WORKSPACE,
      }),
    ).toEqual(['test', 'build']);
  });

  test('leaves out the tasks of every other package', () => {
    expect(
      viteTaskNames({
        graph: graphOf(task('.', 'lint'), task('packages/a', 'test')),
        root: WORKSPACE,
      }),
    ).toEqual(['lint']);
  });

  test('names the tasks of a package below the workspace root', () => {
    expect(
      viteTaskNames({
        graph: graphOf(task('.', 'lint'), task('packages/a', 'test')),
        root: join(WORKSPACE, 'packages', 'a'),
      }),
    ).toEqual(['test']);
  });

  test.each([undefined, {}, { tasks: {} }, { workspaceRoot: WORKSPACE }])(
    'names none from %j, which is not a task graph',
    (graph) => {
      expect(viteTaskNames({ graph, root: WORKSPACE })).toEqual([]);
    },
  );
});
