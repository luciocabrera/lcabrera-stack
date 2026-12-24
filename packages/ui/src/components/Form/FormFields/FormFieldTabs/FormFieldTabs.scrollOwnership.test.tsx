// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode, TabFieldNode } from '#ui/components/Form/Form.types';

import { FormProvider } from '#ui/components/Form/contexts';
import { FormFieldsList } from '#ui/components/Form/FormFields/FormFieldsList/FormFieldsList.component';
import { styles } from '#ui/components/Form/FormFields/FormFieldsList/FormFieldsList.stylex';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

afterEach(() => {
  cleanup();
});

const tabsLayout = stylex.create({
  endSpace: { paddingBlockEnd: spacing.md },
  fill: { height: '100%' },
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
      scrolls: hasStylexStyle({ element: content, style: tabsLayout.scroll }),
      spacesEnd: hasStylexStyle({
        element: fields,
        style: tabsLayout.endSpace,
      }),
    };
  };

  return {
    isRootListScrolling:
      scrollers.length === 1 && scrollers[0] === container.firstElementChild,
    layoutOf,
  };
};

describe('FormFieldTabs scroll ownership', () => {
  it('compares with references of one class each', () => {
    expect(
      [tabsLayout.endSpace, tabsLayout.fill, tabsLayout.scroll].map(
        (style) => stylex.props(style).className?.split(' ').length,
      ),
    ).toStrictEqual([1, 1, 1]);
  });

  it('leaves the scroll to the root list when the tab has siblings around it', () => {
    const { isRootListScrolling, layoutOf } = renderRoot([
      ACTIVE,
      DETAILS,
      ADDRESS,
    ]);

    expect({ isRootListScrolling, tab: layoutOf('Details') }).toStrictEqual({
      isRootListScrolling: true,
      tab: { fills: false, scrolls: false, spacesEnd: false },
    });
  });

  it('leaves the scroll to the root list when the tab comes first among siblings', () => {
    const { isRootListScrolling, layoutOf } = renderRoot([DETAILS, ADDRESS]);

    expect({ isRootListScrolling, tab: layoutOf('Details') }).toStrictEqual({
      isRootListScrolling: true,
      tab: { fills: false, scrolls: false, spacesEnd: false },
    });
  });

  it('fills the height and scrolls inside when the tab is the only root node', () => {
    const { isRootListScrolling, layoutOf } = renderRoot([DETAILS]);

    expect({ isRootListScrolling, tab: layoutOf('Details') }).toStrictEqual({
      isRootListScrolling: false,
      tab: { fills: true, scrolls: true, spacesEnd: true },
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
      inner: { fills: false, scrolls: false, spacesEnd: false },
      isRootListScrolling: false,
      outer: { fills: true, scrolls: true, spacesEnd: true },
    });
  });
});
