import { describe, expect, it } from 'vite-plus/test';

import { toEmailSetup } from './to-email-setup.util.ts';

const FROM = 'hello@acme.example';

describe('toEmailSetup', () => {
  it('is ready with a key and a sender', () => {
    const config = { apiKey: 're_a-B_1', from: FROM };

    expect(toEmailSetup(config)).toEqual({ config, status: 'ready' });
  });

  it.each(['re_', 'xre_a', 'sk_test', 're_a b', 're_a\nb', 're_é'])(
    'refuses the key %j',
    (apiKey) => {
      expect(toEmailSetup({ apiKey, from: FROM })).toEqual({
        problems: [{ reason: 'malformed', variable: 'RESEND_API_KEY' }],
        status: 'incomplete',
      });
    },
  );
});
