#!/usr/bin/env node
/**
 * The `lcabrera-backup` command: backs up, lists, prunes and restores with the options a
 * JSON file gives. Usage: `lcabrera-backup --help`. Exit codes: 0 done, 1 failed or
 * nothing changed, 2 the command line was not understood.
 */

import { createNodeBackupDependencies } from './createNodeBackupDependencies.service.ts';
import { createTerminalConfirm } from './createTerminalConfirm.service.ts';
import { runBackupCli } from './runBackupCli.service.ts';

process.exitCode = await runBackupCli({
  argv: process.argv.slice(2),
  confirm: createTerminalConfirm({
    input: process.stdin,
    output: process.stdout,
  }),
  cwd: process.cwd(),
  dependencies: createNodeBackupDependencies(),
  write: (text) => process.stdout.write(text),
  writeError: (text) => process.stderr.write(text),
});
