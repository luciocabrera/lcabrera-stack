// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { Form } from '#ui/components/Form/Form.component';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

type Values = { readonly name: string; readonly person: string };

const getFields = (isRequired: boolean): readonly FieldNode<Values>[] => [
  { accessor: 'name', label: 'Name', type: 'text' },
  {
    accessor: 'person',
    clientValidation: { required: isRequired },
    label: 'Person',
    options: [
      { label: 'Whoever is free', value: '' },
      { label: 'Ana', value: 'ana' },
    ],
    type: 'select',
  },
];

const createTree = (isRequired: boolean) => {
  const form = <Form<Values> fields={getFields(isRequired)} mode='create' />;
  const Stub = createRoutesStub([{ Component: () => form, path: '/' }]);

  return <Stub />;
};

const readForm = () => {
  const data = new FormData(document.querySelector('form') as HTMLFormElement);

  return { name: data.getAll('name'), person: data.getAll('person') };
};

const unmounts: (() => void)[] = [];

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect() {}

      public observe() {}
    },
  );
});

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
  vi.unstubAllGlobals();
  cleanup();
  document.body.replaceChildren();
});

describe('SelectField with an empty value in a Form', () => {
  it('posts the empty value once from the served form and after early input is taken over', async () => {
    const tree = createTree(false);
    const container = renderServerMarkup(tree);

    expect(readForm()).toStrictEqual({ name: [''], person: [''] });
    expect(screen.getByText('Whoever is free')).toBeTruthy();

    screen.getByLabelText<HTMLInputElement>('Name').value = 'Ada';

    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });
    unmounts.push(unmount);

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(readForm()).toStrictEqual({ name: ['Ada'], person: [''] });

    const trigger = screen.getByRole('button', { name: 'Person' });
    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Ana' }));

    expect(readForm()).toStrictEqual({ name: ['Ada'], person: ['ana'] });

    fireEvent.click(trigger);
    fireEvent.click(screen.getByRole('option', { name: 'Whoever is free' }));

    expect(trigger.textContent).toBe('Whoever is free');
    expect(readForm()).toStrictEqual({ name: ['Ada'], person: [''] });
  });

  it('reports a required select with an empty value as empty', () => {
    render(createTree(true));

    fireEvent.click(screen.getByRole('button', { name: 'Accept' }));

    expect(screen.getByRole('alert').textContent).toBe('Person is required.');
  });
});
