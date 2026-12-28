import type {
  EmailConfig,
  EmailSetup,
  EmailSetupProblem,
} from './email.types.ts';

import { isMailbox } from './is-mailbox.util.ts';

const API_KEY = /^re_[!-~]+$/;

export const toEmailSetup = (config: EmailConfig): EmailSetup => {
  const { apiKey, from } = config;
  const checks = [
    {
      isValid: API_KEY.test(apiKey),
      value: apiKey,
      variable: 'RESEND_API_KEY',
    },
    { isValid: isMailbox(from), value: from, variable: 'EMAIL_FROM' },
  ] as const;
  const problems = checks
    .filter(({ isValid }) => !isValid)
    .map(({ value, variable }): EmailSetupProblem => ({
      reason: value === '' ? 'missing' : 'malformed',
      variable,
    }));

  return problems.length === 0
    ? { config, status: 'ready' }
    : { problems, status: 'incomplete' };
};
