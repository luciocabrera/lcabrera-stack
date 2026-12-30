// @vitest-environment jsdom

import { cleanup, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import type { TableColumn } from '#ui/components/Table';

import { Table } from '#ui/components/Table';
import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { DEFAULT_TRANSLATIONS } from '#ui/contexts/TranslationsContext/TranslationsContext.constants';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { tableBodyCellStyles } from './TableBodyCell/TableBodyCell.stylex';
import { tableStaticContentStyles as styles } from './TableStaticContent/TableStaticContent.stylex';

type Entry = { readonly id: number; readonly name: string };

const COLUMNS: readonly TableColumn<Entry>[] = [
  { isPrimaryKey: true, key: 'id', label: 'Id' },
  { dataType: 'string', key: 'name', label: 'Name' },
];

const ROWS: readonly Entry[] = Array.from({ length: 5 }, (_, index) => ({
  id: index + 1,
  name: `Entry ${String(index + 1)}`,
}));

const HEADER_HEIGHT = 47;

const SHARED = { columns: COLUMNS, response: ROWS } as const;

const scrollArea = () => screen.getByTestId('table-scroll-container');

const staticLayout = () => {
  const layout = scrollArea().closest<HTMLElement>('[data-layout="static"]');

  if (layout === null) throw new Error('the scroll area has no layout');

  return layout;
};

const headerHeightOf = (element: HTMLElement) =>
  element.style.getPropertyValue('--x-scrollPaddingTop');

const stubHeaderHeight = () => {
  vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(
    function readHeight(this: HTMLElement) {
      return this.tagName === 'THEAD' ? HEADER_HEIGHT : 0;
    },
  );
};

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
});

describe('Table static layout that fills its parent', () => {
  it('makes its scroll area a Tab stop, named by the title', () => {
    render(
      <Table {...SHARED} layout='static' shouldFillHeight title='Entries' />,
    );

    const region = screen.getByRole('region', { name: 'Entries' });

    expect(region).toBe(scrollArea());
    expect(region.tabIndex).toBe(0);
    expect(region.contains(screen.getByTestId('table'))).toBe(true);
    expect(screen.getByTestId('table').hasAttribute('tabindex')).toBe(false);
  });

  it('takes the height of its parent and leaves the title bar outside the scroll area', () => {
    render(
      <Table
        {...SHARED}
        features={{ toolbar: true }}
        layout='static'
        shouldFillHeight
        title='Entries'
      />,
    );

    expect(
      hasStylexStyle({ element: staticLayout(), style: styles.wrapperFill }),
    ).toBe(true);
    expect(
      hasStylexStyle({
        element: scrollArea(),
        style: styles.containerFill(HEADER_HEIGHT),
      }),
    ).toBe(true);
    expect(
      scrollArea().contains(screen.getByRole('heading', { name: 'Entries' })),
    ).toBe(false);
  });

  it('keeps what it scrolls to clear of the header, at the height the header has', async () => {
    stubHeaderHeight();
    render(<Table {...SHARED} layout='static' shouldFillHeight />);

    await waitFor(() => {
      expect(headerHeightOf(scrollArea())).toBe(`${String(HEADER_HEIGHT)}px`);
    });
  });

  it('is named as the table is: by aria-labelledby, then aria-label, then the title', () => {
    const { rerender } = render(
      <>
        <h2 id='entries-heading'>Entries of the week</h2>
        <Table
          {...SHARED}
          aria-labelledby='entries-heading'
          layout='static'
          shouldFillHeight
          title='Entries'
        />
      </>,
    );

    expect(screen.getByRole('region', { name: 'Entries of the week' })).toBe(
      scrollArea(),
    );

    rerender(
      <Table
        {...SHARED}
        aria-label='All entries'
        layout='static'
        shouldFillHeight
        title='Entries'
      />,
    );

    expect(screen.getByRole('region', { name: 'All entries' })).toBe(
      scrollArea(),
    );
  });

  it('is named from the texts of the app when the table has no name', () => {
    const { rerender } = render(
      <Table {...SHARED} layout='static' shouldFillHeight />,
    );

    expect(
      screen.getByRole('region', {
        name: DEFAULT_TRANSLATIONS.table.scrollArea,
      }),
    ).toBe(scrollArea());

    rerender(
      <TranslationsProvider
        translations={{ table: { scrollArea: 'Tabelrijen' } }}
      >
        <Table {...SHARED} layout='static' shouldFillHeight />
      </TranslationsProvider>,
    );

    expect(screen.getByRole('region', { name: 'Tabelrijen' })).toBe(
      scrollArea(),
    );
  });

  it('draws a line under the last row and keeps the styles it is given', () => {
    render(
      <Table
        {...SHARED}
        customStylex={tableBodyCellStyles.alignCenter}
        layout='static'
        shouldFillHeight
      />,
    );

    const element = screen.getByTestId('table');

    expect(
      hasStylexStyle({
        element,
        style: styles.tableFill,
      }),
    ).toBe(true);
    expect(
      hasStylexStyle({ element, style: tableBodyCellStyles.alignCenter }),
    ).toBe(true);
  });
});

describe('the frame of a static table beside a pinned panel', () => {
  it.each([
    {
      frame: styles.frameFill,
      other: styles.frameAuto,
      shouldFillHeight: true,
    },
    {
      frame: styles.frameAuto,
      other: styles.frameFill,
      shouldFillHeight: false,
    },
  ])(
    'has its own width rule with shouldFillHeight $shouldFillHeight',
    ({ frame, other, shouldFillHeight }) => {
      render(
        <Table
          {...SHARED}
          layout='static'
          shouldFillHeight={shouldFillHeight}
          title='Entries'
        />,
      );

      const element = staticLayout().firstElementChild;

      if (element === null) throw new Error('the layout has no frame');

      expect(hasStylexStyle({ element, style: frame })).toBe(true);
      expect(hasStylexStyle({ element, style: other })).toBe(false);
    },
  );
});

describe('Table without shouldFillHeight', () => {
  it('adds no Tab stop, no region and no scroll area to a static table', async () => {
    stubHeaderHeight();
    render(<Table {...SHARED} layout='static' title='Entries' />);
    await Promise.resolve();

    expect(screen.queryByRole('region')).toBeNull();
    expect(scrollArea().hasAttribute('tabindex')).toBe(false);
    expect(headerHeightOf(scrollArea())).toBe('');
    expect(
      hasStylexStyle({ element: staticLayout(), style: styles.wrapperFill }),
    ).toBe(false);
    expect(
      hasStylexStyle({
        element: screen.getByTestId('table'),
        style: styles.tableFill,
      }),
    ).toBe(false);
  });

  it('changes nothing in the virtual layout, which scrolls inside itself already', () => {
    const { container, unmount } = render(
      <Table {...SHARED} title='Entries' />,
    );
    const classes = [...container.querySelectorAll('*')].map(
      ({ className, tagName }) => [tagName, String(className)],
    );

    unmount();

    const filled = render(
      <Table {...SHARED} shouldFillHeight title='Entries' />,
    );

    expect(
      [...filled.container.querySelectorAll('*')].map(
        ({ className, tagName }) => [tagName, String(className)],
      ),
    ).toStrictEqual(classes);
    expect(screen.queryByRole('region')).toBeNull();
    expect(screen.getAllByRole('gridcell')[0]?.tabIndex).toBe(0);
  });
});
