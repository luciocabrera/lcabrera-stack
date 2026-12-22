/*
 * Decides whether `db:up` may start the database on `DB_PORT`, for
 * `scripts/db-port.mjs`. The socket, the compose call and the printing are
 * each passed in, defaulting to the real ones, so every branch is reachable
 * from a test that waits on nothing.
 *
 * A port held by this tree's own running database is not a collision, so
 * compose is asked which port its `postgres` service publishes before a taken
 * port is refused.
 *
 * Usage: imported by `scripts/db-port.mjs`; it runs no command on import.
 */

import { execFileSync } from 'node:child_process';
import { createServer } from 'node:net';

const ENVIRONMENT_FILE = 'docker/local/.env';

export const LOOPBACK = '127.0.0.1';

export const PUBLISHED_PORT_COMMAND = [
  'docker',
  [
    'compose',
    '-f',
    'docker/local/docker-compose.yml',
    '--env-file',
    ENVIRONMENT_FILE,
    'port',
    'postgres',
    '5432',
  ],
];

const DIGITS = /^\d+$/u;

const LOWEST_PORT = 1;

const HIGHEST_PORT = 65_535;

/**
 * @param {string} value
 * @returns {boolean} whether `value` is a TCP port a listener can name
 */
export const isPort = (value) => {
  const port = Number(value);
  return DIGITS.test(value) && port >= LOWEST_PORT && port <= HIGHEST_PORT;
};

/**
 * @param {{ host: string, listen?: () => import('node:net').Server, port: number }} args
 * @returns {Promise<boolean>} whether a listener can bind the port; rejects on any failure but EADDRINUSE
 */
export const probePort = ({ host, listen = createServer, port }) =>
  new Promise((resolve, reject) => {
    const server = listen();
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        resolve(false);
        return;
      }
      reject(error);
    });
    server.listen({ host, port }, () => {
      server.close(() => resolve(true));
    });
  });

/**
 * @param {{ port: number, published: string }} args
 * @returns {boolean} whether compose's answer for the service is that port
 */
export const isPublishedBy = ({ port, published }) =>
  published
    .split('\n')
    .map((line) => line.trim())
    .some((line) => line.endsWith(`:${port}`));

/**
 * @param {{ run?: typeof execFileSync }} [args]
 * @returns {string} what compose prints for the service's published port, or `''` when it fails
 */
export const publishedPort = ({ run = execFileSync } = {}) => {
  const [command, args] = PUBLISHED_PORT_COMMAND;
  try {
    return run(command, args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    });
  } catch {
    return '';
  }
};

/**
 * @param {number} port
 * @returns {string}
 */
export const portTakenMessage = (port) =>
  [
    `db:up: port ${port} on ${LOOPBACK} is already in use, so the database container cannot publish it.`,
    `Stop what holds it, or set DB_PORT in ${ENVIRONMENT_FILE} to a free port. That file is the one the compose file, the application's seed and its server read the port from.`,
  ].join('\n');

/**
 * @param {string} value
 * @returns {string}
 */
const invalidPortMessage = (value) =>
  `db:up: DB_PORT is "${value}" in ${ENVIRONMENT_FILE} or the shell, which is not a port. Set it to a number from 1 to 65535.`;

/**
 * @param {{ env: Record<string, string | undefined>,
 *           probe: (args: { host: string, port: number }) => Promise<boolean>,
 *           published: () => string }} args
 * @returns {Promise<string | undefined>} the refusal to print, or `undefined` to let compose start
 */
export const portRefusal = async ({ env, probe, published }) => {
  const setting = env.DB_PORT?.trim() ?? '';
  if (setting === '') return undefined;
  if (!isPort(setting)) return invalidPortMessage(setting);
  const port = Number(setting);
  if (await probe({ host: LOOPBACK, port })) return undefined;
  return isPublishedBy({ port, published: published() })
    ? undefined
    : portTakenMessage(port);
};

/**
 * @param {{ env: Record<string, string | undefined>,
 *           print?: (text: string) => void,
 *           probe?: (args: { host: string, port: number }) => Promise<boolean>,
 *           published?: () => string }} args
 * @returns {Promise<0 | 1>} the exit code: 1 when the port is refused or the probe failed
 */
export const portCheck = async ({
  env,
  print = console.error,
  probe = probePort,
  published = publishedPort,
}) => {
  try {
    const refusal = await portRefusal({ env, probe, published });
    if (refusal === undefined) return 0;
    print(refusal);
    return 1;
  } catch (error) {
    print(error instanceof Error ? error.message : String(error));
    return 1;
  }
};
