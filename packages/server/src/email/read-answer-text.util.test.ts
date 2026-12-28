import { describe, expect, it } from 'vite-plus/test';

import { readAnswerText } from './read-answer-text.util.ts';

describe('readAnswerText', () => {
  it('reads a text field', () => {
    expect(readAnswerText({ body: { id: 'a' }, field: 'id' })).toBe('a');
  });

  it.each([undefined, JSON.parse('null'), 'id', [], {}, { id: 1 }, { id: '' }])(
    'finds none in %j',
    (body: unknown) => {
      expect(readAnswerText({ body, field: 'id' })).toBeUndefined();
    },
  );
});
