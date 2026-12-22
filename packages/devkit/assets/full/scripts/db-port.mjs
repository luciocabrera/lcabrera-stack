/*
 * Refuses to start the database when its port is already taken on the loopback
 * interface, naming the port and the setting that moves it. Docker reports the
 * same collision only as a failed port forward, which names neither.
 *
 * The port is `DB_PORT`, which the `db:up` task loads from `docker/local/.env`
 * without overriding a variable the shell already set, the precedence compose
 * gives it too. A port held by this tree's own running database is not a
 * collision, so compose is asked which port its `postgres` service publishes.
 *
 * Usage: node --env-file-if-exists=docker/local/.env scripts/db-port.mjs
 *        (the `db:up` task runs it before compose starts the database)
 * Exit codes: 0 = the port is free, held by this tree's database, or unset
 * (compose then names the missing setting); 1 = the port is taken or is not
 * a port, or the probe failed.
 */

import { execFileSync } from 'node:child_process';
import { createServer } from 'node:net';
import process from 'node:process';

export const ENVIRONMENT_FILE = 'docker/local/.env';

export const COMPOSE_FILE = 'docker/local/docker-compose.yml';

export const LOOPBACK = '127.0.0.1';

const SERVICE = 'postgres';

const CONTAINER_PORT = '5432';

const DIGITS = /^\d+$/u;

/**
 * @param {string} value
 * @returns {boolean} whether `value` is a TCP port a listener can name
 */
export const isPort = (value) =>
  DIGITS.test(value) && Number(value) > 0 && Number(value) < 65_536;

/**
 * @param {{ host: string, port: number }} args
 * @returns {Promise<boolean>} whether a listener can bind the port; rejects on any other failure
 */
export const probePort = ({ host, port }) =>
  new Promise((resolve, reject) => {
    const server = createServer();
    server.once('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        resolve(false);
        return;
      }
      reject(error);
    });
    server.listen({ exclusive: true, host, port }, () => {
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
export const invalidPortMessage = (value) =>
  `db:up: DB_PORT is "${value}" in ${ENVIRONMENT_FILE} or the shell, which is not a port. Set it to a number from 1 to 65535.`;

const publishedPort = () => {
  try {
    return execFileSync(
      'docker',
      [
        'compose',
        '-f',
        COMPOSE_FILE,
        '--env-file',
        ENVIRONMENT_FILE,
        'port',
        SERVICE,
        CONTAINER_PORT,
      ],
      { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] },
    );
  } catch {
    return '';
  }
};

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

if (import.meta.main) {
  try {
    const refusal = await portRefusal({
      env: process.env,
      probe: probePort,
      published: publishedPort,
    });
    if (refusal !== undefined) {
      console.error(refusal);
      process.exitCode = 1;
    }
  } catch (error) {
    console.error(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
  }
}
