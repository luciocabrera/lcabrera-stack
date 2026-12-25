import type { TransactionClient } from '../db/db.types.ts';

export type Probe = {
  readonly action: string;
  readonly expect: ProbeExpectation;
  readonly failure: string;
  readonly role: string;
  readonly tenantId?: string;
  readonly text: string;
  readonly values: readonly unknown[];
};

export type ProbeExpectation = 'none' | 'refusal' | 'some';

export type ProbeOutcome = {
  readonly code: string | undefined;
  readonly rowCount: number;
};

export type ProbeResult = {
  readonly outcome: ProbeOutcome;
  readonly probe: Probe;
};

export type RouteAnswer = {
  readonly path: string;
  readonly status: number;
};

export type TenantSeed = (args: {
  readonly tenantId: string;
  readonly tx: TransactionClient;
}) => Promise<unknown>;
