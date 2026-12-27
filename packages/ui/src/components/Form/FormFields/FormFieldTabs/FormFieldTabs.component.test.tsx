// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { TabFieldNode } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { FormFieldsRendererContext } from '#ui/components/Form/FormFields/contexts/FormFieldsRendererContext/FormFieldsRendererContext.context';
import { FormFieldsList } from '#ui/components/Form/FormFields/FormFieldsList/FormFieldsList.component';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { FormFieldTabs } from './FormFieldTabs.component';
import { styles } from './FormFieldTabs.stylex';

afterEach(() => {
  cleanup();
});

type Values = { readonly bio: string; readonly name: string };

const renderTabs = (field: TabFieldNode<Values>) => {
  return render(
    <FormProvider<Values> cancelTo='/' fields={[field]} mode='create'>
      <FormFieldsRendererContext
        value={(nested) => <FormFieldsList fields={nested} />}
      >
        <FormFieldTabs<Values> field={field} />
      </FormFieldsRendererContext>
    </FormProvider>,
  );
};

const buildField = (): TabFieldNode<Values> => ({
  tabs: [
    {
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Profile',
    },
    {
      fields: [{ accessor: 'bio', label: 'Bio', type: 'textarea' }],
      label: 'About',
    },
  ],
  type: 'tab',
});

describe('FormFieldTabs', () => {
  it('insets every tab panel so a focused field ring is not clipped', () => {
    renderTabs(buildField());

    expect(
      screen.getAllByRole('tabpanel', { hidden: true }).map(
        (panel) =>
          panel.firstElementChild !== null &&
          hasStylexStyle({
            element: panel.firstElementChild,
            style: styles.panel,
          }),
      ),
    ).toEqual([true, true]);
  });

  it('renders a tab header for every tab', () => {
    renderTabs(buildField());

    expect(screen.getByRole('tab', { name: 'Profile' })).not.toBeNull();
    expect(screen.getByRole('tab', { name: 'About' })).not.toBeNull();
  });

  it('does not name the tabs of a form as settings tabs', () => {
    renderTabs(buildField());

    expect(screen.getByRole('tablist').getAttribute('aria-label')).toBe(
      'Sections',
    );
  });

  it('renders each tab panel content', () => {
    renderTabs(buildField());

    expect(screen.getByLabelText('Name', { exact: false })).not.toBeNull();
    expect(screen.getByLabelText('Bio', { exact: false })).not.toBeNull();
  });
});
