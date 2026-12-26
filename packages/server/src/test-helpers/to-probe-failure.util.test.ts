import { describe, expect, it } from 'vite-plus/test';

import type { Probe } from './test-helpers.types.ts';

import { toProbeFailure } from './to-probe-failure.util.ts';

const probe = {
  action: '"app"."notes": an insert',
  expect: 'none',
  failure: '"app"."notes": an insert reached rows',
  role: 'app_user',
  text: 'INSERT INTO "app"."notes" DEFAULT VALUES',
  values: [],
} satisfies Probe;

describe('toProbeFailure', () => {
  it('states the failure when the statement ran', () => {
    expect(
      toProbeFailure({ outcome: { code: undefined, rowCount: 2 }, probe }),
    ).toBe('"app"."notes": an insert reached rows');
  });

  it('names the error code when the statement failed', () => {
    expect(
      toProbeFailure({ outcome: { code: '22P02', rowCount: 0 }, probe }),
    ).toBe('"app"."notes": an insert failed with 22P02');
  });

  it('says the policy did not refuse a statement it had to refuse', () => {
    expect(
      toProbeFailure({
        outcome: { code: '23502', rowCount: 0 },
        probe: { ...probe, expect: 'refusal' },
      }),
    ).toBe(
      `"app"."notes": an insert failed with 23502, not with the policy's 42501`,
    );
  });

  it('states the failure of a refusal that never came', () => {
    expect(
      toProbeFailure({
        outcome: { code: undefined, rowCount: 1 },
        probe: { ...probe, expect: 'refusal' },
      }),
    ).toBe('"app"."notes": an insert reached rows');
  });
});
