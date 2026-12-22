import { describe, expect, it } from 'vite-plus/test';

import { selectExpiredBackups } from './select-expired-backups.util.ts';

const NAMES = [
  '2026-12-20T00-00-00-000Z',
  '2026-12-18T00-00-00-000Z',
  'notes',
  '2026-12-19T00-00-00-000Z',
  '2026-12-17T00-00-00-000Z',
];

const now = new Date('2026-12-20T12:00:00.000Z');

describe('selectExpiredBackups', () => {
  it('keeps every backup without a retention', () => {
    expect(
      selectExpiredBackups({
        names: NAMES,
        now,
        protectedNames: [],
        retention: undefined,
      }),
    ).toEqual([]);
  });

  it('keeps the newest count and answers the rest oldest first', () => {
    expect(
      selectExpiredBackups({
        names: NAMES,
        now,
        protectedNames: [],
        retention: { count: 2 },
      }),
    ).toEqual(['2026-12-17T00-00-00-000Z', '2026-12-18T00-00-00-000Z']);
  });

  it('removes nothing while there are no more backups than the count', () => {
    expect(
      selectExpiredBackups({
        names: NAMES,
        now,
        protectedNames: [],
        retention: { count: 4 },
      }),
    ).toEqual([]);
    expect(
      selectExpiredBackups({
        names: NAMES,
        now,
        protectedNames: [],
        retention: { count: 10 },
      }),
    ).toEqual([]);
  });

  it('removes the backups older than the age, oldest first', () => {
    expect(
      selectExpiredBackups({
        names: NAMES,
        now,
        protectedNames: [],
        retention: { maxAgeDays: 1.5 },
      }),
    ).toEqual(['2026-12-17T00-00-00-000Z', '2026-12-18T00-00-00-000Z']);
  });

  it('keeps a backup exactly as old as the age', () => {
    expect(
      selectExpiredBackups({
        names: NAMES,
        now: new Date('2026-12-19T00:00:00.000Z'),
        protectedNames: [],
        retention: { maxAgeDays: 1 },
      }),
    ).toEqual(['2026-12-17T00-00-00-000Z']);
  });

  it('never answers a protected name', () => {
    expect(
      selectExpiredBackups({
        names: NAMES,
        now,
        protectedNames: ['2026-12-17T00-00-00-000Z'],
        retention: { count: 1 },
      }),
    ).toEqual(['2026-12-18T00-00-00-000Z', '2026-12-19T00-00-00-000Z']);
    expect(
      selectExpiredBackups({
        names: NAMES,
        now,
        protectedNames: ['2026-12-18T00-00-00-000Z'],
        retention: { maxAgeDays: 1 },
      }),
    ).toEqual(['2026-12-17T00-00-00-000Z', '2026-12-19T00-00-00-000Z']);
  });
});
