// @vitest-environment jsdom

import { createIntersectionObserverFake } from '@lcabrera/ui/utils/tests/createIntersectionObserverFake.util';
import { act, cleanup, render, screen, waitFor } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import * as loans from './root';

const Stub = createRoutesStub([{ Component: loans.default, path: '/loans' }]);
const observer = createIntersectionObserverFake();

beforeEach(async () => {
  observer.install();

  await act(async () => {
    render(<Stub initialEntries={['/loans']} />);
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('loans route', () => {
  it('links each book, also of a later page, to another page', async () => {
    const hrefOf = (name: string) =>
      screen.getByRole('link', { name }).getAttribute('href');

    expect(hrefOf('Book 1')).toBe('/swatches');
    expect(screen.queryByRole('link', { name: 'Book 21' })).toBeNull();

    act(() => {
      observer.trigger(true);
    });

    await waitFor(() => {
      expect(hrefOf('Book 21')).toBe('/swatches');
    });
  });

  it('names the table and the page', () => {
    expect(screen.getAllByText('Loans')).not.toHaveLength(0);
    expect(loans.meta()).toEqual([{ title: 'Loans - Data Dashboard' }]);
  });
});
