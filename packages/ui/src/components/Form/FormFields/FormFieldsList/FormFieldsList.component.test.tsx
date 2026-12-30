// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { formFooterVars } from '#ui/components/Form/FormBody/formFooter.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

import { FormFieldsList } from './FormFieldsList.component';
import { styles } from './FormFieldsList.stylex';

type Heights = {
  readonly clientHeight: number;
  readonly scrollHeight: number;
};

const stubLayout = ({ clientHeight, scrollHeight }: Heights) => {
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(
    clientHeight,
  );
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(
    scrollHeight,
  );

  return stubResizeObserver();
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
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

const ROOM_SOURCES = import.meta.glob<string>(
  '/src/design-system/tokens/scrollRoom.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules([
  {
    path: 'design-system/tokens/scrollRoom.stylex.ts',
    source:
      ROOM_SOURCES['/src/design-system/tokens/scrollRoom.stylex.ts'] ?? '',
  },
  {
    path: 'components/Form/FormFields/FormFieldsList/FormFieldsList.stylex.ts',
    source: SOURCES['./FormFieldsList.stylex.ts'] ?? '',
  },
]);

const PADDINGS = ['padding-bottom', 'padding-top', 'padding-inline'] as const;

const TIMELINE_PROPERTIES = [
  'animation-timeline',
  'animation-fill-mode',
  'animation-timing-function',
  'animation-name',
] as const;

const WHERE_FIELDS_CLIP =
  '@supports (animation-timeline: view()) and (container-type: scroll-state)';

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

  it('renders server markup that reserves no scroll bar gutter', () => {
    const container = renderServerMarkup(
      <FormProvider<Values> cancelTo='/' fields={NESTED_FIELDS} mode='create'>
        <FormFieldsList<Values> fields={NESTED_FIELDS} />
      </FormProvider>,
    );
    const [root = container] = findByStyle({ container, style: styles.scroll });

    expect(
      readDeclaration({ element: root, property: 'scrollbar-gutter' }),
    ).toBeUndefined();
  });

  it('reserves no scroll bar gutter while the fields fit', async () => {
    const observer = stubLayout({ clientHeight: 300, scrollHeight: 300 });
    const { container } = renderList(NESTED_FIELDS);
    const [root = container] = findByStyle({ container, style: styles.scroll });

    await waitFor(() => expect(observer.callbacks).toHaveLength(1));
    observer.resize();

    expect(
      readDeclaration({ element: root, property: 'scrollbar-gutter' }),
    ).toBeUndefined();
  });

  it('keeps the room of the bar on both edges, outside the host content edge, once the fields overflow', async () => {
    stubLayout({ clientHeight: 300, scrollHeight: 600 });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(415);
    vi.spyOn(Element.prototype, 'clientWidth', 'get').mockReturnValue(400);
    const { container } = renderList(NESTED_FIELDS);
    const [root = container as HTMLElement] = findByStyle({
      container,
      style: styles.scroll,
    });

    await waitFor(() =>
      expect(
        readDeclaration({ element: root, property: 'scrollbar-gutter' }),
      ).toBe('stable both-edges'),
    );
    expect(
      [...root.style].map((name) => root.style.getPropertyValue(name)),
    ).toEqual([`calc(-1 * (${spacing.xxs} + 15px))`]);
  });

  it('reserves the gutter on the root list only, and never on a lone tab node', async () => {
    const observer = stubLayout({ clientHeight: 300, scrollHeight: 600 });
    const nested = renderList(NESTED_FIELDS);
    const tabbed = renderList(TABBED_FIELDS);
    const [root] = findByStyle({
      container: nested.container,
      style: styles.scroll,
    });

    await waitFor(() =>
      expect(
        findByStyle({
          container: nested.container,
          style: scrollRoom.bothEdges,
        }),
      ).toHaveLength(1),
    );
    observer.resize();

    const [tabbedRoot = tabbed.container] = findByStyle({
      container: tabbed.container,
      style: styles.region,
    });

    expect(
      findByStyle({ container: nested.container, style: scrollRoom.bothEdges }),
    ).toEqual([root]);
    expect(
      readDeclaration({ element: tabbedRoot, property: 'scrollbar-gutter' }),
    ).toBeUndefined();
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

  it('leaves the space above the footer to a lone tab node, which scrolls it', () => {
    const { container } = renderList(TABBED_FIELDS);
    const [root = container] = findByStyle({ container, style: styles.region });

    expect(
      readDeclaration({ element: root, property: 'padding-bottom' }),
    ).toBeUndefined();
  });

  it('clips the root list along a scroll timeline that ends at the footer, with the animation the form binds while its footer is pinned', () => {
    const nested = renderList(NESTED_FIELDS);
    const tabbed = renderList(TABBED_FIELDS);
    const roots = [nested.container, tabbed.container].flatMap((container) =>
      findByStyle({ container, style: styles.region }),
    );
    const readAll = (condition?: string) =>
      roots.map((element) =>
        TIMELINE_PROPERTIES.map((property) =>
          readStylexDeclaration({
            className: element.className,
            condition,
            property,
            rules,
          }),
        ),
      );
    const [timeline, fillMode, timing, name] =
      readAll(WHERE_FIELDS_CLIP)[0] ?? [];

    expect(readAll(WHERE_FIELDS_CLIP)[1]).toEqual([
      timeline,
      fillMode,
      timing,
      name,
    ]);
    expect([timeline, fillMode, timing, name]).toEqual([
      `view(block calc(100% - ${formFooterVars.blockSize} + 1px) calc(${formFooterVars.blockSize} - 1px))`,
      'backwards',
      'linear',
      formFooterVars.fieldsAnimation,
    ]);
    expect(readAll()).toEqual([
      [undefined, undefined, undefined, undefined],
      [undefined, undefined, undefined, undefined],
    ]);
  });
});
