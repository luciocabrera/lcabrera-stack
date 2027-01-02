// @vitest-environment jsdom
import { cleanup, render, screen } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';

import type { TableColumn } from './Table.types';

import { Table } from './Table.component';

type Loan = { readonly book: string };

const COLUMNS: readonly TableColumn<Loan>[] = [{ key: 'book', label: 'Book' }];
const EMPTY = ':has([data-empty-state])';

const read = await createStylexDeclarationReader(
  import.meta.glob<string>(
    [
      '/src/components/Table/**/*.stylex.ts',
      '!/src/components/Table/**/*.fixtures.stylex.ts',
    ],
    { eager: true, import: 'default', query: '?raw' },
  ),
);

const renderTable = (loans: readonly Loan[]) => {
  const renderLoans = () => (
    <Table columns={COLUMNS} layout='static' response={loans} title='Loans' />
  );
  const Stub = createRoutesStub([{ Component: renderLoans, path: '/' }]);

  render(<Stub />);

  return screen.getByTestId('table-scroll-container');
};

afterEach(cleanup);

describe('the message of an empty static table', () => {
  it('is as wide as the visible part and stays there in a sideways scroll', () => {
    renderTable([]);
    const element = screen.getByTestId('table-empty-state-viewport');

    expect(read({ element, property: 'width' })).toBe('100cqi');
    expect(read({ element, property: 'position' })).toBe('sticky');
    expect(read({ element, property: 'inset-inline-start' })).toBe('0');
  });

  it('makes the scroll box its measure, with a width of its own', () => {
    const element = renderTable([]);

    expect(element.matches(EMPTY)).toBe(true);
    expect(read({ element, property: 'container-type', pseudo: EMPTY })).toBe(
      'inline-size',
    );
    expect(
      read({
        element,
        property: 'contain-intrinsic-width',
        pseudo: EMPTY,
      }),
    ).toBe('20rem');
  });

  it('leaves the box of a table with rows as wide as they make it', () => {
    const element = renderTable([{ book: 'Dune' }]);

    expect(element.matches(EMPTY)).toBe(false);
    expect(read({ element, property: 'container-type' })).toBeUndefined();
  });
});
