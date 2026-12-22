/*
 * Refuses to start the database when its port is already taken on the loopback
 * interface, naming the port and the setting that moves it. Docker reports the
 * same collision only as a failed port forward, which names neither.
 *
 * The port is `DB_PORT`, which the `db:up` task loads from `docker/local/.env`
 * without overriding a variable the shell already set, the precedence compose
 * gives it too. The deciding half is `./lib/db-port.mjs`; this file is the
 * exit code.
 *
 * Usage: node --env-file-if-exists=docker/local/.env scripts/db-port.mjs
 *        (the `db:up` task runs it before compose starts the database)
 * Exit codes: 0 = the port is free, held by this tree's database, or unset
 * (compose then names the missing setting); 1 = the port is taken or is not
 * a port, or the probe failed.
 */

import process from 'node:process';

import { portCheck } from './lib/db-port.mjs';

process.exitCode = await portCheck({ env: process.env });
