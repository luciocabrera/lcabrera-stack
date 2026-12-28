// @vitest-environment jsdom

import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { AGENDA_PAGE_EVENTS } from './AgendaPage.constants';
import * as agenda from './root';

const Stub = createRoutesStub([{ Component: agenda.default, path: '/agenda' }]);

const MONDAY = [
  'Beard trim, Paid, Bartholomew Lindqvist, 9:00 – 9:30 AM',
  'Blow dry with a treatment for dry ends and a second look at the colour in daylight, Ana, 11:00 AM – 12:00 PM, part 2 of 2',
  'Colour, Cleo, 10:00 – 11:00 AM, part 1 of 2',
  'Fringe, Ana, 1:00 – 1:30 PM',
  'Haircut, Ana, 9:00 – 9:30 AM',
  'Last cut, New client, Ana, 5:30 – 6:00 PM',
  'Late shave, Bartholomew Lindqvist, 5:30 – 6:00 PM',
  'Time off: Lunch, Cleo, 2:00 – 3:00 PM',
];

const renderAt = async (path: string) => {
  render(<Stub initialEntries={[path]} />);

  return screen.findByRole('grid', { name: 'Bookings' });
};

const readBlocks = (grid: HTMLElement) =>
  within(grid)
    .getAllByRole('button')
    .map((block) => block.getAttribute('aria-label')?.replaceAll(/\s/gu, ' '))
    .toSorted((first = '', second = '') => first.localeCompare(second));

beforeEach(() => {
  Object.assign(HTMLElement.prototype, {
    hidePopover: vi.fn(),
    showPopover: vi.fn(),
  });
});

afterEach(cleanup);

describe('the agenda route', () => {
  it('shows the whole week by default', async () => {
    const grid = await renderAt('/agenda');

    expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(
      'Agenda',
    );
    expect(readBlocks(grid)).toEqual(
      [
        ...MONDAY,
        'Sunday shave, Bartholomew Lindqvist, 5:30 – 6:00 PM',
        'Sunday trim, Bartholomew Lindqvist, 9:00 – 9:30 AM',
      ].toSorted((first, second) => first.localeCompare(second)),
    );
  });

  it('shows one day when the query asks for it', async () => {
    expect(readBlocks(await renderAt('/agenda?view=day'))).toEqual(MONDAY);
  });

  it('draws a mark with an icon as that icon, and one without as its label', async () => {
    const grid = await renderAt('/agenda?view=day');
    const paid = within(grid).getByRole('button', { name: /^Beard trim/u });
    const newClient = within(grid).getByRole('button', { name: /^Last cut/u });

    expect(within(paid).getByRole('img', { name: 'Paid' }).textContent).toBe(
      '',
    );
    expect(paid.textContent).not.toContain('Paid');
    expect(within(newClient).queryByRole('img')).toBeNull();
    expect(newClient.textContent).toContain('New client');
  });

  it('shows only the resources the query names', async () => {
    const grid = await renderAt('/agenda?view=day&resource=ana&resource=cleo');

    expect(readBlocks(grid)).toEqual(
      MONDAY.filter((name) => !name.includes('Bartholomew')),
    );
  });

  it('names only the resource whose label the query gives', async () => {
    const grid = await renderAt('/agenda?view=day&label-cleo=Clementine');

    for (const name of ['Ana', 'Clementine', 'Bartholomew Lindqvist']) {
      expect(within(grid).getByRole('columnheader', { name })).toBeTruthy();
    }

    expect(
      within(grid).queryByRole('columnheader', { name: 'Cleo' }),
    ).toBeNull();
  });

  it('draws the avatar of a resource on its colour', async () => {
    const grid = await renderAt('/agenda?view=day');
    const colors = ['Ana', 'Bartholomew Lindqvist'].map((name) =>
      within(grid)
        .getByRole('columnheader', { name })
        .querySelector('[aria-hidden="true"]')
        ?.getAttribute('style'),
    );

    expect(colors[0]).toContain('#2f855a');
    expect(colors[1]).toContain('#fffde7');
  });

  it('opens the details of the block that was selected, with a button that closes them', async () => {
    const grid = await renderAt('/agenda?view=day');
    const block = within(grid).getByRole('button', { name: /^Last cut/u });

    fireEvent.click(block);

    const details = screen.getByRole('dialog', { hidden: true });

    expect(within(details).getByText('Last cut').tagName).toBe('P');

    fireEvent.click(
      within(details).getByRole('button', { hidden: true, name: 'Close' }),
    );

    expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
    expect(document.activeElement).toBe(block);
  });

  it('opens no details for time off', async () => {
    const grid = await renderAt('/agenda?view=day');

    fireEvent.click(within(grid).getByRole('button', { name: /Lunch/u }));

    expect(screen.queryByRole('dialog', { hidden: true })).toBeNull();
  });

  it('keys each mark within its booking by what it stands for', () => {
    expect(
      AGENDA_PAGE_EVENTS.flatMap(({ label, marks = [] }) =>
        marks.map(({ key }) => [label, key]),
      ),
    ).toEqual([
      ['Beard trim', 'paid'],
      ['Last cut', 'new'],
    ]);
  });

  it('names the page', () => {
    expect(agenda.meta()).toEqual([
      { title: 'Agenda - Data Dashboard' },
      {
        content: 'A day or a week of bookings whose blocks open their details',
        name: 'description',
      },
    ]);
  });
});
