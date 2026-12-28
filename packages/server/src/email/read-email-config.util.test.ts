import { describe, expect, it } from 'vite-plus/test';

import { readEmailConfig } from './read-email-config.util.ts';

const KEY = 're_test_key';
const FROM = 'Acme <hello@acme.example>';

describe('readEmailConfig', () => {
  it('answers a ready config, without the spaces around the values', () => {
    expect(
      readEmailConfig({
        env: { EMAIL_FROM: ` ${FROM}\n`, RESEND_API_KEY: `${KEY}\n` },
      }),
    ).toEqual({ config: { apiKey: KEY, from: FROM }, status: 'ready' });
  });

  it('takes a sender without a name', () => {
    expect(
      readEmailConfig({
        env: { EMAIL_FROM: 'hello@acme.example', RESEND_API_KEY: KEY },
      }).status,
    ).toBe('ready');
  });

  it.each([{}, { EMAIL_FROM: '', RESEND_API_KEY: '  ' }])(
    'names everything that is missing in %j',
    (env) => {
      expect(readEmailConfig({ env })).toEqual({
        problems: [
          { reason: 'missing', variable: 'RESEND_API_KEY' },
          { reason: 'missing', variable: 'EMAIL_FROM' },
        ],
        status: 'incomplete',
      });
    },
  );

  it('names a malformed value and never repeats it', () => {
    const setup = readEmailConfig({
      env: {
        EMAIL_FROM: 'Private <private@acme.example>\nBcc: x@acme.example',
        RESEND_API_KEY: 'not-a-key-secret',
      },
    });

    expect(setup).toEqual({
      problems: [
        { reason: 'malformed', variable: 'RESEND_API_KEY' },
        { reason: 'malformed', variable: 'EMAIL_FROM' },
      ],
      status: 'incomplete',
    });
    expect(JSON.stringify(setup)).not.toMatch(/secret|private/i);
  });
});
