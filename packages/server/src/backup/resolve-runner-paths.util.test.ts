import { describe, expect, it } from 'vite-plus/test';

import { resolveRunnerPaths } from './resolve-runner-paths.util.ts';

describe('resolveRunnerPaths', () => {
  it('resolves the program folder and the Compose file against the directory', () => {
    expect(
      resolveRunnerPaths({
        directory: '/srv/app',
        runner: { binDirectory: 'tools/pg', kind: 'local' },
      }),
    ).toEqual({ binDirectory: '/srv/app/tools/pg', kind: 'local' });
    expect(
      resolveRunnerPaths({
        directory: '/srv/app',
        runner: {
          composeFile: '../compose.yaml',
          kind: 'compose',
          service: 'db',
        },
      }),
    ).toEqual({
      composeFile: '/srv/compose.yaml',
      kind: 'compose',
      service: 'db',
    });
  });

  it('leaves a runner with no path as it is', () => {
    const local = { kind: 'local' } as const;
    const compose = { kind: 'compose', service: 'db' } as const;

    expect(resolveRunnerPaths({ directory: '/srv', runner: local })).toBe(
      local,
    );
    expect(resolveRunnerPaths({ directory: '/srv', runner: compose })).toBe(
      compose,
    );
  });

  it('keeps an absolute path', () => {
    expect(
      resolveRunnerPaths({
        directory: '/srv/app',
        runner: { binDirectory: '/usr/bin', kind: 'local' },
      }),
    ).toEqual({ binDirectory: '/usr/bin', kind: 'local' });
  });
});
