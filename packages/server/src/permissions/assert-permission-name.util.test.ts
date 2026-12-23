import { describe, expect, it } from 'vite-plus/test';

import { assertPermissionName } from './assert-permission-name.util.ts';

describe('assertPermissionName', () => {
  it.each(['read', 'notes', 'project_notes', 'read_own', 'v2', 'a1_b2_c3'])(
    'accepts the snake_case name %s',
    (name) => {
      expect(() => {
        assertPermissionName({ name, part: 'resource' });
      }).not.toThrow();
    },
  );

  it.each([
    '',
    'Notes',
    'projectNotes',
    'project-notes',
    '_notes',
    'notes_',
    'project__notes',
    '2fa',
    'notes ',
    'read notes',
    'notes\nread',
  ])('refuses %j', (name) => {
    expect(() => {
      assertPermissionName({ name, part: 'action' });
    }).toThrow(
      new RangeError(
        `The action "${name}" must be snake_case: lowercase letters and digits, words joined by one underscore, starting with a letter.`,
      ),
    );
  });

  it('names the part it refuses', () => {
    expect(() => {
      assertPermissionName({ name: 'Notes', part: 'resource' });
    }).toThrow('The resource "Notes" must be snake_case');
  });
});
