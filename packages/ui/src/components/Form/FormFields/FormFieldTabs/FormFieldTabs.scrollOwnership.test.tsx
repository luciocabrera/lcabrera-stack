// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { FieldNode, TabFieldNode } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { FormFieldsList } from '#ui/components/Form/FormFields/FormFieldsList/FormFieldsList.component';
import { styles } from '#ui/components/Form/FormFields/FormFieldsList/FormFieldsList.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { stubResizeObserver } from '#ui/utils/tests/stubResizeObserver.util';

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

const tabsLayout = stylex.create({
  endSpace: { paddingBlockEnd: spacing.md },
  fill: { height: '100%' },
  gutter: { scrollbarGutter: 'stable both-edges' },
  inset: { paddingInline: spacing.sm },
  ringRoom: {
    marginInline: `calc(-1 * ${spacing.xxs})`,
    paddingInline: spacing.xxs,
  },
  scroll: { overflow: 'auto' },
});

type BuildTabArgs = {
  readonly fields: readonly FieldNode<Values>[];
  readonly label: string;
};

type Values = {
  readonly active: boolean;
  readonly city: string;
  readonly name: string;
};

const buildTab = ({ fields, label }: BuildTabArgs) =>
  ({ tabs: [{ fields, label }], type: 'tab' }) satisfies TabFieldNode<Values>;

const ACTIVE: FieldNode<Values> = {
  accessor: 'active',
  label: 'Active',
  type: 'boolean',
};

const ADDRESS: FieldNode<Values> = {
  fields: [{ accessor: 'city', label: 'City', type: 'text' }],
  label: 'Address',
  type: 'group',
};

const DETAILS = buildTab({
  fields: [{ accessor: 'name', label: 'Name', type: 'text' }],
  label: 'Details',
});

const renderRoot = (fields: readonly FieldNode<Values>[]) => {
  const { container } = render(
    <FormProvider<Values> cancelTo='/' fields={fields} mode='create'>
      <FormFieldsList<Values> fields={fields} />
    </FormProvider>,
  );
  const scrollers = [...container.querySelectorAll('div')].filter((element) =>
    hasStylexStyle({ element, style: styles.scroll }),
  );
  const layoutOf = (label: string) => {
    const panel = container.querySelector(`#tabpanel-${label}`);
    const content = panel?.parentElement;
    const root = content?.parentElement;
    const fields = panel?.firstElementChild;

    if (!content || !root || !fields) {
      throw new Error(`The ${label} tab is not rendered.`);
    }

    return {
      fills: hasStylexStyle({ element: root, style: tabsLayout.fill }),
      insets: hasStylexStyle({ element: panel, style: tabsLayout.inset }),
      scrolls: hasStylexStyle({ element: content, style: tabsLayout.scroll }),
      spacesEnd: hasStylexStyle({
        element: fields,
        style: tabsLayout.endSpace,
      }),
    };
  };

  return {
    container,
    isRootListScrolling:
      scrollers.length === 1 && scrollers[0] === container.firstElementChild,
    layoutOf,
  };
};

