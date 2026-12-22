import { describe, expect, it } from 'vite-plus/test';

import type { Actor } from './db.types.ts';

import { assertActor } from './assert-actor.util.ts';

const REFUSAL = new RangeError(
  'actor must have a kind of user, visitor, script or system and a non-empty id, and a user must have a uuid id.',
);

describe('assertActor', () => {
  it.each<Actor>([
    { id: '0198c0de-0000-7000-8000-000000000001', kind: 'user' },
    { id: 'anonymous-42', kind: 'visitor' },
    { id: 'nightly-import', kind: 'script' },
    { id: 'migrations', kind: 'system' },
  ])('accepts a $kind actor with the id "$id"', (actor) => {
    expect(() => assertActor({ actor })).not.toThrow();
  });

  it.each([
    {
      actor: { id: 'nightly-import', kind: 'user' },
      name: 'a user whose id is not a uuid',
    },
    { actor: { id: '', kind: 'user' }, name: 'a user with an empty id' },
    { actor: { id: 'x', kind: 'admin' }, name: 'an unknown kind' },
    { actor: { id: undefined, kind: 'script' }, name: 'a script with no id' },
    {
      actor: { id: '', kind: 'system' },
      name: 'a system actor with an empty id',
    },
    { actor: { id: 42, kind: 'visitor' }, name: 'an id that is not text' },
  ])('refuses $name', ({ actor }) => {
    expect(() => assertActor({ actor: actor as unknown as Actor })).toThrow(
      REFUSAL,
    );
  });
});
