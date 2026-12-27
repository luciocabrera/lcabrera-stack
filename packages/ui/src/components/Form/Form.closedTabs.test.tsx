// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { useLayoutEffect } from 'react';
import { createRoutesStub } from 'react-router';
import { afterEach, expect, it, vi } from 'vite-plus/test';

import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { FieldNode } from './Form.types';

import { Form } from './Form.component';

type Values = {
  readonly city: string;
  readonly name: string;
  readonly notes: string;
};

const VALUES: Values = {
  city: 'London',
  name: 'Ada Lovelace',
  notes: 'Leave at the door.',
};

const FIELDS: readonly FieldNode<Values>[] = [
  {
    tabs: [
      {
        fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
        label: 'Person',
      },
      {
        fields: [
          {
            tabs: [
              {
                fields: [{ accessor: 'city', label: 'City', type: 'text' }],
                label: 'Main',
              },
              {
                fields: [
                  { accessor: 'notes', label: 'Notes', type: 'textarea' },
                ],
                label: 'More',
              },
            ],
            type: 'tab',
          },
        ],
        label: 'Address',
      },
    ],
    type: 'tab',
  },
];

const readPosted = (container: HTMLElement) => {
  const form = container.querySelector('form');

  if (!form) throw new Error('No form is rendered.');

  const { city, name, notes } = Object.fromEntries(new FormData(form));

  return { city, name, notes };
};

const onFirstCommit = vi.fn<(posted: ReturnType<typeof readPosted>) => void>();

const EditPage = () => {
  useLayoutEffect(() => {
    onFirstCommit(readPosted(document.body));
  }, []);

  return (
    <Form<Values>
      fields={FIELDS}
      initialValues={VALUES}
      mode='edit'
      submitLabel='Save'
    />
  );
};

const Stub = createRoutesStub([{ Component: EditPage, path: '/' }]);

const readVisibleFields = () =>
  screen.getAllByRole('textbox').map((field) => field.getAttribute('name'));

afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  document.body.replaceChildren();
});

it('has the fields of its closed tabs in the server markup, out of sight', () => {
  const container = renderServerMarkup(<Stub />);

  expect(readPosted(container)).toEqual(VALUES);
  expect(readVisibleFields()).toEqual(['name']);
});

it('keeps them through hydration, without a mismatch', async () => {
  const container = renderServerMarkup(<Stub />);
  const { onRecoverableError, unmount } = await hydrateServerMarkup({
    container,
    tree: <Stub />,
  });

  expect(onRecoverableError).not.toHaveBeenCalled();
  expect(readPosted(container)).toEqual(VALUES);
  expect(readVisibleFields()).toEqual(['name']);
  unmount();
});

it('has them in its first commit on a page opened in the browser', () => {
  render(<Stub />);

  expect(onFirstCommit.mock.calls[0]).toEqual([VALUES]);
  expect(readVisibleFields()).toEqual(['name']);
});
