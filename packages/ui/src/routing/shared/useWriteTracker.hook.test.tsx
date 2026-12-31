// @vitest-environment jsdom

import type { ReactElement } from 'react';

import { render } from '@testing-library/react';
import { renderToString } from 'react-dom/server';
import { createMemoryRouter, RouterProvider } from 'react-router';
import { beforeEach, describe, expect, it, vi } from 'vite-plus/test';

import { useWriteTracker } from './useWriteTracker.hook';
import { startWriteTracker } from './writeTracker.service';

vi.mock('./writeTracker.service', () => ({ startWriteTracker: vi.fn() }));

const Page = () => {
  useWriteTracker();

  return <p>Orders</p>;
};

const createRouter = () =>
  createMemoryRouter([{ element: <Page />, path: '/' }]);

const hydrate = (page: ReactElement) => {
  const container = document.createElement('div');

  document.body.append(container);
  container.innerHTML = renderToString(page);
  render(page, { container, hydrate: true });
};

describe('useWriteTracker', () => {
  beforeEach(() => {
    vi.mocked(startWriteTracker).mockClear();
  });

  it('follows the writes of a page that came from the server', () => {
    const router = createRouter();

    hydrate(<RouterProvider router={router} />);

    expect(startWriteTracker).toHaveBeenCalledExactlyOnceWith(router);
  });

  it('starts nothing on the server', () => {
    renderToString(<RouterProvider router={createRouter()} />);

    expect(startWriteTracker).not.toHaveBeenCalled();
  });

  it('starts nothing when it mounts after the page was loaded', () => {
    render(<RouterProvider router={createRouter()} />);

    expect(startWriteTracker).not.toHaveBeenCalled();
  });

  it('does nothing outside a data router', () => {
    hydrate(<Page />);

    expect(startWriteTracker).not.toHaveBeenCalled();
  });
});
