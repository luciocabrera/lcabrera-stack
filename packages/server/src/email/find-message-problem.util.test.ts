import { describe, expect, it } from 'vite-plus/test';

import { findMessageProblem } from './find-message-problem.util.ts';

const MESSAGE = {
  idempotencyKey: 'welcome/1',
  subject: 'Welcome',
  to: 'person@acme.example',
};

describe('findMessageProblem', () => {
  it('finds nothing wrong with a plain message', () => {
    expect(findMessageProblem(MESSAGE)).toBeUndefined();
    expect(
      findMessageProblem({ ...MESSAGE, replyTo: 'Desk <desk@acme.example>' }),
    ).toBeUndefined();
  });

  it.each([
    {
      change: { to: 'person@acme.example\nBcc: x@acme.example' },
      reason: 'recipient-malformed',
    },
    { change: { to: '' }, reason: 'recipient-malformed' },
    {
      change: { replyTo: 'desk@acme.example\r\nX: 1' },
      reason: 'reply-to-malformed',
    },
    {
      change: { subject: 'Welcome\nBcc: x@acme.example' },
      reason: 'subject-malformed',
    },
    {
      change: { subject: 'Welcome\rBcc: x@acme.example' },
      reason: 'subject-malformed',
    },
    {
      change: { idempotencyKey: 'welcome/1\n' },
      reason: 'idempotency-key-malformed',
    },
    {
      change: { idempotencyKey: 'welcome\r\nX: 1' },
      reason: 'idempotency-key-malformed',
    },
  ] as const)('names what is wrong with $change', ({ change, reason }) => {
    expect(findMessageProblem({ ...MESSAGE, ...change })).toBe(reason);
  });

  it.each(['', ' ', 'key ', ' key', 'ké', '🔑', 'k'.repeat(257)])(
    'refuses the idempotency key %j',
    (idempotencyKey) => {
      expect(findMessageProblem({ ...MESSAGE, idempotencyKey })).toBe(
        'idempotency-key-malformed',
      );
    },
  );

  it.each(['k', 'order 12', 'k'.repeat(256)])(
    'takes the idempotency key %j',
    (idempotencyKey) => {
      expect(
        findMessageProblem({ ...MESSAGE, idempotencyKey }),
      ).toBeUndefined();
    },
  );
});
