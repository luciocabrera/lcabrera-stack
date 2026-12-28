import type { EmailFailure, EmailFailureReason } from './email.types.ts';

import { FAILURE_STATUSES, FAILURE_TEXTS } from './email.constants.ts';

type ToEmailFailureArgs = {
  readonly detail?: string;
  readonly reason: EmailFailureReason;
};

export const toEmailFailure = ({
  detail,
  reason,
}: ToEmailFailureArgs): EmailFailure => {
  const text = FAILURE_TEXTS[reason];

  return {
    message: detail === undefined ? text : `${text} ${detail}`,
    reason,
    status: FAILURE_STATUSES[reason],
  };
};
