// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';

import type { FieldNode, FormMode } from './Form.types';

import { Form } from './Form.component';

const NO_BREAK_SPACE = '\u{A0}';

type Values = {
  readonly placedOn: string;
  readonly quantity: number;
  readonly total: number;
};

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'placedOn', label: 'Placed on', type: 'date' },
  { accessor: 'quantity', label: 'Quantity', type: 'number' },
  { accessor: 'total', currency: 'USD', label: 'Total', type: 'currency' },
];

const VALUES: Values = {
  placedOn: '2026-03-21T12:00:00',
  quantity: 12_345.5,
  total: 12_345.5,
};

type RenderFormArgs = {
  readonly locale?: string;
  readonly mode: FormMode;
};

const renderForm = ({ locale, mode }: RenderFormArgs) => {
  const router = createMemoryRouter([
    {
      element: (
        <TranslationsProvider locale={locale}>
          <Form<Values>
            cancelTo='/list'
            fields={FIELDS}
            initialValues={VALUES}
            mode={mode}
          />
        </TranslationsProvider>
      ),
      path: '/',
    },
  ]);

  render(<RouterProvider router={router} />);
};

afterEach(cleanup);

describe('Form in the locale of the app', () => {
  it.each([
    {
      expected: ['Mar 21, 2026', '12,345.5', '$ 12,345.50'],
      locale: undefined,
    },
    {
      expected: ['21 mar 2026', '12.345,5', `12.345,50${NO_BREAK_SPACE}US$`],
      locale: 'es',
    },
    {
      expected: [
        '21 mars 2026',
        `12${NO_BREAK_SPACE}345,5`,
        `12${NO_BREAK_SPACE}345,50${NO_BREAK_SPACE}US$`,
      ],
      locale: 'sv',
    },
  ])('writes its values in $locale in view mode', ({ expected, locale }) => {
    renderForm({ locale, mode: 'view' });

    expect(
      FIELDS.map(
        (field) =>
          'label' in field &&
          screen.getByText(String(field.label)).nextElementSibling?.textContent,
      ),
    ).toStrictEqual(expected);
  });

  it.each([
    { expected: '$', locale: undefined },
    { expected: 'US$', locale: 'es' },
  ])(
    'writes the currency symbol of $locale in edit mode',
    ({ expected, locale }) => {
      renderForm({ locale, mode: 'edit' });

      expect(screen.getByText(expected)).toBeDefined();
    },
  );
});
