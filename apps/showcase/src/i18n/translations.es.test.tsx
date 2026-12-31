// @vitest-environment jsdom

import type { DateOperatorType } from '@lcabrera/ui/types/filterOperators.types';
import type { ReactNode } from 'react';

import { cleanup, render } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { translationsEs } from './translations.es';

const DATE_OPERATORS = {
  after: true,
  before: true,
  between: true,
  equals: true,
  onOrAfter: true,
  onOrBefore: true,
} satisfies Record<DateOperatorType, true>;

const {
  charts,
  columnGroupingRefusals,
  common,
  filters,
  form,
  grouping,
  pinning,
  select,
  table,
  tableSettings,
} = translationsEs;

const readText = (node: ReactNode) => {
  const { container, unmount } = render(<p>{node}</p>);
  const text = container.textContent;
  unmount();

  return text;
};

afterEach(cleanup);

describe('translationsEs', () => {
  it('names every date operator in Spanish', () => {
    expect(Object.keys(translationsEs.dateOperators ?? {})).toStrictEqual(
      Object.keys(DATE_OPERATORS),
    );
  });

  it('leaves no text blank', () => {
    expect(JSON.stringify(translationsEs)).not.toContain('""');
  });

  it('names both ends of a date filter', () => {
    expect(table?.dateFrom?.('Fecha')).toBe('Fecha desde');
    expect(table?.dateTo?.('Fecha')).toBe('Fecha hasta');
  });

  it('counts the filters and the rows of the line above a table', () => {
    expect([1, 2].map((count) => table?.moreFilters?.(count))).toStrictEqual([
      '1 filtro más',
      '2 filtros más',
    ]);
    expect(
      [1, 3].map((total) => table?.shownRows?.({ shown: 1, total })),
    ).toStrictEqual(['1 de 1 fila', '1 de 3 filas']);
    expect(table?.shownRowsShort?.({ shown: 1, total: 3 })).toBe('1 de 3');
    expect(
      [0, 2].map((others) => table?.sortedBy?.({ column: 'Precio', others })),
    ).toStrictEqual(['Ordenado por Precio', 'Ordenado por Precio +2']);
    expect(
      [0, 2].map((others) =>
        table?.backToStartingSort?.({ column: 'Precio', others }),
      ),
    ).toStrictEqual([
      'Volver al orden inicial: Precio',
      'Volver al orden inicial: Precio +2',
    ]);
  });

  it('names the column of each sort above the cards', () => {
    expect(table?.removeSort?.('Fecha')).toBe('Quitar el orden por Fecha');
    expect(
      table?.sortDirectionOf?.({ column: 'Fecha', direction: 'Descendente' }),
    ).toBe('Dirección del orden de Fecha: Descendente');
  });

  it('counts one row in the singular', () => {
    expect([0, 1, 2].map((count) => table?.rowCount?.(count))).toStrictEqual([
      '0 filas',
      '1 fila',
      '2 filas',
    ]);
  });

  it('names the search that found nothing', () => {
    expect(table?.emptySearch?.('lámpara')).toBe(
      'Sin resultados para «lámpara»',
    );
  });

  it('marks a column that already has a filter', () => {
    expect(filters?.columnFiltered?.('Precio')).toBe('Precio ⚠️ (con filtro)');
  });

  it('adds the limit or the total to a count only when there is one', () => {
    expect([
      grouping?.keys?.({ count: 2, limit: 8 }),
      tableSettings?.activeFilters?.(3),
      tableSettings?.columnOrder?.({ total: 9, visible: 4 }),
      select?.loaded?.({ count: 3 }),
      select?.loaded?.({ count: 3, total: 10 }),
      select?.loaded?.({ count: 1200, total: 12_345 }),
    ]).toEqual([
      'Claves de agrupación (2/8)',
      'Filtros activos (3)',
      'Orden y visibilidad de las columnas (4/9)',
      'Cargadas: 3',
      'Cargadas: 3 / 10',
      'Cargadas: 1200 / 12.345',
    ]);
  });

  it('keeps the name it is given in the texts outside the table', () => {
    const texts = [
      charts?.settings?.('suma'),
      common?.remove?.('suma'),
      form?.invalid?.('suma'),
      form?.notANumber?.('suma'),
      form?.required?.('suma'),
      grouping?.aggregateOf?.({ aggregate: 'suma', column: 'precio' }),
      grouping?.choiceAggregateDescription?.('Suma'),
      grouping?.notInGrouping?.('suma'),
      grouping?.period?.('suma'),
      grouping?.remove?.('suma'),
      grouping?.removeKey?.('suma'),
      grouping?.shareOfTotal?.('suma'),
      grouping?.shareOfTotalToggle?.('suma'),
      grouping?.subtotal?.('suma'),
    ];

    expect(texts.filter((text) => text?.includes('suma') !== true)).toEqual([]);
  });

  it('keeps the name it is given in the texts of the table', () => {
    const texts = [
      table?.cannotGroup?.('suma'),
      table?.cannotHide?.('suma'),
      table?.cannotPin?.('suma'),
      table?.clearsWholeBand?.('suma'),
      table?.columnActions?.('suma'),
      table?.groupingByColumnRefused?.('suma'),
      table?.resizeColumn?.('suma'),
      table?.sortDirection?.('suma'),
      table?.wholeBand?.('suma'),
      tableSettings?.densityDefault?.('suma'),
      tableSettings?.removeFilter?.('suma'),
      tableSettings?.removeSort?.('suma'),
    ];

    expect(texts.filter((text) => text?.includes('suma') !== true)).toEqual([]);
  });

  it('keeps the number it is given in every text that takes one', () => {
    const texts = [
      columnGroupingRefusals?.['count-distinct-spent']?.(7),
      columnGroupingRefusals?.['key-cap-reached']?.(7),
      common?.pixels?.(7),
      grouping?.aggregates?.(7),
      grouping?.keyLimit?.(7),
      select?.overflow?.(7),
      tableSettings?.densityHeadersHeight?.(7),
      tableSettings?.densityRowsHeight?.(7),
      tableSettings?.lockedFilters?.(7),
      tableSettings?.sortOrder?.(7),
    ];

    expect(texts.filter((text) => text?.includes('7') !== true)).toEqual([]);
  });

  it('names the direction of a sort', () => {
    expect([
      tableSettings?.sortBy?.({ column: 'Precio', direction: 'asc' }),
      tableSettings?.sortBy?.({ column: 'Precio', direction: 'desc' }),
    ]).toEqual(['Orden de Precio: ascendente', 'Orden de Precio: descendente']);
  });

  it('names the place of a column in the sort', () => {
    expect(table?.sortPlace?.({ count: 3, place: 2 })).toBe('Orden: 2 de 3');
  });

  it('names the side a column is pinned to', () => {
    expect([
      pinning?.moveNextTo?.('left'),
      pinning?.moveNextTo?.('right'),
      readText(
        pinning?.pinConflictPrompt?.({ column: 'Precio', side: 'left' }),
      ),
      readText(
        pinning?.unpinConflictPrompt?.({ column: 'Precio', side: 'right' }),
      ),
    ]).toEqual([
      'Mover junto a las columnas fijadas a la izquierda',
      'Mover junto a las columnas fijadas a la derecha',
      'Precio no está junto a las columnas fijadas a la izquierda. Elija qué hacer:',
      'Desfijar Precio deja un hueco en las columnas fijadas a la derecha. Elija qué hacer:',
    ]);
  });

  it('puts the column inside the questions', () => {
    expect([
      readText(grouping?.choicePrompt?.('Precio')),
      readText(pinning?.sidePrompt?.('Precio')),
    ]).toEqual([
      'La agrupación decide qué columnas muestra la tabla. Agregue Precio como:',
      'Elija a qué lado fijar Precio:',
    ]);
  });

  it('names the row in the button of its actions', () => {
    expect(table?.rowActionsFor?.('Silla')).toBe('Acciones de la fila: Silla');
  });

  it('writes the record name in lower case inside a sentence', () => {
    expect([
      table?.create?.('Pedido'),
      table?.view?.('Pedido'),
      table?.edit?.('Pedido'),
      table?.delete?.('Pedido'),
      table?.deleteConfirm?.('Pedido'),
    ]).toEqual([
      'Crear pedido',
      'Ver pedido',
      'Editar pedido',
      'Eliminar pedido',
      '¿Seguro que quiere eliminar este registro (pedido)?',
    ]);
  });

  it('names the buttons that move a row of a list, and its new place', () => {
    expect([
      common?.moveUp?.('Precio'),
      common?.moveDown?.('Precio'),
      common?.movedTo?.({ count: 5, name: 'Precio', position: 2 }),
    ]).toEqual(['Subir Precio', 'Bajar Precio', 'Precio, 2 de 5']);
  });

  it('counts the filters in the bar', () => {
    expect(tableSettings?.filterBar?.({ count: 2, limit: 4 })).toBe(
      'Filtros en la barra (2/4)',
    );
  });
});
