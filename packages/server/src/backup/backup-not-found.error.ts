type BackupNotFoundErrorArgs = {
  readonly available: readonly string[];
  readonly name: string;
};

export class BackupNotFoundError extends Error {
  public readonly available: readonly string[];

  public constructor({ available, name }: BackupNotFoundErrorArgs) {
    super(`There is no backup named ${JSON.stringify(name)}.`);
    this.name = 'BackupNotFoundError';
    this.available = available;
  }
}