describe('FormFieldTabs scroll ownership', () => {
  it('compares with references of one class each', () => {
    expect(
      [
        tabsLayout.endSpace,
        tabsLayout.fill,
        tabsLayout.gutter,
        tabsLayout.inset,
        tabsLayout.scroll,
      ].map((style) => stylex.props(style).className?.split(' ').length),
    ).toStrictEqual([1, 1, 1, 1, 1]);
  });

  it('leaves the scroll to the root list when the tab has siblings around it', () => {
    const { isRootListScrolling, layoutOf } = renderRoot([
      ACTIVE,
      DETAILS,
      ADDRESS,
    ]);

    expect({ isRootListScrolling, tab: layoutOf('Details') }).toStrictEqual({
      isRootListScrolling: true,
      tab: { fills: false, insets: false, scrolls: false, spacesEnd: false },
    });
  });

  it('leaves the scroll to the root list when the tab comes first among siblings', () => {
    const { isRootListScrolling, layoutOf } = renderRoot([DETAILS, ADDRESS]);

    expect({ isRootListScrolling, tab: layoutOf('Details') }).toStrictEqual({
      isRootListScrolling: true,
      tab: { fills: false, insets: false, scrolls: false, spacesEnd: false },
    });
  });

  it('fills the height and scrolls inside, with the fields on the strip edge, when the tab is the only root node', () => {
    const { isRootListScrolling, layoutOf } = renderRoot([DETAILS]);

    expect({ isRootListScrolling, tab: layoutOf('Details') }).toStrictEqual({
      isRootListScrolling: false,
      tab: { fills: true, insets: false, scrolls: true, spacesEnd: true },
    });
  });

  it('scrolls only at the outer tab when a lone root tab holds another tab', () => {
    const { isRootListScrolling, layoutOf } = renderRoot([
      buildTab({ fields: [DETAILS, ACTIVE], label: 'Outer' }),
    ]);

    expect({
      inner: layoutOf('Details'),
      isRootListScrolling,
      outer: layoutOf('Outer'),
    }).toStrictEqual({
      inner: { fills: false, insets: true, scrolls: false, spacesEnd: false },
      isRootListScrolling: false,
      outer: { fills: true, insets: false, scrolls: true, spacesEnd: true },
    });
  });

  it('keeps the inset on a tab nested in a group beside the root tab', () => {
    const { layoutOf } = renderRoot([
      ACTIVE,
      DETAILS,
      {
        fields: [
          buildTab({
            fields: [{ accessor: 'city', label: 'City', type: 'text' }],
            label: 'Nested',
          }),
        ],
        label: 'Outer',
        type: 'group',
      },
    ]);

    expect({
      nested: layoutOf('Nested').insets,
      root: layoutOf('Details').insets,
    }).toStrictEqual({ nested: true, root: false });
  });
});

const renderLoneTab = (scrollHeight: number) => {
  vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(300);
  vi.spyOn(Element.prototype, 'scrollHeight', 'get').mockReturnValue(
    scrollHeight,
  );
  const observer = stubResizeObserver();
  const { container } = render(
    <FormProvider<Values> cancelTo='/' fields={[DETAILS]} mode='create'>
      <FormFieldsList<Values> fields={[DETAILS]} />
    </FormProvider>,
  );
  const area = container.querySelector('#tabpanel-Details')?.parentElement;

  if (!area) throw new Error('The Details tab is not rendered.');

  return {
    borrowsRingRoom: hasStylexStyle({
      element: area,
      style: tabsLayout.ringRoom,
    }),
    observer,
    reservesGutter: () =>
      hasStylexStyle({ element: area, style: tabsLayout.gutter }),
  };
};

describe('FormFieldTabs scroll bar gutter', () => {
  it('reserves no gutter on a lone root tab whose fields fit, so they end where the strip ends', async () => {
    const { observer, reservesGutter } = renderLoneTab(300);

    await waitFor(() => expect(observer.callbacks).not.toHaveLength(0));
    observer.resize();

    expect(reservesGutter()).toBe(false);
  });

  it('reserves the gutter once the fields of a lone root tab have overflowed', async () => {
    const { reservesGutter } = renderLoneTab(600);

    await waitFor(() => expect(reservesGutter()).toBe(true));
  });

  it('borrows the root list ring room for the fields of a lone root tab, which sit on the strip edge', () => {
    expect(renderLoneTab(300).borrowsRingRoom).toBe(true);
  });

  it('borrows no ring room for a tab beside other root nodes, where the root list clips', () => {
    const { container } = renderRoot([ACTIVE, DETAILS]);
    const area = container.querySelector('#tabpanel-Details')?.parentElement;

    expect(
      area && hasStylexStyle({ element: area, style: tabsLayout.ringRoom }),
    ).toBe(false);
  });
});
