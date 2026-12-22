import type { ConnectionVariables } from './backup.types.ts';

type ToPostgresEnvArgs = {
  readonly env: Readonly<Record<string, string | undefined>>;
  readonly variables: ConnectionVariables;
};

const POSTGRES_VARIABLES = [
  ['database', 'PGDATABASE'],
  ['host', 'PGHOST'],
  ['password', 'PGPASSWORD'],
  ['port', 'PGPORT'],
  ['user', 'PGUSER'],
] as const;

export const toPostgresEnv = ({ env, variables }: ToPostgresEnvArgs) =>
  Object.fromEntries(
    POSTGRES_VARIABLES.filter(([key]) => variables[key] !== undefined).map(
      ([key, target]) => {
        const variable = String(variables[key]);
        const value = env[variable];

        if (value === undefined || value === '') {
          throw new Error(
            `Set ${variable}: the backup reads the connection's ${key} from it.`,
          );
        }

        return [target, value];
      },
    ),
  );
