import type { RunProcess } from './backup.types.ts';

type HookRunArgs = {
  readonly name?: string;
  readonly savedAs?: string;
};

type ToHookArgs = {
  readonly command: readonly [string, ...string[]];
  readonly cwd: string;
  readonly runProcess: RunProcess;
};

export const toHook = ({ command, cwd, runProcess }: ToHookArgs) => {
  const [program, ...args] = command;

  return ({ name, savedAs }: HookRunArgs = {}) =>
    runProcess({
      args,
      command: program,
      cwd,
      env: {
        ...(name !== undefined && { BACKUP_NAME: name }),
        ...(savedAs !== undefined && { BACKUP_SAVED_AS: savedAs }),
      },
    });
};
