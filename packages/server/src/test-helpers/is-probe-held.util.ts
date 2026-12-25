import type { ProbeExpectation, ProbeOutcome } from './test-helpers.types.ts';

import { SQLSTATE_INSUFFICIENT_PRIVILEGE } from './test-helpers.constants.ts';

type IsProbeHeldArgs = {
  readonly expect: ProbeExpectation;
  readonly outcome: ProbeOutcome;
};

export const isProbeHeld = ({ expect, outcome }: IsProbeHeldArgs) => {
  const { code, rowCount } = outcome;

  if (expect === 'refusal') {
    return code === SQLSTATE_INSUFFICIENT_PRIVILEGE;
  }

  if (expect === 'some') {
    return code === undefined && rowCount !== 0;
  }

  return (
    code === SQLSTATE_INSUFFICIENT_PRIVILEGE ||
    (code === undefined && rowCount === 0)
  );
};
