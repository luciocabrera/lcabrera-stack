import { describe, expect, expectTypeOf, it } from 'vite-plus/test';

import type {
  Permission,
  PermissionDeclaration,
  PermissionOf,
} from './permissions.types.ts';

import { definePermissions } from './define-permissions.util.ts';

const PERMISSIONS = definePermissions({
  invoices: ['create', 'read'],
  project_notes: ['read', 'update'],
});

type Key = PermissionOf<typeof PERMISSIONS>;

describe('definePermissions', () => {
  it('makes one action_resource key per pair, keeping both parts', () => {
    expect(PERMISSIONS).toEqual([
      { action: 'create', key: 'create_invoices', resource: 'invoices' },
      { action: 'read', key: 'read_invoices', resource: 'invoices' },
      { action: 'read', key: 'read_project_notes', resource: 'project_notes' },
      {
        action: 'update',
        key: 'update_project_notes',
        resource: 'project_notes',
      },
    ]);
  });

  it('types the keys as the union of the declared pairs', () => {
    expectTypeOf<Key>().toEqualTypeOf<
      | 'create_invoices'
      | 'read_invoices'
      | 'read_project_notes'
      | 'update_project_notes'
    >();
    expectTypeOf(PERMISSIONS).toEqualTypeOf<readonly Permission<Key>[]>();
  });

  it('does not compile a mistyped key', () => {
    expectTypeOf<'read_invoice'>().not.toExtend<Key>();
    expectTypeOf<'read_project_note'>().not.toExtend<Key>();
    expectTypeOf<'update_invoices'>().not.toExtend<Key>();
    expectTypeOf<'invoices_read'>().not.toExtend<Key>();
    expectTypeOf<string>().not.toExtend<Key>();
  });

  it('declares nothing for a resource with no actions', () => {
    expect(definePermissions({ invoices: [] })).toEqual([]);
  });

  it('refuses a resource that is not snake_case before it reads its actions', () => {
    expect(() => definePermissions({ projectNotes: ['Read'] })).toThrow(
      'The resource "projectNotes" must be snake_case',
    );
  });

  it('refuses an action that is not snake_case', () => {
    expect(() => definePermissions({ notes: ['read', 'Update'] })).toThrow(
      'The action "Update" must be snake_case',
    );
  });

  it.each<{
    readonly declaration: PermissionDeclaration;
    readonly key: string;
  }>([
    {
      declaration: { notes: ['read_own'], own_notes: ['read'] },
      key: 'read_own_notes',
    },
    { declaration: { notes: ['read', 'read'] }, key: 'read_notes' },
  ])('refuses two pairs that make $key', ({ declaration, key }) => {
    expect(() => definePermissions(declaration)).toThrow(
      new RangeError(
        `The key "${key}" is declared twice; each action and resource must make a key no other pair makes.`,
      ),
    );
  });
});
