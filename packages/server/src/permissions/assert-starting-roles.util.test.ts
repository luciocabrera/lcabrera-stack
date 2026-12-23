import { describe, expect, it } from 'vite-plus/test';

import { assertStartingRoles } from './assert-starting-roles.util.ts';

const role = (key: string) => ({ key, name: key, permissions: [] });

describe('assertStartingRoles', () => {
  it('accepts snake_case keys listed once, and no role at all', () => {
    expect(() => {
      assertStartingRoles([role('editor'), role('project_lead')]);
    }).not.toThrow();
    expect(() => {
      assertStartingRoles([]);
    }).not.toThrow();
  });

  it('refuses a key that is not snake_case', () => {
    expect(() => {
      assertStartingRoles([role('editor'), role('projectLead')]);
    }).toThrow(
      new RangeError(
        'The role "projectLead" must be snake_case: lowercase letters and digits, words joined by one underscore, starting with a letter.',
      ),
    );
  });

  it('refuses the owner, which every tenant gets as its system role', () => {
    expect(() => {
      assertStartingRoles([role('owner')]);
    }).toThrow(
      new RangeError(
        'The role "owner" is the system role every tenant gets, so it is not a starting role.',
      ),
    );
  });

  it('refuses a key listed twice', () => {
    expect(() => {
      assertStartingRoles([role('editor'), role('viewer'), role('editor')]);
    }).toThrow(new RangeError('The role "editor" is listed twice.'));
  });
});
