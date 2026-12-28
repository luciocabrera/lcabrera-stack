import { describe, expect, it } from 'vite-plus/test';

import { selectCurrentRows } from './selectCurrentRows.util';

const firstPage = [{ id: 1 }];
const loadedPages = [{ id: 1 }, { id: 2 }];
const nextRows = [{ id: 3 }];

describe('selectCurrentRows', () => {
  it('returns rows the store does not hold yet', () => {
    expect(
      selectCurrentRows({
        incomingRows: nextRows,
        storedRows: loadedPages,
        syncedRows: firstPage,
      }),
    ).toBe(nextRows);
  });

  it('returns the stored rows, with later pages, once the incoming rows are synced', () => {
    expect(
      selectCurrentRows({
        incomingRows: firstPage,
        storedRows: loadedPages,
        syncedRows: firstPage,
      }),
    ).toBe(loadedPages);
  });

  it('returns the stored rows when no rows come in', () => {
    expect(
      selectCurrentRows({
        incomingRows: undefined,
        storedRows: loadedPages,
        syncedRows: firstPage,
      }),
    ).toBe(loadedPages);
  });
});
