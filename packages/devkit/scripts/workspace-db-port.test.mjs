/*
 * The port check the `full` rung's `db:up` task runs before compose starts the
 * database. The deciding module is driven with a stand-in socket and compose
 * runner, so every branch settles without waiting on anything; a test that
 * would hang instead fails on an `unsettled` answer. The entry script is also
 * run the way the task runs it, as a child process against a held port.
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
  portCheck,
  portRefusal,
  portTakenMessage,
  probePort,
  PUBLISHED_PORT_COMMAND,
  publishedPort,
} from '../assets/full/scripts/lib/db-port.mjs';
import { DATABASE_PORT_SCRIPT, DATABASE_TASKS } from './workspace.mjs';

const FULL_ASSETS = join(
  dirname(dirname(fileURLToPath(import.meta.url))),
  'assets',
  'full',
);

const UNSETTLED = 'unsettled';

const REAL_SOCKET_DEADLINE_MS = 1000;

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

const outcome = async (promise) => {
  try {
    return { value: await promise };
  } catch (error) {
    return { error };
  }
};

const settled = (promise) =>
  Promise.race([
    outcome(promise),
    new Promise((resolve) => {
      setImmediate(() => resolve(UNSETTLED));
    }),
  ]);

const settledWithin = (promise, milliseconds) =>
  Promise.race([
    promise,
    new Promise((resolve) => {
      setTimeout(() => resolve(UNSETTLED), milliseconds);
    }),
  ]);

const standInServer = ({ error } = {}) => {
  const calls = [];
  const handlers = new Map();
  const server = {
    close: (done) => {
      calls.push(['close']);
      done();
    },
    listen: (options, ready) => {
      calls.push(['listen', options]);
      if (error === undefined) {
        ready();
        return;
      }
      handlers.get('error')?.(error);
    },
    once: (event, handler) => {
      calls.push(['once', event]);
      handlers.set(event, handler);
    },
  };
  return { calls, listen: () => server };
};

const failure = (code) => Object.assign(new Error(code), { code });

const failingRun = () => {
  throw failure('ENOENT');
};

const heldPort = () =>
  new Promise((resolve) => {
    const server = createServer();
    listeners.push(server);
    server.listen({ host: LOOPBACK, port: 0 }, () => {
      resolve(server.address().port);
    });
  });

const releaseLastPort = () =>
  new Promise((resolve) => {
    listeners.pop().close(resolve);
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

const checkWith = async ({ probe, published = () => '' }) => {
  const printed = [];
  const code = await portCheck({
    env: { DB_PORT: '5432' },
    print: (text) => {
      printed.push(text);
    },
    probe,
    published,
  });
  return { code, printed };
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
    ['', false],
    ['-1', false],
    ['1.5', false],
    ['54 32', false],
    ['a1', false],
    ['1a', false],
    ['0x10', false],
    ['postgres', false],
  ])('reads %j as %s', (value, expected) => {
    expect(isPort(value)).toBe(expected);
  });
});

describe('isPublishedBy', () => {
  test('matches the host port on any line compose prints, padding and all', () => {
    expect(
      isPublishedBy({
        port: 5432,
        published: '  0.0.0.0:6000\n127.0.0.1:5432  \n',
      }),
    ).toBe(true);
  });

  test('does not match another port that ends in the same digits, or nothing', () => {
    expect(isPublishedBy({ port: 5432, published: '127.0.0.1:15432\n' })).toBe(
      false,
    );
    expect(isPublishedBy({ port: 5432, published: '127.0.0.1:5432x' })).toBe(
      false,
    );
    expect(isPublishedBy({ port: 5432, published: '' })).toBe(false);
  });
});

describe('probePort', () => {
  test('binds exactly the host and port it is given, then lets the socket go', async () => {
    const { calls, listen } = standInServer();
    expect(
      await settled(probePort({ host: LOOPBACK, listen, port: 6000 })),
    ).toEqual({ value: true });
    expect(calls).toEqual([
      ['once', 'error'],
      ['listen', { host: LOOPBACK, port: 6000 }],
      ['close'],
    ]);
  });

  test('answers false for a port another listener holds', async () => {
    const { calls, listen } = standInServer({ error: failure('EADDRINUSE') });
    expect(
      await settled(probePort({ host: LOOPBACK, listen, port: 6000 })),
    ).toEqual({ value: false });
    expect(calls).not.toContainEqual(['close']);
  });

  test('rejects any other failure rather than calling the port taken', async () => {
    const refused = failure('EACCES');
    const { listen } = standInServer({ error: refused });
    expect(
      await settled(probePort({ host: LOOPBACK, listen, port: 80 })),
    ).toEqual({ error: refused });
  });

  test('reads a real socket the same way, within a deadline', async () => {
    const port = await heldPort();
    expect(
      await settledWithin(
        probePort({ host: LOOPBACK, port }),
        REAL_SOCKET_DEADLINE_MS,
      ),
    ).toBe(false);
    await releaseLastPort();
    expect(
      await settledWithin(
        probePort({ host: LOOPBACK, port }),
        REAL_SOCKET_DEADLINE_MS,
      ),
    ).toBe(true);
  });
});

describe('publishedPort', () => {
  test('asks compose which host port the postgres service publishes', () => {
    const runs = [];
    const run = (...args) => {
      runs.push(args);
      return '127.0.0.1:5432\n';
    };
    expect(publishedPort({ run })).toBe('127.0.0.1:5432\n');
    expect(PUBLISHED_PORT_COMMAND).toEqual([
      'docker',
      [
        'compose',
        '-f',
        'docker/local/docker-compose.yml',
        '--env-file',
        'docker/local/.env',
        'port',
        'postgres',
        '5432',
      ],
    ]);
    expect(runs).toEqual([
      [
        ...PUBLISHED_PORT_COMMAND,
        { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
      ],
    ]);
  });

  test('answers nothing when compose fails or is absent', () => {
    expect(publishedPort({ run: failingRun })).toBe('');
  });
});

describe('portRefusal', () => {
  test('probes the trimmed port on the loopback interface and lets compose start when it is free', async () => {
    const probes = [];
    const refusal = await portRefusal({
      env: { DB_PORT: ' 5432 ' },
      probe: (args) => {
        probes.push(args);
        return Promise.resolve(true);
      },
      published: () => {
        throw new Error('compose is not asked about a free port');
      },
    });
    expect(refusal).toBeUndefined();
    expect(probes).toEqual([{ host: LOOPBACK, port: 5432 }]);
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

  test('refuses a taken port that something else holds', async () => {
    expect(
      await refusalFor({
        free: false,
        port: '5432',
        published: '127.0.0.1:6000\n',
      }),
    ).toBe(portTakenMessage(5432));
  });

  test('refuses a setting that is not a port, by its trimmed value', async () => {
    expect(await refusalFor({ port: ' postgres ' })).toBe(
      'db:up: DB_PORT is "postgres" in docker/local/.env or the shell, which is not a port. Set it to a number from 1 to 65535.',
    );
  });
});

describe('portTakenMessage', () => {
  test('names the port on its first line and the setting on its second', () => {
    expect(portTakenMessage(5432).split('\n')).toEqual([
      'db:up: port 5432 on 127.0.0.1 is already in use, so the database container cannot publish it.',
      "Stop what holds it, or set DB_PORT in docker/local/.env to a free port. That file is the one the compose file, the application's seed and its server read the port from.",
    ]);
  });
});

describe('portCheck', () => {
  test('exits 0 and prints nothing when compose may start', async () => {
    expect(await checkWith({ probe: () => Promise.resolve(true) })).toEqual({
      code: 0,
      printed: [],
    });
  });

  test('exits 1 and prints the refusal for a taken port', async () => {
    expect(await checkWith({ probe: () => Promise.resolve(false) })).toEqual({
      code: 1,
      printed: [portTakenMessage(5432)],
    });
  });

  test('exits 1 and prints the failure when the probe cannot run', async () => {
    expect(
      await checkWith({ probe: () => Promise.reject(failure('EACCES')) }),
    ).toEqual({ code: 1, printed: ['EACCES'] });
    expect(
      await checkWith({ probe: () => Promise.reject('no socket') }),
    ).toEqual({ code: 1, printed: ['no socket'] });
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
    await releaseLastPort();
    const result = runIn({ port });
    expect(result.stderr).toBe('');
    expect(result.status).toBe(0);
  });
});
