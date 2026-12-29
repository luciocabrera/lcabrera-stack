import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { Table } from '../Table.component';

const { extraWidth } = vi.hoisted(() => ({ extraWidth: { current: 0 } }));

vi.mock('../hooks/useActionsExtraWidth.hook', () => ({
  useActionsExtraWidth: () => extraWidth.current,
}));

const renderTable = () =>
  renderToStaticMarkup(
    <Table<{ id: string }, readonly { id: string }[]>
      columns={[{ key: 'id', label: 'Id' }]}
      dataSelector={(response) => response}
      layout='static'
      response={[{ id: 'A-1' }]}
    />,
  );

afterEach(() => {
  extraWidth.current = 0;
});

describe('TableStaticContent', () => {
  it('passes on the width an actions column grew by, and nothing without it', () => {
    const plain = renderTable();
    extraWidth.current = 118;

    const grown = renderTable();

    expect(grown).toContain(':118px');
    expect(grown.length).toBeGreaterThan(plain.length);
  });
});
