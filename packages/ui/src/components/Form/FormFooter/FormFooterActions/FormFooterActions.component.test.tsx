// @vitest-environment jsdom

import type { ComponentType } from 'react';

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { Form } from '#ui/components/Form/Form.component';
import { formFooterVars } from '#ui/components/Form/FormBody/formFooter.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { styles } from './FormFooterActions.stylex';

type ReadDeclarationArgs = {
  readonly condition?: string;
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

const WHERE_FIELDS_CLIP =
  '@supports (animation-timeline: view()) and (container-type: scroll-state)';

const readDeclaration = ({
  condition,
  element,
  property,
}: ReadDeclarationArgs) =>
  readStylexDeclaration({
    className: element.className,
    condition,
    property,
    rules,
  });

const renderStickyFooter = () => {
  const footer = renderFooter(PlainForm);
  const sticky = footer.parentElement;

  if (sticky === null) throw new Error('No element around the footer');

  return { footer, sticky };
};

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

  it('sticks to the block-end edge of the nearest scroll container while the form pins it, where the fields can be clipped above it', () => {
    const { sticky } = renderStickyFooter();

    expect(
      ['bottom', 'flex-shrink'].map((property) =>
        readDeclaration({ element: sticky, property }),
      ),
    ).toEqual(['0', '0']);
    expect(
      readDeclaration({
        condition: WHERE_FIELDS_CLIP,
        element: sticky,
        property: 'position',
      }),
    ).toBe(formFooterVars.position);
  });

  it('stays in the flow where the fields cannot be clipped above it', () => {
    const { sticky } = renderStickyFooter();

    expect(
      readDeclaration({ element: sticky, property: 'position' }),
    ).toBeUndefined();
  });

  it('sits directly in the form, so the form is the range it sticks within', () => {
    const { sticky } = renderStickyFooter();

    expect(sticky.parentElement?.tagName).toBe('FORM');
  });

  it('paints no background of its own, so the surface under the form shows through it', () => {
    const { footer, sticky } = renderStickyFooter();

    expect(
      [footer, sticky].flatMap((element) =>
        [undefined, WHERE_FIELDS_CLIP].map((condition) =>
          readDeclaration({
            condition,
            element,
            property: 'background-color',
          }),
        ),
      ),
    ).toEqual([undefined, undefined, undefined, undefined]);
  });
});
