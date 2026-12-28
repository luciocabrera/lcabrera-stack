/**
 * The provider names a wrong key, an unverified sender and a bad message all
 * `validation_error`. The status tells the sender apart. A wrong key and an unreadable
 * sender share their status with a bad message, so only the start of the text does.
 */

import type { EmailFailureReason } from './email.types.ts';

type ToValidationReasonArgs = {
  readonly httpStatus: number;
  readonly message: string | undefined;
};

export const toValidationReason = ({
  httpStatus,
  message,
}: ToValidationReasonArgs): EmailFailureReason | undefined => {
  if (message?.startsWith('API key is invalid') === true) {
    return 'key-rejected';
  }
  if (
    httpStatus === 403 ||
    message?.startsWith('Invalid `from` field') === true
  ) {
    return 'sender-rejected';
  }

  return undefined;
};
