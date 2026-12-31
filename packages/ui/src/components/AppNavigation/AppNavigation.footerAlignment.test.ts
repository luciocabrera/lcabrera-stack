import type { StyleXStyles } from '@stylexjs/stylex';

import * as stylex from '@stylexjs/stylex';
import { describe, expect, it } from 'vite-plus/test';

import { sidePanelFooterStyles } from '#ui/components/SidePanel/SidePanelFooter/SidePanelFooter.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { styles } from './AppNavigation.stylex';

type ReadArgs = {
  readonly property: string;
  readonly style: StyleXStyles;
};

const MODULES = [
  'components/AppNavigation/AppNavigation.stylex.ts',
  'components/SidePanel/SidePanelFooter/SidePanelFooter.stylex.ts',
] as const;

const SOURCES = import.meta.glob<string>(
  [
    '/src/components/AppNavigation/AppNavigation.stylex.ts',
    '/src/components/SidePanel/SidePanelFooter/SidePanelFooter.stylex.ts',
  ],
  { eager: true, import: 'default', query: '?raw' },
);

const rules = await compileStylexRules(
  MODULES.map((path) => ({ path, source: SOURCES[`/src/${path}`] ?? '' })),
);

const read = ({ property, style }: ReadArgs) =>
  readStylexDeclaration({
    className: stylex.props(style).className,
    property,
    rules,
  });

const FOOTER_PADDING = read({
  property: 'padding',
  style: sidePanelFooterStyles.footer,
});

const readInset = (style: StyleXStyles) =>
  /^max\(0px,calc\((var\([^)]+\))/u.exec(
    read({ property: 'padding-inline', style }) ?? '',
  )?.[1];

const BODY_PADDING = readInset(styles.bodyContent);

describe('AppNavigation footer alignment', () => {
  it('reads the paddings it compares against', () => {
    expect([FOOTER_PADDING, BODY_PADDING]).toStrictEqual([
      expect.stringMatching(/^var\(/u),
      FOOTER_PADDING,
    ]);
  });

  it.each([
    {
      body: styles.bodyDensityCompact,
      footer: styles.footerDensityCompact,
      size: 'compact',
    },
    {
      body: styles.bodyDensityLarge,
      footer: styles.footerDensityLarge,
      size: 'large',
    },
  ])(
    'moves the footer content onto the body content edge at the $size density',
    ({ body, footer }) => {
      expect(read({ property: 'margin-inline', style: footer })).toBe(
        `calc(${readInset(body) ?? ''} - ${FOOTER_PADDING ?? ''})`,
      );
    },
  );

  it('lets the footer content take the whole row, margins included', () => {
    expect([
      read({ property: 'flex', style: styles.footer }),
      read({ property: 'min-width', style: styles.footer }),
      read({ property: 'width', style: styles.footer }),
    ]).toStrictEqual(['1 1 auto', '0', undefined]);
  });

  it('starts an open-menu button label where a link label starts', () => {
    expect([
      read({ property: 'justify-content', style: styles.footerButtonExpanded }),
      read({ property: 'text-align', style: styles.footerButtonExpanded }),
      read({ property: 'width', style: styles.footerButtonExpanded }),
    ]).toStrictEqual(['flex-start', 'start', '100%']);
  });

  it('centres a collapsed button in the rail even when it is wider than the rail', () => {
    expect([
      read({ property: 'display', style: styles.footerControl }),
      read({ property: 'grid-template-columns', style: styles.footerControl }),
      read({ property: 'justify-items', style: styles.footerControl }),
    ]).toStrictEqual(['grid', 'minmax(0,1fr)', 'center']);
  });
});
