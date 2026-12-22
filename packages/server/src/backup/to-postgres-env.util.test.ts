import { describe, expect, it } from 'vite-plus/test';

import { toPostgresEnv } from './to-postgres-env.util.ts';

describe('toPostgresEnv', () => {
  it('reads each named variable into the one Postgres programs read', () => {
    expect(
      toPostgresEnv({
        env: {
          APP_DB: 'shop',
          APP_HOST: 'db.internal',
          APP_PASSWORD: 's3cret',
          APP_PORT: '5433',
          APP_USER: 'shop_owner',
          OTHER: 'ignored',
        },
        variables: {
          database: 'APP_DB',
          host: 'APP_HOST',
          password: 'APP_PASSWORD',
          port: 'APP_PORT',
          user: 'APP_USER',
        },
      }),
    ).toEqual({
      PGDATABASE: 'shop',
      PGHOST: 'db.internal',
      PGPASSWORD: 's3cret',
      PGPORT: '5433',
      PGUSER: 'shop_owner',
    });
  });

  it('sets only the variables that are named', () => {
    expect(
      toPostgresEnv({
        env: { APP_DB: 'shop', APP_USER: 'u' },
        variables: { database: 'APP_DB', user: 'APP_USER' },
      }),
    ).toEqual({ PGDATABASE: 'shop', PGUSER: 'u' });
  });

  it.each([{}, { APP_DB: '' }])(
    'refuses a named variable that is unset or empty: %j',
    (env) => {
      expect(() =>
        toPostgresEnv({ env, variables: { database: 'APP_DB' } }),
      ).toThrow(
        new Error(
          "Set APP_DB: the backup reads the connection's database from it.",
        ),
      );
    },
  );

  it('names the variable of the key it could not read', () => {
    expect(() =>
      toPostgresEnv({
        env: { APP_DB: 'shop' },
        variables: { database: 'APP_DB', password: 'APP_PASSWORD' },
      }),
    ).toThrow(
      new Error(
        "Set APP_PASSWORD: the backup reads the connection's password from it.",
      ),
    );
  });
});
