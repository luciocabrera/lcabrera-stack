import { REASONS_BY_ERROR_NAME, REASONS_BY_STATUS } from './email.constants.ts';
import { readAnswerText } from './read-answer-text.util.ts';
import { toEmailFailure } from './to-email-failure.util.ts';
import { toValidationReason } from './to-validation-reason.util.ts';

const VALIDATION_ERROR = 'validation_error';

type ToAnswerFailureArgs = {
  readonly body: unknown;
  readonly httpStatus: number;
};

export const toAnswerFailure = ({ body, httpStatus }: ToAnswerFailureArgs) => {
  const message = readAnswerText({ body, field: 'message' });
  const name = readAnswerText({ body, field: 'name' });
  const isValidationError = name === VALIDATION_ERROR;
  const namedReason = isValidationError
    ? toValidationReason({ httpStatus, message })
    : REASONS_BY_ERROR_NAME.get(name);
  const statusReason =
    httpStatus >= 500
      ? 'provider-unavailable'
      : REASONS_BY_STATUS.get(httpStatus);
  const isKnownName = isValidationError || REASONS_BY_ERROR_NAME.has(name);
  const knownName = isKnownName ? ` ${name}` : '';

  return toEmailFailure({
    detail: `Resend answered ${httpStatus}${knownName}.`,
    reason: namedReason ?? statusReason ?? 'unexpected-answer',
  });
};
