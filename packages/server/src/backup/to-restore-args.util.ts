import { toSchemaResetArgs } from './to-schema-reset-args.util.ts';

export const toRestoreArgs = (schemas: readonly string[]) => [
  '--no-password',
  '--no-psqlrc',
  '--quiet',
  '--single-transaction',
  '--set=ON_ERROR_STOP=1',
  ...schemas.flatMap((schema) => toSchemaResetArgs(schema)),
  '--file=-',
];
