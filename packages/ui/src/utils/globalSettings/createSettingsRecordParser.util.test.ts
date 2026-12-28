import { describe, expect, it } from 'vite-plus/test';

import { createSettingsRecordParser } from './createSettingsRecordParser.util';

const parse = createSettingsRecordParser(
  (value): value is 'yes' => value === 'yes',
);

describe('createSettingsRecordParser', () => {
  it.each([[undefined], ['yes'], [1], [['yes']]])(
    'reads nothing from %j',
    (value) => {
      expect(parse(value)).toBeUndefined();
    },
  );

  it('keeps the entries the guard accepts and drops the others', () => {
    expect(parse({ first: 'yes', second: 'no', third: 1 })).toStrictEqual({
      first: 'yes',
    });
  });
});
