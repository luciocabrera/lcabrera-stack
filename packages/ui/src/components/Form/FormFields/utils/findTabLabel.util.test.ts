import { describe, expect, it } from 'vite-plus/test';

import type { TabFieldNode } from '#ui/components/Form/Form.types';

import { findTabLabel } from './findTabLabel.util';

type Values = { readonly bio: string; readonly name: string };

const field: TabFieldNode<Values> = {
  tabs: [
    {
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Profile',
    },
    {
      fields: [
        {
          fields: [{ accessor: 'bio', label: 'Bio', type: 'textarea' }],
          type: 'group',
        },
      ],
      label: 'About',
    },
  ],
  type: 'tab',
};

describe('findTabLabel', () => {
  it('finds the tab that holds the field, at any depth', () => {
    expect(findTabLabel({ accessor: 'name', field })).toBe('Profile');
    expect(findTabLabel({ accessor: 'bio', field })).toBe('About');
  });

  it('finds nothing for a field outside the tabs or no field', () => {
    expect(findTabLabel({ accessor: 'email', field })).toBeUndefined();
    expect(findTabLabel({ accessor: undefined, field })).toBeUndefined();
  });
});
