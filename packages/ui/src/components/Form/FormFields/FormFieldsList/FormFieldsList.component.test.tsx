// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { FormFieldsList } from './FormFieldsList.component';
import { styles } from './FormFieldsList.stylex';

afterEach(() => {
  cleanup();
});

type FindByStyleArgs = {
  readonly container: HTMLElement;
  readonly style: stylex.StyleXStyles;
};

type ReadDeclarationArgs = {
  readonly element: Element;
  readonly property: string;
};

type Values = { readonly city: string; readonly name: string };

const NESTED_FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
  {
    fields: [{ accessor: 'city', label: 'City', type: 'text' }],
    label: 'Address',
    type: 'group',
  },
];

const TABBED_FIELDS: readonly FieldNode<Values>[] = [
  {
    tabs: [
      {
        fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
        label: 'Details',
      },
    ],
    type: 'tab',
  },
];

const SOURCES = import.meta.glob<string>('./FormFieldsList.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/Form/FormFields/FormFieldsList/FormFieldsList.stylex.ts',
    source: SOURCES['./FormFieldsList.stylex.ts'] ?? '',
  },
]);

const PADDINGS = ['padding-bottom', 'padding-top', 'padding-inline'] as const;

const readDeclaration = ({ element, property }: ReadDeclarationArgs) =>
  readStylexDeclaration({ className: element.className, property, rules });

const findByStyle = ({ container, style }: FindByStyleArgs) => {
  const expected = (stylex.props(style).className ?? '')
    .split(' ')
    .filter(Boolean);

  return [...container.querySelectorAll('div')].filter((element) =>
    expected.every((className) => element.classList.contains(className)),
  );
};

const renderList = (fields: readonly FieldNode<Values>[]) =>
  render(
    <FormProvider<Values> cancelTo='/' fields={fields} mode='create'>
      <FormFieldsList<Values> fields={fields} />
    </FormProvider>,
  );

describe('FormFieldsList', () => {
  it('scrolls at the outermost list and no other', () => {
    const { container } = renderList(NESTED_FIELDS);

    expect(
      findByStyle({ container, style: styles.stack }).length,
    ).toBeGreaterThan(1);

    expect(findByStyle({ container, style: styles.scroll })).toHaveLength(1);
  });

  it('yields the scroll boundary to a lone tab node', () => {
    const { container } = renderList(TABBED_FIELDS);

    expect(findByStyle({ container, style: styles.scroll })).toHaveLength(0);

    expect(findByStyle({ container, style: styles.region })).toHaveLength(1);
  });

  it('spaces the root list from the footer and insets it for a focus ring', () => {
    const { container } = renderList(NESTED_FIELDS);
    const [root = container] = findByStyle({ container, style: styles.scroll });

    expect(
      PADDINGS.map((property) => readDeclaration({ element: root, property })),
    ).toEqual([spacing.md, spacing.xxs, spacing.xxs]);
  });

  it('reserves the scroll bar gutter on the inline end edge only', () => {
    const { container } = renderList(NESTED_FIELDS);
    const [root = container] = findByStyle({ container, style: styles.scroll });

    expect(
      readDeclaration({ element: root, property: 'scrollbar-gutter' }),
    ).toBe('stable');
  });

  it('puts the focus-ring inset outside the host content edge', () => {
    const { container } = renderList(NESTED_FIELDS);
    const [root = container] = findByStyle({ container, style: styles.scroll });
    const inset = readDeclaration({
      element: root,
      property: 'padding-inline',
    });

    expect(inset).toBe(spacing.xxs);

    expect(readDeclaration({ element: root, property: 'margin-inline' })).toBe(
      `calc(-1 * ${inset ?? ''})`,
    );
  });

  it('keeps nested lists free of the root inset', () => {
    const { container } = renderList(NESTED_FIELDS);
    const regions = findByStyle({ container, style: styles.region });
    const nested = findByStyle({ container, style: styles.stack }).filter(
      (element) => !regions.includes(element),
    );

    expect(nested.length).toBeGreaterThan(0);

    expect(
      nested
        .flatMap((element) =>
          PADDINGS.map((property) => readDeclaration({ element, property })),
        )
        .filter((value) => value !== undefined),
    ).toEqual([]);
  });

  it('still spaces a lone tab node from the footer', () => {
    const { container } = renderList(TABBED_FIELDS);
    const [root = container] = findByStyle({ container, style: styles.region });

    expect(readDeclaration({ element: root, property: 'padding-bottom' })).toBe(
      spacing.md,
    );
  });
});
