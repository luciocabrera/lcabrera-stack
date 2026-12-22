import { describe, expect, it } from 'vite-plus/test';

import {
  readEnvConfig,
  readGroupStatementTimeoutMs,
  readPivotMaxDistinct,
  readTenantKey,
} from './env.schema.ts';

const credentials = {
  DB_HOST: 'localhost',
  DB_NAME: 'car_sales_db',
  DB_PASSWORD: 'root',
  DB_PORT: '5434',
  DB_USER: 'root',
};

describe('readEnvConfig', () => {
  it('boots an environment that predates the tuning keys, with bounded defaults', () => {
    expect(readEnvConfig({ env: credentials })).toEqual({
      ...credentials,
      DB_CONNECTION_TIMEOUT_MS: 10_000,
      DB_GROUP_STATEMENT_TIMEOUT_MS: 10_000,
      DB_IDLE_TIMEOUT_MS: 10_000,
      DB_PIVOT_MAX_DISTINCT: 1024,
      DB_POOL_MAX: 10,
      DB_PORT: 5434,
      DB_STATEMENT_TIMEOUT_MS: 30_000,
    });
  });

  it('coerces each tuning key from its string environment value', () => {
    const config = readEnvConfig({
      env: {
        ...credentials,
        DB_CONNECTION_TIMEOUT_MS: '2000',
        DB_GROUP_STATEMENT_TIMEOUT_MS: '3000',
        DB_IDLE_TIMEOUT_MS: '5000',
        DB_PIVOT_MAX_DISTINCT: '64',
        DB_POOL_MAX: '25',
        DB_STATEMENT_TIMEOUT_MS: '15000',
      },
    });

    expect(config.DB_CONNECTION_TIMEOUT_MS).toBe(2000);
    expect(config.DB_GROUP_STATEMENT_TIMEOUT_MS).toBe(3000);
    expect(config.DB_IDLE_TIMEOUT_MS).toBe(5000);
    expect(config.DB_POOL_MAX).toBe(25);
    expect(config.DB_PIVOT_MAX_DISTINCT).toBe(64);
    expect(config.DB_STATEMENT_TIMEOUT_MS).toBe(15_000);
  });

  it('rejects a non-positive tuning value rather than silently disabling the bound', () => {
    expect(() =>
      readEnvConfig({ env: { ...credentials, DB_POOL_MAX: '0' } }),
    ).toThrow(
      expect.objectContaining({
        issues: [expect.objectContaining({ path: ['DB_POOL_MAX'] })],
      }),
    );
    expect(() =>
      readEnvConfig({ env: { ...credentials, DB_STATEMENT_TIMEOUT_MS: '-1' } }),
    ).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ path: ['DB_STATEMENT_TIMEOUT_MS'] }),
        ],
      }),
    );
  });

  it('still requires every credential key', () => {
    expect(() => readEnvConfig({ env: { DB_HOST: 'localhost' } })).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ path: ['DB_NAME'] }),
          expect.objectContaining({ path: ['DB_PASSWORD'] }),
          expect.objectContaining({ path: ['DB_PORT'] }),
          expect.objectContaining({ path: ['DB_USER'] }),
        ],
      }),
    );
  });
});

describe('readGroupStatementTimeoutMs', () => {
  it('defaults below the pool-wide ceiling, so a loader can still render', () => {
    const config = readEnvConfig({ env: credentials });

    expect(readGroupStatementTimeoutMs({ env: {} })).toBe(10_000);
    expect(readGroupStatementTimeoutMs({ env: {} })).toBeLessThan(
      config.DB_STATEMENT_TIMEOUT_MS,
    );
  });

  it('reads the key without requiring a single credential', () => {
    expect(
      readGroupStatementTimeoutMs({
        env: { DB_GROUP_STATEMENT_TIMEOUT_MS: '250' },
      }),
    ).toBe(250);
  });

  it('rejects a non-positive value rather than disabling the bound', () => {
    expect(() =>
      readGroupStatementTimeoutMs({
        env: { DB_GROUP_STATEMENT_TIMEOUT_MS: '0' },
      }),
    ).toThrow(
      expect.objectContaining({
        issues: [
          expect.objectContaining({ path: ['DB_GROUP_STATEMENT_TIMEOUT_MS'] }),
        ],
      }),
    );
  });
});

describe('readPivotMaxDistinct', () => {
  it('defaults without requiring credentials', () => {
    expect(readPivotMaxDistinct({ env: {} })).toBe(1024);
  });

  it('reads the key from the environment', () => {
    expect(readPivotMaxDistinct({ env: { DB_PIVOT_MAX_DISTINCT: '48' } })).toBe(
      48,
    );
  });

  it('rejects a non-positive value rather than disabling the bound', () => {
    expect(() =>
      readPivotMaxDistinct({ env: { DB_PIVOT_MAX_DISTINCT: '0' } }),
    ).toThrow(
      expect.objectContaining({
        issues: [expect.objectContaining({ path: ['DB_PIVOT_MAX_DISTINCT'] })],
      }),
    );
  });
});

describe('readTenantKey', () => {
  it('reads the key without requiring a single credential', () => {
    expect(readTenantKey({ env: { TENANT_KEY: 'acme' } })).toBe('acme');
  });

  it('trims the key', () => {
    expect(readTenantKey({ env: { TENANT_KEY: '  acme\n' } })).toBe('acme');
  });

  it.each([
    { env: {}, name: 'unset' },
    { env: { TENANT_KEY: '' }, name: 'empty' },
    { env: { TENANT_KEY: ' '.repeat(3) }, name: 'blank' },
  ])(
    'fails with a message that names the variable when it is $name',
    ({ env }) => {
      expect(() => readTenantKey({ env })).toThrow(
        new Error(
          'TENANT_KEY must name the tenant this process serves, and it is unset or empty.',
        ),
      );
    },
  );

  it('is not a precondition of the pool configuration', () => {
    expect(
      readEnvConfig({ env: { ...credentials, TENANT_KEY: '' } }),
    ).not.toHaveProperty('TENANT_KEY');
  });
});
