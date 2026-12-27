import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { describe, expect, it } from 'vite-plus/test';

import { shouldRevalidateTabChange } from './shouldRevalidateTabChange.util';

type DecideArgs = Partial<Pick<ShouldRevalidateFunctionArgs, 'formMethod'>> & {
  readonly from: string;
  readonly to: string;
};

const PAGE = 'https://example.com/page';

const decide = ({ from, to, ...args }: DecideArgs) =>
  [true, false].map((defaultShouldRevalidate) =>
    shouldRevalidateTabChange({
      currentParams: {},
      currentUrl: new URL(from, PAGE),
      defaultShouldRevalidate,
      nextParams: {},
      nextUrl: new URL(to, PAGE),
      searchParam: 'tab',
      ...args,
    }),
  );

const SKIPS = [false, false];
const DEFERS = [true, false];

const CASES = (
  [
    ['skips adding the parameter', '', '?tab=b', SKIPS],
    ['skips removing it', '?tab=b', '', SKIPS],
    ['skips changing it', '?tab=b', '?tab=c', SKIPS],
    ['skips one value in place of two', '?tab=b&tab=c', '?tab=bc', SKIPS],
    ['skips beside others and a hash', '?q=1&tab=b#n', '?q=1&tab=c#n', SKIPS],
    ['skips when the hash goes too', '?tab=b#one', '?tab=c', SKIPS],
    ['skips a respelled parameter', '?q=a%20b', '?q=a+b&tab=c', SKIPS],
    ['defers for the same URL', '?tab=b', '?tab=b', DEFERS],
    ['defers for the same URL without it', '', '', DEFERS],
    ['defers for another pathname', '?tab=b', '/other?tab=c', DEFERS],
    ['defers for another parameter too', '?q=1&tab=b', '?q=2&tab=c', DEFERS],
    ['defers for only another one', '?q=1&tab=b', '?q=2&tab=b', DEFERS],
    ['defers for only the hash', '?tab=b#one', '?tab=b#two', DEFERS],
    ['defers for only a removed hash', '?tab=b#one', '?tab=b', DEFERS],
  ] as const
).map(([name, from, to, expected]) => ({ expected, from, name, to }));

describe('shouldRevalidateTabChange', () => {
  it.each(CASES)('$name', ({ expected, from, to }) => {
    expect(decide({ from, to })).toStrictEqual(expected);
  });

  it.each(['GET', 'POST'] as const)(
    'defers for a %s form submission',
    (formMethod) => {
      expect(decide({ formMethod, from: '', to: '?tab=b' })).toStrictEqual(
        DEFERS,
      );
    },
  );
});
