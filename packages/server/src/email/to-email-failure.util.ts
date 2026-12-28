import type { EmailFailure, EmailFailureReason } from './email.types.ts';

import { EMAIL_FAILURES } from './email.constants.ts';

type ToEmailFailureArgs = {
  readonly detail?: string;
  readonly reason: EmailFailureReason;
};

export const toEmailFailure = ({
  detail,
  reason,
}: ToEmailFailureArgs): EmailFailure => {
  const { status, text } = EMAIL_FAILURES[reason];

  return {
    message: detail === undefined ? text : `${text} ${detail}`,
    reason,
    status,
  };
};
