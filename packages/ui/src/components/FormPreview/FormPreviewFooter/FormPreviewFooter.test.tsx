// @vitest-environment jsdom

import { cleanup, render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { CompiledStylexRule } from '#ui/utils/tests/tests.types';

import { buttonStyles } from '#ui/components/Button/Button.stylex';
import { compileStylexCode } from '#ui/utils/tests/compileStylexCode.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { parseStylexRule } from '#ui/utils/tests/parseStylexRule.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';
import { readStylexRules } from '#ui/utils/tests/readStylexRules.util';

import type { FormPreviewSaveChoice } from '../FormPreview.types';

import { FormPreviewFooter } from './FormPreviewFooter.component';

const STYLES_PATH = 'components/FormPreview/FormPreview.stylex.ts';

const NARROW = '@media (max-width: 767px)';

const SOURCES = import.meta.glob<string>(
  '/src/components/FormPreview/FormPreview.stylex.ts',
  { eager: true, import: 'default', query: '?raw' },
);

const code = await compileStylexCode({
  path: STYLES_PATH,
  source: SOURCES[`/src/${STYLES_PATH}`] ?? '',
});

const toNarrowRule = (css: string) =>
  parseStylexRule(
    css
      .slice(NARROW.length + 1, -1)
      .replace(/^\.(?<name>x\w+)\.\k<name>\{/u, '.$<name>{'),
  );

const wideRules = readStylexRules(code);

const narrowRules = code
  .split('ltr: "')
  .slice(1)
  .map((chunk) => chunk.slice(0, chunk.indexOf('"')))
  .filter((css) => css.startsWith(`${NARROW}{`))
  .map((css) => toNarrowRule(css))
  .filter((rule): rule is CompiledStylexRule => rule !== undefined);

const renderFooter = (
  saveChoices: readonly FormPreviewSaveChoice[] = [
    { label: 'Save draft' },
    { label: 'Publish' },
  ],
) => {
  const router = createMemoryRouter(
    [
      {
        action: () => ({}),
        element: (
          <FormPreviewFooter
            action={undefined}
            formData={new FormData()}
            keepEditingLabel='Keep editing'
            onClose={() => {}}
            saveChoices={saveChoices}
            shouldCloseOnSave={false}
          />
        ),
        path: '/edit',
      },
    ],
    { initialEntries: ['/edit'] },
  );

  render(<RouterProvider router={router} />);
};

const readFooter = (rules: readonly CompiledStylexRule[]) => {
  const className =
    screen.getByTestId('action-buttons').getAttribute('class') ?? undefined;

  return [
    'display',
    'grid-auto-flow',
    'grid-auto-columns',
    'justify-content',
  ].map((property) => readStylexDeclaration({ className, property, rules }));
};

afterEach(cleanup);

describe('FormPreviewFooter', () => {
  it('lays its buttons out in one row of equal columns at the end of a wide dialog', () => {
    renderFooter();

    expect(readFooter(wideRules)).toStrictEqual([
      'grid',
      'column',
      'minmax(0,12rem)',
      'end',
    ]);
  });

  it('stacks its buttons in one full-width column on a narrow screen', () => {
    renderFooter();

    expect(readFooter(narrowRules)).toStrictEqual([
      undefined,
      'row',
      '1fr',
      undefined,
    ]);
  });

  it.each([
    { labels: ['Save'], order: ['Save', 'Keep editing'] },
    {
      labels: ['Save draft', 'Schedule', 'Publish'],
      order: ['Publish', 'Save draft', 'Schedule', 'Keep editing'],
    },
    { labels: [], order: ['Keep editing'] },
  ])('puts the primary button first in $order', ({ labels, order }) => {
    renderFooter(labels.map((label) => ({ label })));

    expect(
      screen.getAllByRole('button').map(({ textContent }) => textContent),
    ).toStrictEqual(order);
  });

  it('draws every button with a visible edge, the last save choice as primary', () => {
    renderFooter();

    const variants = ['Keep editing', 'Save draft', 'Publish'].map((name) => {
      const button = screen.getByRole('button', { name });

      return (['ghost', 'outline', 'primary'] as const).filter((variant) =>
        hasStylexStyle({
          element: button,
          style: buttonStyles.variant[variant],
        }),
      );
    });

    expect(variants).toStrictEqual([['outline'], ['outline'], ['primary']]);
  });
});
