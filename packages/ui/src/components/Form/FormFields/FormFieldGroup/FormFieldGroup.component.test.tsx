// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { GroupFieldNode } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { FormFieldsRendererContext } from '#ui/components/Form/FormFields/contexts/FormFieldsRendererContext/FormFieldsRendererContext.context';
import { FormFieldsList } from '#ui/components/Form/FormFields/FormFieldsList/FormFieldsList.component';

import { FormFieldGroup } from './FormFieldGroup.component';

afterEach(() => {
  cleanup();
});

type Values = { readonly bio: string; readonly name: string };

const renderGroup = (field: GroupFieldNode<Values>) => {
  return render(
    <FormProvider<Values> cancelTo='/' fields={[field]} mode='create'>
      <FormFieldsRendererContext
        value={(nested) => <FormFieldsList fields={nested} />}
      >
        <FormFieldGroup<Values> field={field} />
      </FormFieldsRendererContext>
    </FormProvider>,
  );
};

describe('FormFieldGroup', () => {
  it('renders the group label when provided', () => {
    renderGroup({
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Personal details',
      type: 'group',
    });

    expect(screen.getByText('Personal details')).not.toBeNull();
  });

  it('omits the label element when no label is provided', () => {
    renderGroup({
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      type: 'group',
    });

    expect(screen.queryByText('Personal details')).toBeNull();
  });

  it('renders every nested field', () => {
    renderGroup({
      fields: [
        { accessor: 'name', label: 'Name', type: 'text' },
        { accessor: 'bio', label: 'Bio', type: 'textarea' },
      ],
      type: 'group',
    });

    expect(screen.getByLabelText('Name', { exact: false })).not.toBeNull();
    expect(screen.getByLabelText('Bio', { exact: false })).not.toBeNull();
  });

  it('does not render a toggle button for a non-collapsible group', () => {
    renderGroup({
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Personal details',
      type: 'group',
    });

    expect(screen.queryByRole('button')).toBeNull();
  });

  it('renders an expanded toggle button for a collapsible group', () => {
    renderGroup({
      collapsible: true,
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Audit',
      type: 'group',
    });

    const toggle = screen.getByRole('button', { name: 'Audit' });
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByLabelText('Name', { exact: false })).not.toBeNull();
  });

  it('starts collapsed when defaultCollapsed is set but keeps fields mounted', () => {
    renderGroup({
      collapsible: true,
      defaultCollapsed: true,
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Audit',
      type: 'group',
    });

    const toggle = screen.getByRole('button', { name: 'Audit' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');

    const bodyId = toggle.getAttribute('aria-controls') ?? '';
    expect(document.getElementById(bodyId)?.hidden).toBe(true);
    expect(screen.getByLabelText('Name', { exact: false })).not.toBeNull();
  });

  it('toggles collapse state when the header button is clicked', () => {
    renderGroup({
      collapsible: true,
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Audit',
      type: 'group',
    });

    const toggle = screen.getByRole('button', { name: 'Audit' });
    const bodyId = toggle.getAttribute('aria-controls') ?? '';

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(document.getElementById(bodyId)?.hidden).toBe(true);

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(document.getElementById(bodyId)?.hidden).toBe(false);
  });

  it('names the toggle of a collapsible group that has no label', () => {
    renderGroup({
      collapsible: true,
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      type: 'group',
    });

    expect(
      screen.getByRole('button', { name: 'Toggle section' }),
    ).toBeDefined();
  });

  it('leaves the toggle of a labelled group to its own label', () => {
    renderGroup({
      collapsible: true,
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Audit',
      type: 'group',
    });

    expect(screen.getByRole('button').getAttribute('aria-label')).toBeNull();
  });

  it('renders a description after the heading and before the first field', () => {
    renderGroup({
      description: 'Every photo shows in the gallery.',
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Photos',
      type: 'group',
    });

    const heading = screen.getByText('Photos');
    const description = screen.getByText('Every photo shows in the gallery.');
    const firstField = screen.getByLabelText('Name', { exact: false });

    expect(
      heading.compareDocumentPosition(description) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(
      description.compareDocumentPosition(firstField) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it('renders a description that is not text', () => {
    renderGroup({
      description: (
        <figure>
          <img alt='Where the photos appear' src='/sketch.svg' />
        </figure>
      ),
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Photos',
      type: 'group',
    });

    expect(screen.getByRole('figure')).not.toBeNull();
    expect(screen.getByAltText('Where the photos appear')).not.toBeNull();
  });

  it('points the group at its description through aria-describedby', () => {
    renderGroup({
      description: 'Every photo shows in the gallery.',
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Photos',
      type: 'group',
    });

    const group = screen.getByRole('group', {
      description: 'Every photo shows in the gallery.',
      name: 'Photos',
    });
    const descriptionId = group.getAttribute('aria-describedby') ?? '';

    expect(descriptionId).not.toBe('');
    expect(document.getElementById(descriptionId)?.textContent).toBe(
      'Every photo shows in the gallery.',
    );
  });

  it('names a collapsible group after the label on its toggle', () => {
    renderGroup({
      collapsible: true,
      description: 'Every photo shows in the gallery.',
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Photos',
      type: 'group',
    });

    expect(
      screen.getByRole('group', {
        description: 'Every photo shows in the gallery.',
        name: 'Photos',
      }),
    ).not.toBeNull();
  });

  it('describes a group that has no label', () => {
    renderGroup({
      description: 'Every photo shows in the gallery.',
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      type: 'group',
    });

    const group = screen.getByRole('group', {
      description: 'Every photo shows in the gallery.',
    });

    expect(group.hasAttribute('aria-labelledby')).toBe(false);
  });

  it('renders a group without a description as a plain card', () => {
    const { container } = renderGroup({
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Personal details',
      type: 'group',
    });

    const card = container.firstElementChild;

    expect(card?.hasAttribute('aria-describedby')).toBe(false);
    expect(card?.hasAttribute('aria-labelledby')).toBe(false);
    expect(card?.hasAttribute('role')).toBe(false);
    expect(screen.getByText('Personal details').hasAttribute('id')).toBe(false);
    expect(screen.queryByRole('group')).toBeNull();
    expect(
      card?.lastElementChild?.firstElementChild?.contains(
        screen.getByLabelText('Name', { exact: false }),
      ),
    ).toBe(true);
  });

  it('hides the description with the fields while the group is collapsed', () => {
    renderGroup({
      collapsible: true,
      defaultCollapsed: true,
      description: 'Every photo shows in the gallery.',
      fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
      label: 'Photos',
      type: 'group',
    });

    const toggle = screen.getByRole('button', { name: 'Photos' });
    const body = document.getElementById(
      toggle.getAttribute('aria-controls') ?? '',
    );
    const description = screen.getByText('Every photo shows in the gallery.');

    expect(body?.hidden).toBe(true);
    expect(body?.contains(description)).toBe(true);
    expect(
      screen.getByRole('group', {
        description: 'Every photo shows in the gallery.',
        name: 'Photos',
      }),
    ).toBeDefined();

    fireEvent.click(toggle);

    expect(body?.hidden).toBe(false);
    expect(body?.contains(description)).toBe(true);
  });
});
