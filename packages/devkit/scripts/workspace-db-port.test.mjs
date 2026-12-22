/*
 * The port check the `full` rung's `db:up` task runs before compose starts the
 * database. It is run the way the task runs it, as a child process from the
 * root of a tree, against a port a real listener holds.
 */

import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:net';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, test } from 'vite-plus/test';

import {
  isPort,
  isPublishedBy,
  LOOPBACK,
  portRefusal,
  probePort,
} from '../assets/full/scripts/db-port.mjs';
import { DATABASE_PORT_SCRIPT, DATABASE_TASKS } from './workspace.mjs';

const FULL_ASSETS = join(
  dirname(dirname(fileURLToPath(import.meta.url))),
  'assets',
  'full',
);

const listeners = [];

const scratch = [];

afterEach(async () => {
  await Promise.all(
    listeners
      .splice(0)
      .map((server) => new Promise((resolve) => server.close(resolve))),
  );
  for (const directory of scratch.splice(0)) {
    rmSync(directory, { force: true, recursive: true });
  }
});

const heldPort = () =>
  new Promise((resolve) => {
    const server = createServer();
    listeners.push(server);
    server.listen({ host: LOOPBACK, port: 0 }, () => {
      resolve(server.address().port);
    });
  });

const refusalFor = ({ free = true, port, published = '' }) =>
  portRefusal({
    env: { DB_PORT: port },
    probe: () => Promise.resolve(free),
    published: () => published,
  });

const runIn = ({ port }) => {
  const root = mkdtempSync(join(tmpdir(), 'devkit-db-port-'));
  scratch.push(root);
  return spawnSync(
    process.execPath,
    [join(FULL_ASSETS, DATABASE_PORT_SCRIPT)],
    {
      cwd: root,
      encoding: 'utf8',
      env: { DB_PORT: String(port), PATH: '' },
    },
  );
};

describe('the db:up task', () => {
  test('checks the port before compose starts the database', () => {
    const task = DATABASE_TASKS.find(({ name }) => name === 'db:up');
    const [check, start] = task.command.split(' && ', 2);
    expect(check).toBe(
      `node --env-file-if-exists=docker/local/.env ${DATABASE_PORT_SCRIPT}`,
    );
    expect(start).toContain('up -d --wait postgres');
    expect(existsSync(join(FULL_ASSETS, DATABASE_PORT_SCRIPT))).toBe(true);
  });
});

describe('isPort', () => {
  test.each([
    ['5432', true],
    ['1', true],
    ['65535', true],
    ['0', false],
    ['65536', false],
    ['54 32', false],
    ['0x10', false],
    ['postgres', false],
  ])('reads %s as %s', (value, expected) => {
    expect(isPort(value)).toBe(expected);
  });
});

describe('isPublishedBy', () => {
  test('matches the host port compose reports for the service', () => {
    expect(isPublishedBy({ port: 5432, published: '127.0.0.1:5432\n' })).toBe(
      true,
    );
    expect(isPublishedBy({ port: 5432, published: '127.0.0.1:15432\n' })).toBe(
      false,
    );
    expect(isPublishedBy({ port: 5432, published: '' })).toBe(false);
  });
});

describe('portRefusal', () => {
  test('lets compose start on a free port', async () => {
    expect(await refusalFor({ port: '5432' })).toBeUndefined();
  });

  test('leaves an unset port to compose, which names the missing setting', async () => {
    expect(await refusalFor({ port: undefined })).toBeUndefined();
    expect(await refusalFor({ port: '  ' })).toBeUndefined();
  });

  test('lets compose run when the tree’s own database holds the port', async () => {
    expect(
      await refusalFor({
        free: false,
        port: '5432',
        published: '127.0.0.1:5432\n',
      }),
    ).toBeUndefined();
  });

  test('refuses a taken port, naming it and the file that sets it', async () => {
    const refusal = await refusalFor({ free: false, port: '5432' });
    expect(refusal).toMatch(
      /^db:up: port 5432 on 127\.0\.0\.1 is already in use/u,
    );
    expect(refusal).toContain('set DB_PORT in docker/local/.env');
  });

  test('refuses a setting that is not a port', async () => {
    expect(await refusalFor({ port: 'postgres' })).toMatch(
      /^db:up: DB_PORT is "postgres"/u,
    );
  });
});

describe('probePort', () => {
  test('answers false for a port a listener holds, and true once it is let go', async () => {
    const port = await heldPort();
    expect(await probePort({ host: LOOPBACK, port })).toBe(false);
    await new Promise((resolve) => listeners.pop().close(resolve));
    expect(await probePort({ host: LOOPBACK, port })).toBe(true);
  });
});

describe('the script, run as the task runs it', () => {
  test('exits 1 with the refusal when the port is taken', async () => {
    const port = await heldPort();
    const result = runIn({ port });
    expect(result.status).toBe(1);
    expect(result.stderr).toContain(`db:up: port ${port} on ${LOOPBACK}`);
    expect(result.stderr).toContain('DB_PORT in docker/local/.env');
  });

  test('exits 0 when the port is free', async () => {
    const port = await heldPort();
    await new Promise((resolve) => listeners.pop().close(resolve));
    const result = runIn({ port });
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });
});
