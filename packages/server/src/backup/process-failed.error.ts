type ProcessFailedErrorArgs = {
  readonly command: string;
  readonly exitCode: null | number;
  readonly signal: null | string;
};

export class ProcessFailedError extends Error {
  public readonly command: string;
  public readonly exitCode: null | number;

  public constructor({ command, exitCode, signal }: ProcessFailedErrorArgs) {
    super(
      exitCode === null
        ? `${command} was stopped by ${String(signal)}.`
        : `${command} exited with code ${String(exitCode)}.`,
    );
    this.name = 'ProcessFailedError';
    this.command = command;
    this.exitCode = exitCode;
  }
}
