import { toEmailSetup } from './to-email-setup.util.ts';

type ReadEmailConfigArgs = {
  /** `process.env`, or any object with `RESEND_API_KEY` and `EMAIL_FROM`. */
  readonly env: Readonly<Record<string, string | undefined>>;
};

export const readEmailConfig = ({ env }: ReadEmailConfigArgs) =>
  toEmailSetup({
    apiKey: env.RESEND_API_KEY?.trim() ?? '',
    from: env.EMAIL_FROM?.trim() ?? '',
  });
