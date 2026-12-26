import type { ProbeResult } from './test-helpers.types.ts';

import { SQLSTATE_INSUFFICIENT_PRIVILEGE } from './test-helpers.constants.ts';

export const toProbeFailure = ({ outcome, probe }: ProbeResult) => {
  if (outcome.code === undefined) {
    return probe.failure;
  }

  const instead =
    probe.expect === 'refusal'
      ? `, not with the policy's ${SQLSTATE_INSUFFICIENT_PRIVILEGE}`
      : '';

  return `${probe.action} failed with ${outcome.code}${instead}`;
};
