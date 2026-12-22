// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, render } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import type { FieldNode } from '#ui/components/Form/Form.types';

import { Form } from '#ui/components/Form/Form.component';
import { spacing } from '#ui/design-system/tokens/base.stylex';
import { compileStylexRules } from '#ui/utils/tests/compileStylexRules.util';
import { readStylexDeclaration } from '#ui/utils/tests/readStylexDeclaration.util';

import { styles } from './FormFooterActions.stylex';

type Values = { readonly name: string };

const FIELDS: readonly FieldNode<Values>[] = [
  { accessor: 'name', label: 'Name', type: 'text' },
];

const SOURCES = import.meta.glob<string>('./FormFooterActions.stylex.ts', {
  eager: true,
  import: 'default',
  query: '?raw',
});

const rules = await compileStylexRules([
  {
    path: 'components/Form/FormFooter/FormFooterActions/FormFooterActions.stylex.ts',
    source: SOURCES['./FormFooterActions.stylex.ts'] ?? '',
  },
]);

const FOOTER_CLASSES = (stylex.props(styles.footer).className ?? '')
  .split(' ')
  .filter(Boolean);

const CancelableForm = () => (
  <Form<Values> cancelTo='/' fields={FIELDS} mode='create' />
);

const renderFooter = () => {
  const Stub = createRoutesStub([{ Component: CancelableForm, path: '/' }]);
  const { container } = render(<Stub />);

  const footer = [...container.querySelectorAll('div')].find((element) =>
    FOOTER_CLASSES.every((className) => element.classList.contains(className)),
  );

  if (footer === undefined) throw new Error('No footer rendered');

  return footer;
};

const readFooter = (property: string) =>
  readStylexDeclaration({
    className: renderFooter().className,
    property,
    rules,
  });

afterEach(cleanup);

describe('FormFooterActions', () => {
  it('starts its first button on the edge the fields start on', () => {
    expect(readFooter('padding-inline')).toBe('0');
  });

  it('sets no padding shorthand that would inset the buttons again', () => {
    expect(readFooter('padding')).toBeUndefined();
  });

  it('keeps its block padding above and below the buttons', () => {
    expect(readFooter('padding-block')).toBe(spacing.sm);
  });
});
