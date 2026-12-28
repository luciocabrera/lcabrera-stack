// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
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

const toTree = (field: TabFieldNode<Values>) => (
  <FormProvider<Values> cancelTo='/' fields={[field]} mode='create'>
    <FormFieldsRendererContext
      value={(nested) => <FormFieldsList fields={nested} />}
    >
      <FormFieldTabs<Values> field={field} />
    </FormFieldsRendererContext>
  </FormProvider>
);

const renderTabs = (field: TabFieldNode<Values>) => render(toTree(field));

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

  it('draws a notice first in its own panel, open or closed, on the server too', () => {
    const [profile, about] = buildField().tabs;

    if (!profile || !about) throw new Error('The field has two tabs.');

    const field: TabFieldNode<Values> = {
      tabs: [profile, { ...about, notice: <p>Not translated yet.</p> }],
      type: 'tab',
    };

    renderTabs(field);

    const [profilePanel, aboutPanel] = screen.getAllByRole('tabpanel', {
      hidden: true,
    });
    const notice = screen.getByText('Not translated yet.');

    expect(profilePanel?.contains(notice)).toBe(false);
    expect(aboutPanel?.firstElementChild?.firstElementChild).toBe(notice);
    expect(
      notice.nextElementSibling?.contains(screen.getByLabelText('Bio')),
    ).toBe(true);
    expect(renderToString(toTree(field))).toContain('Not translated yet.');
  });

  it.each([
    { children: 1, notice: <p>Nothing to fill in.</p>, what: 'a notice' },
    { children: 0, notice: undefined, what: 'no notice' },
  ])(
    'draws no empty list in a tab with $what and no fields',
    ({ children, notice }) => {
      renderTabs({
        tabs: [{ fields: [], label: 'Empty', notice }],
        type: 'tab',
      });

      expect(
        screen.getByRole('tabpanel').firstElementChild?.childElementCount,
      ).toBe(children);
    },
  );
});
