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

import * as agenda from './root';

const Stub = createRoutesStub([{ Component: agenda.default, path: '/agenda' }]);

const MONDAY = [
  'Beard trim, Bartholomew Lindqvist, 9:00 – 10:00 AM',
  'Colour, Cleo, 10:00 – 11:00 AM',
  'Haircut, Ana, 9:30 – 10:00 AM',
  'Last cut, Ana, 5:30 – 6:00 PM',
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
    expect(readBlocks(grid)).toEqual([
      ...MONDAY,
      'Sunday shave, Bartholomew Lindqvist, 11:00 AM – 12:00 PM',
    ]);
  });

  it('shows one day when the query asks for it', async () => {
    expect(readBlocks(await renderAt('/agenda?view=day'))).toEqual(MONDAY);
  });

  it('opens the details of the block that was selected', async () => {
    const grid = await renderAt('/agenda?view=day');

    fireEvent.click(within(grid).getByRole('button', { name: /^Last cut/u }));

    expect(screen.getByRole('dialog', { hidden: true }).textContent).toBe(
      'Last cut',
    );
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
