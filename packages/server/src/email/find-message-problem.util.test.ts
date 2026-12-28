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
      name: 'a line break in the recipient',
      reason: 'recipient-malformed',
    },
    {
      change: { to: '' },
      name: 'an empty recipient',
      reason: 'recipient-malformed',
    },
    {
      change: { replyTo: 'desk@acme.example\r\nX: 1' },
      name: 'a line break in the reply address',
      reason: 'reply-to-malformed',
    },
    {
      change: { subject: 'Welcome\nBcc: x@acme.example' },
      name: 'an LF in the subject',
      reason: 'subject-malformed',
    },
    {
      change: { subject: 'Welcome\rBcc: x@acme.example' },
      name: 'a CR in the subject',
      reason: 'subject-malformed',
    },
    {
      change: { idempotencyKey: 'welcome/1\n' },
      name: 'a line break after the key',
      reason: 'idempotency-key-malformed',
    },
    {
      change: { idempotencyKey: 'welcome\r\nX: 1' },
      name: 'a line break in the key',
      reason: 'idempotency-key-malformed',
    },
  ] as const)('refuses $name', ({ change, reason }) => {
    expect(findMessageProblem({ ...MESSAGE, ...change })).toBe(reason);
  });

  it.each([
    { idempotencyKey: '', name: 'an empty key' },
    { idempotencyKey: ' ', name: 'a key of one space' },
    { idempotencyKey: 'key ', name: 'a key that ends in a space' },
    { idempotencyKey: ' key', name: 'a key that starts with a space' },
    { idempotencyKey: 'clé', name: 'a key with an accent' },
    { idempotencyKey: 'k'.repeat(257), name: 'a key that is too long' },
  ])('refuses $name', ({ idempotencyKey }) => {
    expect(findMessageProblem({ ...MESSAGE, idempotencyKey })).toBe(
      'idempotency-key-malformed',
    );
  });

  it.each([
    { idempotencyKey: 'k', name: 'a key of one character' },
    { idempotencyKey: 'order 12', name: 'a key with a space inside' },
    { idempotencyKey: 'k'.repeat(256), name: 'the longest key' },
  ])('takes $name', ({ idempotencyKey }) => {
    expect(findMessageProblem({ ...MESSAGE, idempotencyKey })).toBeUndefined();
  });
});
