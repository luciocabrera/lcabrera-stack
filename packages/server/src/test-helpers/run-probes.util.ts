import type { TransactionClient } from '../db/db.types.ts';
import type { Probe, ProbeResult } from './test-helpers.types.ts';

import { isProbeHeld } from './is-probe-held.util.ts';
import { probeStatement } from './probe-statement.util.ts';
import { toProbeFailure } from './to-probe-failure.util.ts';

type RunProbesArgs = {
  readonly probes: readonly Probe[];
  readonly tx: TransactionClient;
};

export const runProbes = async ({ probes, tx }: RunProbesArgs) => {
  const results: ProbeResult[] = [];

  for (const probe of probes) {
    results.push({ outcome: await probeStatement({ probe, tx }), probe });
  }

  return results
    .filter(
      ({ outcome, probe }) => !isProbeHeld({ expect: probe.expect, outcome }),
    )
    .map((result) => toProbeFailure(result));
};
