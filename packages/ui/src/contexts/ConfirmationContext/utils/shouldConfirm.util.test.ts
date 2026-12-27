import { describe, expect, it } from 'vite-plus/test';

import type {
  ConfirmationKinds,
  ConfirmationSetting,
} from '../ConfirmationContext.types';

import { shouldConfirm } from './shouldConfirm.util';

type Case = {
  readonly expected: boolean;
  readonly kind: ConfirmationKinds;
  readonly name: string;
  readonly setting: ConfirmationSetting;
};

const ALL_OFF = { everyday: false, message: false };

const CASES: readonly Case[] = [
  { expected: true, kind: 'always', name: 'always, all off', setting: ALL_OFF },
  {
    expected: true,
    kind: 'always',
    name: 'always, switched off by an untyped setting',
    setting: { always: false } as ConfirmationSetting,
  },
  { expected: false, kind: 'message', name: 'a kind off', setting: ALL_OFF },
  {
    expected: true,
    kind: 'message',
    name: 'a kind on, another off',
    setting: { everyday: false, message: true },
  },
  {
    expected: true,
    kind: 'message',
    name: 'a kind missing from the setting',
    setting: { everyday: false },
  },
  {
    expected: true,
    kind: ['everyday', 'message'],
    name: 'several kinds, one on',
    setting: { everyday: false, message: true },
  },
  {
    expected: false,
    kind: ['everyday', 'message'],
    name: 'several kinds, all off',
    setting: ALL_OFF,
  },
  {
    expected: true,
    kind: ['everyday', 'always'],
    name: 'several kinds with always, all off',
    setting: ALL_OFF,
  },
  { expected: false, kind: [], name: 'no kind', setting: {} },
];

describe('shouldConfirm', () => {
  it.each(CASES)('$name: $expected', ({ expected, kind, setting }) => {
    expect(shouldConfirm({ kind, setting })).toBe(expected);
  });
});
