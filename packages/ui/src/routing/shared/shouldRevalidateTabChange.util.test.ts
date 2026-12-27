import type { ShouldRevalidateFunctionArgs } from 'react-router';

import { describe, expect, it } from 'vite-plus/test';

import { shouldRevalidateTabChange } from './shouldRevalidateTabChange.util';

type DecideArgs = Partial<
  Omit<ShouldRevalidateFunctionArgs, 'currentUrl' | 'nextUrl'>
> & {
  readonly from: string;
  readonly to: string;
};

const decide = ({ from, to, ...args }: DecideArgs) =>
  shouldRevalidateTabChange({
    currentParams: {},
    currentUrl: new URL(from, 'https://example.com'),
    defaultShouldRevalidate: true,
    nextParams: {},
    nextUrl: new URL(to, 'https://example.com'),
    searchParam: 'tab',
    ...args,
  });

describe('shouldRevalidateTabChange', () => {
  it.each([
    { from: '/page', name: 'adds the parameter', to: '/page?tab=b' },
    { from: '/page?tab=b', name: 'removes it', to: '/page' },
    { from: '/page?tab=b', name: 'changes it', to: '/page?tab=c' },
    {
      from: '/page?tab=b&tab=c',
      name: 'puts one value where there were two',
      to: '/page?tab=bc',
    },
    {
      from: '/page?q=1&tab=b#notes',
      name: 'keeps the other parameters and the hash',
      to: '/page?q=1&tab=c#notes',
    },
    {
      from: '/page?q=a%20b',
      name: 'spells another parameter differently',
      to: '/page?q=a+b&tab=c',
    },
  ])('skips a navigation that $name', ({ from, to }) => {
    expect(decide({ from, to })).toBe(false);
  });

  it.each([
    { from: '/page?tab=b', name: 'the same URL', to: '/page?tab=b' },
    { from: '/page', name: 'the same URL without it', to: '/page' },
    { from: '/page?tab=b', name: 'another pathname', to: '/other?tab=c' },
    {
      from: '/page?q=1&tab=b',
      name: 'another parameter as well',
      to: '/page?q=2&tab=c',
    },
    {
      from: '/page?q=1&tab=b',
      name: 'another parameter alone',
      to: '/page?q=2&tab=b',
    },
    {
      from: '/page?tab=b#one',
      name: 'the hash as well',
      to: '/page?tab=c#two',
    },
  ])('defers for $name', ({ from, to }) => {
    expect([
      decide({ defaultShouldRevalidate: true, from, to }),
      decide({ defaultShouldRevalidate: false, from, to }),
    ]).toStrictEqual([true, false]);
  });

  it.each(['GET', 'POST'] as const)(
    'defers for a %s form submission',
    (formMethod) => {
      const args = { formMethod, from: '/page', to: '/page?tab=b' };

      expect([
        decide({ ...args, defaultShouldRevalidate: true }),
        decide({ ...args, defaultShouldRevalidate: false }),
      ]).toStrictEqual([true, false]);
    },
  );
});
