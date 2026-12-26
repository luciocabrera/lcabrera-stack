import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TransactionClient } from '../db/db.types.ts';
import type { Probe, ProbeOutcome } from './test-helpers.types.ts';

import { probeStatement } from './probe-statement.util.ts';
import { runProbes } from './run-probes.util.ts';

vi.mock('./probe-statement.util.ts', () => ({ probeStatement: vi.fn() }));

const tx = { query: vi.fn() } as unknown as TransactionClient;

type ToProbeArgs = {
  readonly expect: Probe['expect'];
  readonly name: string;
};

const toProbe = ({ expect, name }: ToProbeArgs) =>
  ({
    action: `${name} ran`,
    expect,
    failure: `${name} broke`,
    role: 'app_user',
    text: `SELECT '${name}'`,
    values: [],
  }) satisfies Probe;

const OUTCOMES: Readonly<Record<string, ProbeOutcome>> = {
  "SELECT 'delete'": { code: '23503', rowCount: 0 },
  "SELECT 'insert'": { code: '42501', rowCount: 0 },
  "SELECT 'read'": { code: undefined, rowCount: 2 },
  "SELECT 'seed'": { code: undefined, rowCount: 0 },
  "SELECT 'update'": { code: undefined, rowCount: 0 },
};

beforeEach(() => {
  vi.mocked(probeStatement).mockReset();
});

describe('runProbes', () => {
  it('runs every probe in order on the transaction and states each one that does not hold', async () => {
    const order: string[] = [];
    vi.mocked(probeStatement).mockImplementation(
      async ({ probe, tx: given }) => {
        order.push(given === tx ? probe.text : 'elsewhere');

        return OUTCOMES[probe.text] ?? { code: 'missing', rowCount: 0 };
      },
    );

    await expect(
      runProbes({
        probes: [
          toProbe({ expect: 'none', name: 'read' }),
          toProbe({ expect: 'refusal', name: 'insert' }),
          toProbe({ expect: 'some', name: 'seed' }),
          toProbe({ expect: 'none', name: 'delete' }),
          toProbe({ expect: 'none', name: 'update' }),
        ],
        tx,
      }),
    ).resolves.toEqual([
      'read broke',
      'seed broke',
      'delete ran failed with 23503',
    ]);
    expect(order).toEqual([
      "SELECT 'read'",
      "SELECT 'insert'",
      "SELECT 'seed'",
      "SELECT 'delete'",
      "SELECT 'update'",
    ]);
  });

  it('runs each probe only after the one before it has finished', async () => {
    const events: string[] = [];
    vi.mocked(probeStatement).mockImplementation(async ({ probe }) => {
      events.push(`start ${probe.text}`);
      await Promise.resolve();
      events.push(`end ${probe.text}`);

      return { code: undefined, rowCount: 0 };
    });

    await runProbes({
      probes: [
        toProbe({ expect: 'none', name: 'a' }),
        toProbe({ expect: 'none', name: 'b' }),
      ],
      tx,
    });

    expect(events).toEqual([
      "start SELECT 'a'",
      "end SELECT 'a'",
      "start SELECT 'b'",
      "end SELECT 'b'",
    ]);
  });

  it('answers no failure for no probe', async () => {
    await expect(runProbes({ probes: [], tx })).resolves.toEqual([]);
    expect(probeStatement).not.toHaveBeenCalled();
  });
});
