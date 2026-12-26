/*
 * The check runs a real `devkit` and `vp`, which a unit test cannot afford, so
 * stand-ins take their place: `devkit` makes the directory it is asked for and
 * `vp` appends its arguments and directory to a log, failing on the task a test
 * names.
 */
import {
  appendFileSync,
  chmodSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, delimiter, join } from 'node:path';
import process from 'node:process';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import {
  monorepoTasksLabel,
  monorepoTreeFindings,
} from './devkit-tree-monorepo.mjs';

const RUNG_TREE = 'made-monorepo';

const scratch = { parent: '' };

const executable = (name, body) => {
  const path = join(scratch.parent, 'bin', name);
  writeFileSync(path, `#!/bin/sh\n${body}\n`);
  chmodSync(path, 0o755);
  return path;
};

const logPath = () => join(scratch.parent, 'log');

const checked = ({ devkit = 'mkdir "$2"', failing = 'none' } = {}) => {
  executable(
    'vp',
    `echo "$(basename "$PWD") $*" >> "${logPath()}"; [ "$*" != "${failing}" ]`,
  );
  return monorepoTreeFindings({
    devkit: executable('devkit', devkit),
    pointAtRegistry: (tree) =>
      appendFileSync(logPath(), `${basename(tree)} registry\n`),
    tree: join(scratch.parent, 'made'),
  });
};

const ran = () => readFileSync(logPath(), 'utf8').trim().split('\n');

beforeEach(() => {
  scratch.parent = mkdtempSync(join(tmpdir(), 'devkit-tree-monorepo-'));
  mkdirSync(join(scratch.parent, 'bin'));
  vi.stubEnv(
    'PATH',
    [join(scratch.parent, 'bin'), process.env.PATH].join(delimiter),
  );
});

afterEach(() => {
  vi.unstubAllEnvs();
  rmSync(scratch.parent, { force: true, recursive: true });
});

describe('monorepoTreeFindings', () => {
  it('points the new tree at the registry, then installs, checks and tests it', async () => {
    expect(await checked()).toEqual([]);
    expect(ran()).toEqual([
      `${RUNG_TREE} registry`,
      `${RUNG_TREE} install --no-frozen-lockfile`,
      `${RUNG_TREE} check`,
      `${RUNG_TREE} run test:all`,
    ]);
  });

  it('asks create for the monorepo rung without its install', async () => {
    const asked = join(scratch.parent, 'asked');
    await checked({ devkit: `echo "$*" > "${asked}"; mkdir "$2"` });

    expect(readFileSync(asked, 'utf8').trim()).toBe(
      `create ${RUNG_TREE} --profile monorepo --no-install`,
    );
  });

  it('names the rung and the task that failed, and still runs the rest', async () => {
    const findings = await checked({ failing: 'check' });

    expect(findings).toHaveLength(1);
    expect(findings[0]).toContain(
      'at the `monorepo` rung, `vp check` exited 1',
    );
    expect(ran()).toContain(`${RUNG_TREE} run test:all`);
  });

  it('runs no task when the install fails', async () => {
    const findings = await checked({ failing: 'install --no-frozen-lockfile' });

    expect(findings).toHaveLength(1);
    expect(ran()).not.toContain(`${RUNG_TREE} check`);
  });

  it('stops at a create that fails, naming the rung', async () => {
    const findings = await checked({ devkit: 'exit 3' });

    expect(findings).toEqual([
      expect.stringContaining('at the `monorepo` rung, `devkit create'),
    ]);
    expect(existsSync(logPath())).toBe(false);
  });
});

describe('monorepoTasksLabel', () => {
  it('lists the tasks the gate reports', () => {
    expect(monorepoTasksLabel()).toBe('vp check and vp run test:all');
  });
});
