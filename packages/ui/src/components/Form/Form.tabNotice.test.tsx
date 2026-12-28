// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { Form } from './Form.component';

type Values = { readonly bio: string; readonly name: string };

const WARNING = 'Not translated yet.';

const EditPage = () => (
  <Form<Values>
    fields={[
      {
        tabs: [
          {
            fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
            label: 'Profile',
          },
          {
            fields: [{ accessor: 'bio', label: 'Bio', type: 'text' }],
            label: 'About',
            notice: <p>{WARNING}</p>,
          },
          { fields: [], label: 'History', notice: <p>No changes yet.</p> },
          { fields: [], label: 'Empty' },
        ],
        type: 'tab',
      },
    ]}
    mode='edit'
  />
);

const Stub = createRoutesStub([{ Component: EditPage, path: '/' }]);

const readPanels = () =>
  screen
    .getAllByRole('tabpanel', { hidden: true })
    .map((panel) => [...(panel.firstElementChild?.children ?? [])]);

afterEach(cleanup);

describe('the notice of a Form tab', () => {
  it('comes first in its own panel, before the fields, also while the tab is closed', () => {
    render(<Stub />);

    const [profile, about] = readPanels();
    const notice = screen.getByText(WARNING);

    expect(profile).toHaveLength(1);
    expect(about).toHaveLength(2);
    expect(about?.[0]).toBe(notice);
    expect(about?.[1]?.contains(screen.getByLabelText('Bio'))).toBe(true);
  });

  it('leaves no empty list behind in a tab without fields', () => {
    render(<Stub />);

    const [history, empty] = readPanels().slice(2);

    expect(history?.map(({ textContent }) => textContent)).toEqual([
      'No changes yet.',
    ]);
    expect(empty).toEqual([]);
  });

  it('is in the server markup', () => {
    expect(renderToString(<Stub />)).toContain(WARNING);
  });
});
