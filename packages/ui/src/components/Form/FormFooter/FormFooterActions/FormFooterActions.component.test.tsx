// @vitest-environment jsdom

import type { ComponentType } from 'react';

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { Form } from '#ui/components/Form/Form.component';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { styles } from './FormFooterActions.stylex';

type ReadDeclarationArgs = {
  readonly element: Element;
  readonly property: string;
};

type Values = { readonly city: string; readonly name: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const TABBED_FIELDS: readonly FieldNode<Values>[] = [
  {
    tabs: [
      {
        fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
        label: 'Details',
      },
      {
        fields: [{ accessor: 'city', label: 'City', type: 'text' }],
        label: 'Address',
      },
    ],
    type: 'tab',
  },
];

const MODULES = [
  'components/Form/FormFooter/FormFooterActions/FormFooterActions.stylex.ts',
  'components/Tabs/TabsContent/TabsContent.stylex.ts',
] as const;

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/Form/FormFooter/FormFooterActions/FormFooterActions.stylex.ts',
    '/src/components/Tabs/TabsContent/TabsContent.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const readSource = (path: string) => {
  const source = SOURCES[`/src/${path}`];

  if (source === undefined) throw new Error(`No module at ${path}`);

  return source;
};

const rules = await compileStylexRules(
  MODULES.map((path) => ({ path, source: readSource(path) })),
);

const FOOTER_VARIANTS = [
  stylex.props(styles.footer),
  stylex.props(styles.footer, styles.tabbed),
].map(({ className = '' }) => className.split(' ').filter(Boolean));

const PlainForm = () => (
  <Form<Values> cancelTo='/' fields={FIELDS} mode='create' />
);

const TabbedForm = () => (
  <Form<Values> cancelTo='/' fields={TABBED_FIELDS} mode='create' />
);

const renderFooter = (Component: ComponentType) => {
  const Stub = createRoutesStub([{ Component, path: '/' }]);
  const { container } = render(<Stub />);
  const footer = [...container.querySelectorAll('div')].find((element) =>
    FOOTER_VARIANTS.some((classNames) =>
      classNames.every((className) => element.classList.contains(className)),
    ),
  );

  if (footer === undefined) throw new Error('No footer rendered');

  return footer;
};

const readDeclaration = ({ element, property }: ReadDeclarationArgs) =>
  readStylexDeclaration({ className: element.className, property, rules });

afterEach(cleanup);

describe('FormFooterActions', () => {
  it('starts its first button on the edge the fields start on', () => {
    expect(
      readDeclaration({
        element: renderFooter(PlainForm),
        property: 'padding-inline',
      }),
    ).toBe('0');
  });

  it('sets no padding shorthand that would inset the buttons again', () => {
    expect(
      readDeclaration({
        element: renderFooter(PlainForm),
        property: 'padding',
      }),
    ).toBeUndefined();
  });

  it('keeps its block padding above and below the buttons', () => {
    expect(
      readDeclaration({
        element: renderFooter(PlainForm),
        property: 'padding-block',
      }),
    ).toBe(spacing.sm);
  });

  it('takes the tab panel inset when the tabs own the fields edge', () => {
    const footer = renderFooter(TabbedForm);
    const inset = readDeclaration({
      element: footer,
      property: 'padding-inline',
    });

    expect(inset).toBe(spacing.sm);

    expect(
      readDeclaration({
        element: screen.getByRole('tabpanel'),
        property: 'padding-inline',
      }),
    ).toBe(inset);
  });
});
