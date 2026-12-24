// @vitest-environment jsdom

import type { ReactNode } from 'react';

import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { hydrateRoot } from 'react-dom/client';
import { afterEach, beforeAll, describe, expect, it, vi } from 'vite-plus/test';

import { TranslationsProvider } from '#ui/contexts/TranslationsContext';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { TableColumn } from './Table.types';

import { Table } from './Table.component';

const NO_BREAK_SPACE = '\u{A0}';
const LEFT_TO_RIGHT_MARK = '\u{200E}';

type Sale = {
  readonly amount: number;
  readonly change: number;
  readonly city: string;
  readonly count: number;
  readonly soldOn: string;
};

const CITIES = ['Örebro', 'Zaandam', 'Åre', 'Almere'];

const SALES: readonly Sale[] = CITIES.map((city) => ({
  amount: 12_345.5,
  change: -1234.5,
  city,
  count: 1_234_567.5,
  soldOn: '2026-03-21T12:00:00',
}));

const COLUMNS: readonly TableColumn<Sale>[] = [
  { dataType: 'string', key: 'city', label: 'City' },
  {
    dataType: 'currency',
    format: { currency: { currency: 'EUR' } },
    key: 'amount',
    label: 'Amount',
  },
  { dataType: 'number', key: 'count', label: 'Count' },
  { dataType: 'date', key: 'soldOn', label: 'Sold On' },
  {
    cell: {
      kind: 'delta',
      params: {
        decrease: 'danger',
        increase: 'success',
        precision: 1,
        unchanged: 'neutral',
      },
    },
    dataType: 'number',
    key: 'change',
    label: 'Change',
  },
];

const cellTexts = (columnKey: keyof Sale) =>
  screen
    .getAllByTestId('table-body-cell')
    .filter((cell) => cell.dataset.columnKey === columnKey)
    .map((cell) => cell.textContent);

const firstRow = () =>
  (['amount', 'count', 'soldOn', 'change'] as const).map(
    (key) => cellTexts(key)[0],
  );

const renderSales = ({
  columns = COLUMNS,
  locale,
}: {
  readonly columns?: readonly TableColumn<Sale>[];
  readonly locale?: string;
}) => {
  const tree: ReactNode = <Table columns={columns} response={SALES} />;

  return render(
    <TranslationsProvider locale={locale}>{tree}</TranslationsProvider>,
  );
};

const sortByCity = async () => {
  fireEvent.click(screen.getByRole('button', { name: 'City column actions' }));
  fireEvent.click(screen.getByText('Ascending'));
  await act(async () => {});
};

beforeAll(() => {
  Object.assign(HTMLElement.prototype, {
    hidePopover: () => {},
    scrollTo: () => {},
    showPopover: () => {},
  });
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.restoreAllMocks();
});

describe('Table in the locale of the app', () => {
  it('writes what it always did when nothing is set', () => {
    render(<Table columns={COLUMNS} response={SALES} />);

    expect(firstRow()).toStrictEqual([
      '€ 12,345.50',
      '1,234,567.5',
      'Mar 21, 2026',
      '▼ 1,234.5',
    ]);
  });

  it.each([
    {
      expected: [
        `12.345,50${NO_BREAK_SPACE}€`,
        '1.234.567,5',
        '21 mar 2026',
        '▼ 1234,5',
      ],
      locale: 'es',
    },
    {
      expected: [
        `12.345,50${NO_BREAK_SPACE}€`,
        '1.234.567,5',
        '21.03.2026',
        '▼ 1.234,5',
      ],
      locale: 'de',
    },
    {
      expected: [
        `€${NO_BREAK_SPACE}12.345,50`,
        '1.234.567,5',
        '21 mrt 2026',
        '▼ 1.234,5',
      ],
      locale: 'nl',
    },
    {
      expected: [
        `${LEFT_TO_RIGHT_MARK}€۱۲٬۳۴۵٫۵۰`,
        '۱٬۲۳۴٬۵۶۷٫۵',
        '۱ فروردین ۱۴۰۵',
        '▼ ۱٬۲۳۴٫۵',
      ],
      locale: 'fa',
    },
    {
      expected: ['€ 12,345.50', '1,234,567.5', 'Mar 21, 2026', '▼ 1,234.5'],
      locale: 'not a locale',
    },
  ])('writes its cells in $locale', ({ expected, locale }) => {
    renderSales({ locale });

    expect(firstRow()).toStrictEqual(expected);
  });

  it('lets a column keep its own locale', () => {
    renderSales({
      columns: [
        {
          dataType: 'number',
          format: { number: { locale: 'de' } },
          key: 'count',
          label: 'Count',
        },
        { dataType: 'number', key: 'amount', label: 'Amount' },
      ],
      locale: 'fa',
    });

    expect(cellTexts('count')[0]).toBe('1.234.567,5');
    expect(cellTexts('amount')[0]).toBe('۱۲٬۳۴۵٫۵');
  });

  it('writes a number column without group separators when it turns grouping off', () => {
    renderSales({
      columns: [
        {
          dataType: 'number',
          format: { number: { locale: 'en', useGrouping: false } },
          key: 'count',
          label: 'Count',
        },
        { dataType: 'number', key: 'amount', label: 'Amount' },
      ],
    });

    expect(cellTexts('count')[0]).toBe('1234567.5');
    expect(cellTexts('amount')[0]).toBe('12,345.5');
  });

  it.each([
    { expected: ['Almere', 'Zaandam', 'Åre', 'Örebro'], locale: 'sv' },
    { expected: ['Almere', 'Åre', 'Örebro', 'Zaandam'], locale: 'de' },
  ])('sorts text the way $locale does', async ({ expected, locale }) => {
    renderSales({ locale });
    await sortByCity();

    expect(cellTexts('city')).toStrictEqual(expected);
  });

  it('hydrates without a difference when the browser is in another language', async () => {
    const onRecoverableError = vi.fn();
    const logError = vi.spyOn(console, 'error');
    const tree = (
      <TranslationsProvider locale='es'>
        <Table columns={COLUMNS} layout='static' response={SALES} />
      </TranslationsProvider>
    );
    const container = renderServerMarkup(tree);
    const before = firstRow();

    vi.spyOn(navigator, 'language', 'get').mockReturnValue('fa');

    const root = await act(async () =>
      hydrateRoot(container, tree, { onRecoverableError }),
    );

    expect(before[1]).toBe('1.234.567,5');
    expect(firstRow()).toStrictEqual(before);
    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(logError).not.toHaveBeenCalled();
    act(() => {
      root.unmount();
    });
  });
});
