import type { EmailFailureReason, SendEmailArgs } from './email.types.ts';

import { LINE_BREAK } from './email.constants.ts';
import { isMailbox } from './is-mailbox.util.ts';

const IDEMPOTENCY_KEY = /^[ -~]{1,256}$/;

type FindMessageProblemArgs = Pick<
  SendEmailArgs,
  'idempotencyKey' | 'replyTo' | 'subject' | 'to'
>;

export const findMessageProblem = ({
  idempotencyKey,
  replyTo,
  subject,
  to,
}: FindMessageProblemArgs): EmailFailureReason | undefined => {
  const isKeyValid =
    IDEMPOTENCY_KEY.test(idempotencyKey) &&
    idempotencyKey === idempotencyKey.trim();

  if (!isKeyValid) return 'idempotency-key-malformed';
  if (!isMailbox(to)) return 'recipient-malformed';
  if (replyTo !== undefined && !isMailbox(replyTo)) return 'reply-to-malformed';
  if (LINE_BREAK.test(subject)) return 'subject-malformed';

  return undefined;
};
