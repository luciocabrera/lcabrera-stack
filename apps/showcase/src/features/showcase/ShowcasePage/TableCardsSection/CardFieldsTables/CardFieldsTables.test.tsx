// @vitest-environment jsdom

import { createIntersectionObserverFake } from '@lcabrera/ui/utils/tests/createIntersectionObserverFake.util';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { CardFieldsTables } from './CardFieldsTables.component';
import { VISIT_COLUMNS } from './CardFieldsTables.constants';

const observer = createIntersectionObserverFake();

const rowsOf = (list: string) => [
  ...within(screen.getByTestId(list))
    .getByTestId('table-body')
    .querySelectorAll(':scope > tr'),
];

const labelsOf = (row: Element | undefined) =>
  [...(row?.querySelectorAll('[data-testid="table-card-label"]') ?? [])].map(
    ({ textContent }) => textContent,
  );

beforeEach(async () => {
  observer.install();

  const Stub = createRoutesStub([{ Component: CardFieldsTables, path: '/' }]);

  await act(async () => {
    render(<Stub />);
  });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe('CardFieldsTables', () => {
  it('has the columns of a visit in both wide tables', () => {
    for (const list of ['visits', 'visits-paged'])
      expect(
        within(screen.getByTestId(list))
          .getAllByRole('columnheader')
          .map(({ textContent }) =>
            textContent.replace(/(?<label>.+)\k<label> column actions$/u, '$1'),
          ),
      ).toStrictEqual(VISIT_COLUMNS.map(({ label }) => label));

    expect(
      VISIT_COLUMNS.filter(({ isPrimaryKey }) => isPrimaryKey).map(
        ({ key }) => key,
      ),
    ).toStrictEqual(['id']);
  });

  it.each(['visits', 'visits-paged'])(
    'gives the cards of %s the time as one field and a number to call',
    (list) => {
      const [first, , third] = rowsOf(list);

      expect(labelsOf(first)).toStrictEqual([
        'Day',
        'Time',
        'Call',
        'Work',
        'To pay',
        'Notes',
      ]);
      expect(first?.textContent).toContain('Time9:00 to 9:45');
      expect(first?.querySelector('a[href="tel:555-0101"]')).not.toBeNull();
      expect(third?.querySelector('a[href^="tel:"]')).toBeNull();
      expect(
        within(screen.getByTestId(list))
          .getAllByRole('link', { name: 'Open: Robin de Vries' })[0]
          ?.getAttribute('href'),
      ).toBe('/?visit=1');
    },
  );

  it('marks a visit that is done', () => {
    const [planned, , done] = rowsOf('visits');

    expect(planned?.textContent).toContain('Planned');
    expect(done?.textContent).toContain('Done');
  });

  it('loads the other visits in pages of 10', async () => {
    expect(rowsOf('visits')).toHaveLength(4);
    expect(rowsOf('visits-paged')).toHaveLength(10);

    await act(async () => {
      observer.trigger(true);
    });

    expect(rowsOf('visits-paged')).toHaveLength(20);
    expect(screen.getAllByText('All visits').length).toBeGreaterThan(0);
  });
});
