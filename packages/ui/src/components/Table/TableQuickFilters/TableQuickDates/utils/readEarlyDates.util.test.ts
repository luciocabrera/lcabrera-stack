// @vitest-environment jsdom

import { describe, expect, it } from 'vite-plus/test';

import { readEarlyDates } from './readEarlyDates.util';

type CreateDatesArgs = {
  readonly from: string;
  readonly isPartial?: boolean;
  readonly to: string;
};

const createDates = ({ from, isPartial = false, to }: CreateDatesArgs) => {
  const box = document.createElement('div');
  const inputs = [from, to].map((value) => {
    const input = document.createElement('input');
    input.value = value;

    return input;
  });

  box.append(...inputs);
  Object.defineProperty(inputs[1], 'validity', {
    value: { badInput: isPartial },
  });

  return box;
};

describe('readEarlyDates', () => {
  it.each([
    { from: '2026-05-01', text: '2026-05-01/2026-06-30', to: '2026-06-30' },
    { from: '', text: '/2026-06-30', to: '2026-06-30' },
    { from: '', text: '', to: '' },
  ])('reads "$text" from the two boxes', ({ from, text, to }) => {
    expect(readEarlyDates(createDates({ from, to }))).toBe(text);
  });

  it('reads two open ends where there are no boxes', () => {
    expect(readEarlyDates(document.createElement('div'))).toBe('');
  });

  it('reads nothing while a date is half typed', () => {
    expect(
      readEarlyDates(createDates({ from: '0202-05-01', to: '' })),
    ).toBeUndefined();
    expect(
      readEarlyDates(
        createDates({ from: '2026-05-01', isPartial: true, to: '' }),
      ),
    ).toBeUndefined();
  });
});
