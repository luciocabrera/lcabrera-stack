import type { EmailResult, SendEmailArgs } from './email.types.ts';

import { assertWholeNumber } from '../rate-limit/assert-whole-number.util.ts';
import { DEFAULT_TIMEOUT_MS, MAX_TIMEOUT_MS } from './email.constants.ts';
import { findMessageProblem } from './find-message-problem.util.ts';
import { postEmail } from './postEmail.service.ts';
import { readAnswerText } from './read-answer-text.util.ts';
import { toAnswerFailure } from './to-answer-failure.util.ts';
import { toEmailFailure } from './to-email-failure.util.ts';
import { toEmailSetup } from './to-email-setup.util.ts';

export const sendEmail = async ({
  fetch = globalThis.fetch,
  html,
  idempotencyKey,
  replyTo,
  setup,
  subject,
  text,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  to,
}: SendEmailArgs): Promise<EmailResult> => {
  assertWholeNumber({
    max: MAX_TIMEOUT_MS,
    name: 'timeoutMs',
    value: timeoutMs,
  });

  const problem = findMessageProblem({ idempotencyKey, replyTo, subject, to });

  if (problem !== undefined) return toEmailFailure({ reason: problem });

  const checked = setup.status === 'ready' ? toEmailSetup(setup.config) : setup;

  if (checked.status === 'incomplete') {
    return toEmailFailure({
      detail: checked.problems
        .map(({ reason, variable }) => `${variable} is ${reason}.`)
        .join(' '),
      reason: 'setup-incomplete',
    });
  }

  const { apiKey, from } = checked.config;
  const answer = await postEmail({
    apiKey,
    content: { from, html, reply_to: replyTo, subject, text, to },
    fetch,
    idempotencyKey,
    timeoutMs,
  });

  if (answer.status !== 'answered') {
    return toEmailFailure({ reason: answer.status });
  }

  return answer.isAccepted
    ? { id: readAnswerText({ body: answer.body, field: 'id' }), status: 'sent' }
    : toAnswerFailure(answer);
};
