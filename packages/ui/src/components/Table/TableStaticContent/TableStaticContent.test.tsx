// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';
import { stubPopoverAndDialog } from '#ui/utils/tests/stubPopoverAndDialog.util';

import { Table } from '../Table.component';
import {
  resizableFrom,
  resizableView,
  tableStaticContentStyles,
} from './TableStaticContent.stylex';

const { extraWidth } = vi.hoisted(() => ({ extraWidth: { current: 0 } }));

vi.mock('../hooks/useActionsExtraWidth.hook', () => ({
  useActionsExtraWidth: () => extraWidth.current,
}));

const renderTable = (shouldFillHeight = false) =>
  renderToStaticMarkup(
    <Table<{ id: string }, readonly { id: string }[]>
      columns={[{ key: 'id', label: 'Id' }]}
      dataSelector={(response) => response}
      layout='static'
      response={[{ id: 'A-1' }]}
      shouldFillHeight={shouldFillHeight}
    />,
  );

afterEach(() => {
  cleanup();
  extraWidth.current = 0;
});

describe('TableStaticContent', () => {
  it('keeps the room of the bar at its end only, and only where it scrolls itself', () => {
    const endEdge = stylex.props(scrollRoom.endEdge).className ?? '';
    const bothEdges = stylex.props(scrollRoom.bothEdges).className ?? '';

    expect(endEdge).not.toBe('');
    expect(renderTable(true)).toContain(endEdge);
    expect(renderTable(true)).not.toContain(bothEdges);
    expect(renderTable()).not.toContain(endEdge);
  });

  it('passes on the width an actions column grew by, and nothing without it', () => {
    const plain = renderTable();
    extraWidth.current = 118;

    const grown = renderTable();

    expect(grown).toContain(':118px');
    expect(grown.length).toBeGreaterThan(plain.length);
  });

  it.each([
    { isKept: true, resize: true, viewSwitchKey: 'parts' },
    { isKept: false, resize: true, viewSwitchKey: undefined },
    { isKept: false, resize: false, viewSwitchKey: 'parts' },
  ])(
    'keeps room for the settings button in the scroll: $isKept with resize $resize and the view key $viewSwitchKey',
    ({ isKept, resize, viewSwitchKey }) => {
      stubPopoverAndDialog();
      render(
        <Table<{ id: string }, readonly { id: string }[]>
          columns={[{ key: 'id', label: 'Id' }]}
          compactLayout='cards'
          dataSelector={(response) => response}
          features={{ resize }}
          layout='static'
          response={[{ id: 'A-1' }]}
          viewSwitchKey={viewSwitchKey}
        />,
      );

      expect(
        hasStylexStyle({
          element: screen.getByTestId('table-scroll-container'),
          style: tableStaticContentStyles.cornerScroll,
        }),
      ).toBe(isKept);
    },
  );

  it.each([
    { props: {}, style: tableStaticContentStyles.resizable, view: 'no cards' },
    {
      props: { compactLayout: 'cards' },
      style: resizableFrom['40rem'],
      view: 'cards below 40rem',
    },
    {
      props: { compactBelow: '56rem', compactLayout: 'cards' },
      style: resizableFrom['56rem'],
      view: 'cards below 56rem',
    },
    {
      props: { compactLayout: 'cards', viewMode: 'cards' },
      style: resizableView.cards,
      view: 'cards always',
    },
    {
      props: { compactLayout: 'cards', viewMode: 'table' },
      style: resizableView.table,
      view: 'a table from a phone on',
    },
  ] as const)(
    'keeps room for the sideways scroll bar only where it draws a table: $view',
    ({ props, style }) => {
      const hasRoom = (isResizable: boolean) => {
        cleanup();
        render(
          <Table<{ id: string }, readonly { id: string }[]>
            {...props}
            columns={[{ key: 'id', label: 'Id' }]}
            dataSelector={(response) => response}
            features={{ resize: isResizable }}
            layout='static'
            response={[{ id: 'A-1' }]}
          />,
        );

        return hasStylexStyle({
          element: screen.getByTestId('table-scroll-container'),
          style,
        });
      };

      expect(hasRoom(true)).toBe(true);
      expect(hasRoom(false)).toBe(style === resizableView.cards);
    },
  );

  it('asks no box around it for its width in a table without cards', () => {
    render(
      <Table<{ id: string }, readonly { id: string }[]>
        columns={[{ key: 'id', label: 'Id' }]}
        dataSelector={(response) => response}
        features={{ resize: true }}
        layout='static'
        response={[{ id: 'A-1' }]}
      />,
    );

    expect(
      hasStylexStyle({
        element: screen.getByTestId('table-scroll-container'),
        style: resizableFrom['40rem'],
      }),
    ).toBe(false);
  });

  it.each([{ shouldFillHeight: false }, { shouldFillHeight: true }])(
    'puts a pinned panel beside one box with the title and the rows, with shouldFillHeight $shouldFillHeight',
    ({ shouldFillHeight }) => {
      stubPopoverAndDialog();
      render(
        <Table<{ id: string }, readonly { id: string }[]>
          columns={[{ key: 'id', label: 'Id' }]}
          dataSelector={(response) => response}
          features={{ settings: true, toolbar: true }}
          layout='static'
          response={[{ id: 'A-1' }]}
          shouldFillHeight={shouldFillHeight}
          title='Parts'
        />,
      );

      fireEvent.click(screen.getByRole('button', { name: 'Table settings' }));
      fireEvent.click(screen.getByRole('button', { name: 'Pin drawer' }));

      const panel = screen.getByTestId('side-panel');
      const box = panel.closest('[data-layout="static"]')?.firstElementChild;

      expect(box?.contains(screen.getByTestId('table'))).toBe(true);
      expect(
        box?.contains(screen.getByRole('heading', { name: 'Parts' })),
      ).toBe(true);
      expect(box?.contains(panel)).toBe(false);
    },
  );
});
