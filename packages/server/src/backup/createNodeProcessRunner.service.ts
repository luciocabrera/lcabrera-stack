import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { open } from 'node:fs/promises';

import type { RunProcess } from './backup.types.ts';

import { ProcessFailedError } from './process-failed.error.ts';

const NODE_PROCESS_FUNCTIONS = { open, spawn };

type NodeProcessFunctions = typeof NODE_PROCESS_FUNCTIONS;

export const createNodeProcessRunner =
  (system: NodeProcessFunctions = NODE_PROCESS_FUNCTIONS): RunProcess =>
  async ({ args, command, cwd, env, stdinFile, stdoutFile }) => {
    const input =
      stdinFile === undefined ? undefined : await system.open(stdinFile, 'r');

    try {
      const output =
        stdoutFile === undefined
          ? undefined
          : await system.open(stdoutFile, 'wx', 0o600);

      try {
        const child = system.spawn(command, args, {
          cwd,
          env: { ...process.env, ...env },
          shell: false,
          stdio: [input?.fd ?? 'ignore', output?.fd ?? 'inherit', 'inherit'],
        });

        await once(child, 'close');

        if (child.exitCode !== 0) {
          throw new ProcessFailedError({
            command,
            exitCode: child.exitCode,
            signal: child.signalCode,
          });
        }
      } finally {
        await output?.close();
      }
    } finally {
      await input?.close();
    }
  };
