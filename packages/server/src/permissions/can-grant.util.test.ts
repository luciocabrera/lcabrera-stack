import { describe, expect, it } from 'vite-plus/test';

import type { PermissionSet } from './permissions.types.ts';

import { canGrant } from './can-grant.util.ts';

type ToGranterArgs = {
  readonly isOwner: boolean;
  readonly keys?: readonly string[];
};

const toGranter = ({ isOwner, keys = [] }: ToGranterArgs) =>
  Object.assign(new Set(keys), { isOwner }) satisfies PermissionSet;

const editor = toGranter({
  isOwner: false,
  keys: ['read_notes', 'update_notes'],
});

describe('canGrant', () => {
  it.each([
    {
      expected: true,
      granter: editor,
      grants: 'a key it holds',
      isSystemRole: false,
      permissions: ['update_notes'],
    },
    {
      expected: true,
      granter: editor,
      grants: 'a role whose every key it holds',
      isSystemRole: false,
      permissions: ['read_notes', 'update_notes'],
    },
    {
      expected: true,
      granter: editor,
      grants: 'a role with no key',
      isSystemRole: false,
      permissions: [],
    },
    {
      expected: false,
      granter: editor,
      grants: 'a role holding one key it lacks',
      isSystemRole: false,
      permissions: ['read_notes', 'delete_notes'],
    },
    {
      expected: false,
      granter: editor,
      grants: 'a key it lacks',
      isSystemRole: false,
      permissions: ['delete_notes'],
    },
    {
      expected: false,
      granter: toGranter({
        isOwner: false,
        keys: ['delete_notes', 'read_notes'],
      }),
      grants: 'the system role, holding every key there is',
      isSystemRole: true,
      permissions: [],
    },
    {
      expected: true,
      granter: toGranter({ isOwner: true }),
      grants: 'the system role, as an owner',
      isSystemRole: true,
      permissions: [],
    },
    {
      expected: true,
      granter: toGranter({ isOwner: true }),
      grants: 'a role holding a key its set lacks, as an owner',
      isSystemRole: false,
      permissions: ['archive_notes'],
    },
  ])(
    'answers $expected for a granter giving $grants',
    ({ expected, granter, isSystemRole, permissions }) => {
      expect(canGrant({ granter, isSystemRole, permissions })).toBe(expected);
    },
  );
});
