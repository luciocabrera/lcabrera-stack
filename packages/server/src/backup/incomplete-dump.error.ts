type IncompleteDumpErrorArgs = {
  readonly path: string;
};

export class IncompleteDumpError extends Error {
  public readonly path: string;

  public constructor({ path }: IncompleteDumpErrorArgs) {
    super(
      `${path} does not end with the pg_dump completion line, so it is not a whole dump.`,
    );
    this.name = 'IncompleteDumpError';
    this.path = path;
  }
}
