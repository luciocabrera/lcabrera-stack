// @vitest-environment jsdom

import type { StyleXStyles } from '@stylexjs/stylex';

import * as stylex from '@stylexjs/stylex';
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { Profiler } from 'react';
import { createRoutesStub, MemoryRouter } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  expectTypeOf,
  it,
  vi,
} from 'vite-plus/test';

import type { TranslationOverrides } from '#ui/contexts/TranslationsContext';

import {
  DEFAULT_TRANSLATIONS,
  TranslationsProvider,
} from '#ui/contexts/TranslationsContext';
import { accessibility } from '#ui/design-system/tokens/commons.stylex';
import { scrollRoom } from '#ui/design-system/tokens/scrollRoom.stylex';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import type { AgendaEvent, AgendaProps, AgendaResource } from './Agenda.types';

import { Agenda } from './Agenda.component';
import { agendaFixtureStyles, agendaTheme } from './Agenda.fixtures.stylex';
import { agendaStyles, agendaToneStyles } from './Agenda.stylex';

const RESOURCES: readonly AgendaResource[] = [
  { id: 'ana', label: 'Ana' },
  { color: 'tomato', id: 'ben', label: 'Ben' },
  { id: 'cleo', label: 'Cleo' },
];

const ZONE = 'Europe/Amsterdam';

type BookingArgs = {
  readonly date?: string;
  readonly end: string;
  readonly id: string;
  readonly kind?: AgendaEvent['kind'];
  readonly label?: string;
  readonly offset?: string;
  readonly resourceId: string;
  readonly start: string;
};

const booking = ({
  date = '2026-12-07',
  end,
  id,
  kind = 'booking',
  label = `Booking ${id}`,
  offset = '+01:00',
  resourceId,
  start,
}: BookingArgs): AgendaEvent => ({
  end: `${date}T${end}:00${offset}`,
  id,
  kind,
  label,
  resourceId,
  start: `${date}T${start}:00${offset}`,
});

type CellPosition = {
  readonly column: number;
  readonly row: number;
};

type RenderArgs = Partial<AgendaProps> & {
  readonly locale?: string;
  readonly translations?: TranslationOverrides;
};

const agendaTree = ({
  locale = 'en-GB',
  translations,
  ...props
}: RenderArgs = {}) => (
  <MemoryRouter>
    <TranslationsProvider locale={locale} translations={translations}>
      <Agenda
        date='2026-12-07'
        endHour={11}
        label='Bookings'
        resources={RESOURCES}
        startHour={9}
        timeZone={ZONE}
        view='day'
        {...props}
      />
    </TranslationsProvider>
  </MemoryRouter>
);

const renderAgenda = (args: RenderArgs = {}) => render(agendaTree(args));

const LinkedAgenda = () => (
  <TranslationsProvider locale='en-GB'>
    <Agenda
      date='2026-12-07'
      endHour={10}
      getSlotHref={({ date, resource, time }) =>
        `/book?date=${date}&time=${time}&resource=${resource.id}`
      }
      label='Bookings'
      resources={RESOURCES}
      startHour={9}
      timeZone={ZONE}
      view='day'
    />
  </TranslationsProvider>
);

const BookingForm = () => <p>Booking form</p>;

const getGrid = (container: HTMLElement) => {
  const table = container.querySelector('table');

  if (table === null) throw new Error('No table rendered');

  return table;
};

const getResourceHeaders = (container: HTMLElement) =>
  [...(getGrid(container).tHead?.rows[1]?.cells ?? [])].map(
    (cell) => cell.textContent,
  );

const getRowLabels = (container: HTMLElement) =>
  [...(getGrid(container).tBodies[0]?.rows ?? [])].map(
    (row) => row.cells[0]?.textContent,
  );

const getPosition = (element: Element) => {
  const cell = element.closest('td');
  const row = cell?.parentElement;

  return {
    column: (cell?.cellIndex ?? 0) - 1,
    row: row instanceof HTMLTableRowElement ? row.sectionRowIndex : -1,
  };
};

const getPlacement = (element: Element) =>
  element.closest('td > div')?.getAttribute('style') ?? '';

const getTabStops = (container: HTMLElement) =>
  [...container.querySelectorAll('[data-agenda-target][tabindex="0"]')].map(
    (element) => element.getAttribute('aria-label'),
  );

const getFocusedName = () =>
  globalThis.document.activeElement?.getAttribute('aria-label');

type SlotNameArgs = {
  readonly resource: string;
  readonly times: string;
};

const slot = ({ resource, times }: SlotNameArgs) =>
  `${resource}, Monday 7 December, ${times}`;

const renderStyledWeek = () =>
  renderAgenda({
    endHour: 10,
    openRanges: [
      {
        end: '2026-12-08T10:00:00+01:00',
        resourceId: 'ana',
        start: '2026-12-08T09:30:00+01:00',
      },
    ],
    slotMinutes: 30,
    startHour: 9,
    today: '2026-12-08',
    view: 'week',
  });

const getBodyCell = ({ column, row }: CellPosition) =>
  getGrid(document.body).tBodies[0]?.rows[row]?.cells[column + 1];

const focusTarget = (name: string) => {
  const target = screen.getByRole('button', { name });

  act(() => {
    target.focus();
  });

  return target;
};

const getHeadRows = (container: HTMLElement) => {
  const [dayRow, resourceRow] = getGrid(container).tHead?.rows ?? [];

  return [[...(dayRow?.cells ?? [])].slice(1), [...(resourceRow?.cells ?? [])]];
};

const getHeader = (name: string) => screen.getByRole('columnheader', { name });

const focusHeader = (header: HTMLElement | undefined) => {
  act(() => {
    header?.focus();
  });
};

const getTooltip = (header: Element | undefined) =>
  header?.querySelector('[role="tooltip"]') ?? undefined;

const pressKey = (key: string) =>
  fireEvent.keyDown(globalThis.document.activeElement ?? document.body, {
    key,
  });

const renderEventDetails = (event: AgendaEvent) => (
  <p>
    <a href={`#${event.id}`}>Details of {event.label}</a>
  </p>
);

const renderClosable: NonNullable<AgendaProps['renderEventDetails']> = (
  event,
  { close },
) => (
  <button onClick={close} type='button'>
    Close {event.label}
  </button>
);

const getBlock = (id: string) => {
  const block = screen
    .getAllByRole('button')
    .find((button) =>
      button.getAttribute('aria-label')?.startsWith(`Booking ${id},`),
    );

  if (block === undefined) throw new Error(`No block for ${id}`);

  return block;
};

const classOf = (style: StyleXStyles) =>
  stylex.props(style).className?.split(' ').at(-1) ?? '';

const listHighlighted = () =>
  ['wash', 'dry', 'trim'].filter((id) =>
    getBlock(id).classList.contains(classOf(agendaStyles.eventGrouped)),
  );

const queryDetails = () => screen.queryByRole('dialog');

type ClickLanding = {
  readonly getTarget: () => HTMLElement;
  readonly title: string;
};

type GridChange = {
  readonly change: string;
  readonly from: Partial<AgendaProps>;
  readonly to: Partial<AgendaProps>;
};

type MeasureWidthArgs = {
  readonly element: Element;
  readonly measured: number;
};

const measureWidth = ({ element, measured }: MeasureWidthArgs) =>
  element.isConnected ? measured : 0;

const showPopover = vi.fn();
const hidePopover = vi.fn();

const displayPopovers = () => {
  hidePopover.mockImplementation(function hide(this: HTMLElement) {
    this.style.removeProperty('display');
  });
  showPopover.mockImplementation(function show(this: HTMLElement) {
    this.style.setProperty('display', 'block');
  });
};

const runTimers = () => {
  act(() => {
    vi.runAllTimers();
  });
};

beforeEach(() => {
  hidePopover.mockReset();
  showPopover.mockReset();
  Object.defineProperties(HTMLElement.prototype, {
    hidePopover: { configurable: true, value: hidePopover },
    showPopover: { configurable: true, value: showPopover },
  });
});

afterEach(() => {
  cleanup();
  Reflect.deleteProperty(HTMLElement.prototype, 'showPopover');
  Reflect.deleteProperty(HTMLElement.prototype, 'hidePopover');
  vi.restoreAllMocks();
});

describe('Agenda', () => {
  describe('the day view', () => {
    it('draws one column per resource and a slot row from the start hour to the end hour', () => {
      const { container } = renderAgenda();

      expect(getResourceHeaders(container)).toEqual(['Ana', 'Ben', 'Cleo']);
      expect(getRowLabels(container)).toEqual([
        '09:00',
        '09:15',
        '09:30',
        '09:45',
        '10:00',
        '10:15',
        '10:30',
        '10:45',
      ]);
    });

    it('places each event in its resource column at its time', () => {
      renderAgenda({
        events: [
          booking({ end: '10:00', id: 'a', resourceId: 'ana', start: '09:30' }),
          booking({
            end: '10:45',
            id: 'c',
            resourceId: 'cleo',
            start: '10:00',
          }),
        ],
      });

      const first = screen.getByRole('button', { name: /^Booking a,/u });
      const second = screen.getByRole('button', { name: /^Booking c,/u });

      expect(getPosition(first)).toEqual({ column: 0, row: 2 });
      expect(getPlacement(first)).toContain('--x-blockSize: calc(2 *');
      expect(getPosition(second)).toEqual({ column: 2, row: 4 });
      expect(getPlacement(second)).toContain('--x-blockSize: calc(3 *');
    });

    it('draws overlapping events side by side and a separate one at full width', () => {
      renderAgenda({
        events: [
          booking({ end: '10:00', id: 'x', resourceId: 'ben', start: '09:00' }),
          booking({ end: '10:30', id: 'y', resourceId: 'ben', start: '09:30' }),
          booking({ end: '11:00', id: 'z', resourceId: 'ben', start: '10:30' }),
        ],
      });

      const placements = [/^Booking x,/u, /^Booking y,/u, /^Booking z,/u].map(
        (name) => getPlacement(screen.getByRole('button', { name })),
      );

      expect(placements[0]).toContain(
        '--x-insetInlineStart: calc(0 * 100% / 2)',
      );
      expect(placements[1]).toContain(
        '--x-insetInlineStart: calc(1 * 100% / 2)',
      );
      expect(placements[1]).toContain('--x-inlineSize: calc(100% / 2)');
      expect(placements[2]).toContain('--x-inlineSize: calc(100% / 1)');
    });

    it('draws a colour marker beside a resource that has one, hidden from assistive technology', () => {
      const { container } = renderAgenda();
      const markers = [...(getGrid(container).tHead?.rows[1]?.cells ?? [])].map(
        (cell) => cell.querySelector('span'),
      );

      expect(markers.map((marker) => marker !== null)).toEqual([
        false,
        true,
        false,
      ]);
      expect(markers[1]?.getAttribute('aria-hidden')).toBe('true');
      expect(markers[1]?.getAttribute('style')).toContain('tomato');
    });

    it('draws an avatar in place of the marker for a resource that gives one, and keeps its name', () => {
      const { container } = renderAgenda({
        resources: [
          { avatar: {}, color: '#2f855a', id: 'ana', label: 'Ana Ruiz' },
          {
            avatar: {
              sizes: '24px',
              src: '/ben-96.webp',
              srcSet: '/ben-96.webp 96w',
            },
            id: 'ben',
            label: 'Ben',
          },
          { color: 'tomato', id: 'cleo', label: 'Cleo' },
        ],
      });
      const cells = [...(getGrid(container).tHead?.rows[1]?.cells ?? [])];
      const [initials, picture, marker] = cells.map((cell) =>
        cell.querySelector<HTMLElement>('[aria-hidden="true"]'),
      );

      expect(initials?.textContent).toBe('AR');
      expect(initials?.getAttribute('style')).toContain('#2f855a');
      expect(cells[0]?.querySelector('img')).toBeNull();
      expect(
        ['sizes', 'src', 'srcset'].map((attribute) =>
          picture?.querySelector('img')?.getAttribute(attribute),
        ),
      ).toEqual(['24px', '/ben-96.webp', '/ben-96.webp 96w']);
      expect(marker?.textContent).toBe('');
      for (const name of ['Ana Ruiz', 'Ben', 'Cleo']) {
        expect(screen.getByRole('columnheader', { name })).toBeTruthy();
      }
    });

    it('takes the initials of an avatar from its own name, and keeps the label as the text', () => {
      const { container } = renderAgenda({
        resources: [
          {
            avatar: { name: 'Laura Gómez' },
            id: 'ana',
            label: 'Laura Gómez · Disabled',
          },
        ],
      });

      expect(
        getGrid(container).tHead?.querySelector('[aria-hidden="true"]')
          ?.textContent,
      ).toBe('LG');
      expect(
        screen.getByRole('columnheader', { name: 'Laura Gómez · Disabled' }),
      ).toBeTruthy();
    });

    it('derives the hours from the open and booked minutes when none are given', () => {
      const { container } = renderAgenda({
        endHour: undefined,
        events: [
          booking({ end: '14:10', id: 'a', resourceId: 'ana', start: '13:00' }),
        ],
        openRanges: [
          {
            end: '2026-12-07T13:30:00+01:00',
            resourceId: 'ben',
            start: '2026-12-07T12:45:00+01:00',
          },
        ],
        startHour: undefined,
      });

      expect(getRowLabels(container).at(0)).toBe('12:00');
      expect(getRowLabels(container).at(-1)).toBe('14:45');
    });
  });

  describe('the week view', () => {
    it.each([
      { first: '2026-12-07', last: '2026-12-13', weekStartsOn: 1 as const },
      { first: '2026-12-06', last: '2026-12-12', weekStartsOn: 0 as const },
    ])(
      'draws seven days from $first for each resource',
      ({ first, last, weekStartsOn }) => {
        const { container } = renderAgenda({
          date: '2026-12-09',
          view: 'week',
          weekStartsOn,
        });
        const days = [...container.querySelectorAll(':scope thead time')];

        expect(days.map((day) => day.getAttribute('datetime'))).toHaveLength(7);
        expect(days.at(0)?.getAttribute('datetime')).toBe(first);
        expect(days.at(-1)?.getAttribute('datetime')).toBe(last);
        expect(
          days.map((day) => day.closest('th')?.getAttribute('colspan')),
        ).toEqual(Array.from({ length: 7 }, () => '3'));
        expect(getResourceHeaders(container)).toEqual(
          Array.from({ length: 7 }, () => ['Ana', 'Ben', 'Cleo']).flat(),
        );
        expect(
          [...(getGrid(container).tBodies[0]?.rows ?? [])].map(
            (row) => row.cells.length,
          ),
        ).toEqual(Array.from({ length: 8 }, () => 1 + 7 * RESOURCES.length));
      },
    );

    it('puts an event in the column of its day and its resource', () => {
      renderAgenda({
        date: '2026-12-09',
        events: [
          booking({
            date: '2026-12-10',
            end: '10:30',
            id: 'thu',
            resourceId: 'ben',
            start: '10:00',
          }),
        ],
        view: 'week',
      });

      expect(
        getPosition(screen.getByRole('button', { name: /^Booking thu,/u })),
      ).toEqual({ column: 10, row: 4 });
    });
  });

  describe('selection', () => {
    const BEN_AT_915 = {
      date: '2026-12-07',
      end: new Date('2026-12-07T08:30:00Z'),
      resource: RESOURCES[1],
      start: new Date('2026-12-07T08:15:00Z'),
      time: '09:15',
    };

    it('reports a free slot that is clicked', () => {
      const onSelectSlot = vi.fn();

      renderAgenda({ onSelectSlot });
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Ben, Monday 7 December, 09:15–09:30',
        }),
      );

      expect(onSelectSlot).toHaveBeenCalledExactlyOnceWith(BEN_AT_915);
    });

    it('reaches a free slot with the arrow keys and reports it when its native button is activated', () => {
      const onSelectSlot = vi.fn();

      renderAgenda({ onSelectSlot });

      const start = focusTarget('Ana, Monday 7 December, 09:00–09:15');

      fireEvent.keyDown(start, { key: 'ArrowRight' });
      fireEvent.keyDown(document.activeElement ?? start, { key: 'ArrowDown' });

      const reached = document.activeElement;

      expect(reached?.getAttribute('aria-label')).toBe(
        'Ben, Monday 7 December, 09:15–09:30',
      );
      expect(reached?.tagName).toBe('BUTTON');
      expect(reached?.getAttribute('type')).toBe('button');

      fireEvent.click(reached ?? start);

      expect(onSelectSlot).toHaveBeenCalledExactlyOnceWith(BEN_AT_915);
    });

    it('turns a free slot into a link the router follows', async () => {
      const Stub = createRoutesStub([
        { Component: LinkedAgenda, path: '/' },
        { Component: BookingForm, path: '/book' },
      ]);

      render(<Stub initialEntries={['/']} />);

      const link = await screen.findByRole('link', {
        name: 'Ben, Monday 7 December, 09:15–09:30',
      });

      expect(link.getAttribute('href')).toBe(
        '/book?date=2026-12-07&time=09:15&resource=ben',
      );

      fireEvent.click(link);

      expect(await screen.findByText('Booking form')).toBeTruthy();
    });

    it('reports the event of a block that is clicked', () => {
      const onSelectEvent = vi.fn();
      const event = booking({
        end: '10:00',
        id: 'a',
        resourceId: 'ana',
        start: '09:30',
      });

      renderAgenda({ events: [event], onSelectEvent });
      fireEvent.click(screen.getByRole('button', { name: /^Booking a,/u }));

      expect(onSelectEvent).toHaveBeenCalledExactlyOnceWith(event);
    });

    it('leaves Enter on a focused block to its native button, which reports the event', () => {
      const onSelectEvent = vi.fn();
      const event = booking({
        end: '10:00',
        id: 'a',
        resourceId: 'ana',
        start: '09:30',
      });

      renderAgenda({ events: [event], onSelectEvent });

      const block = focusTarget('Booking a, Ana, 09:30–10:00');

      expect(fireEvent.keyDown(block, { key: 'Enter' })).toBe(true);
      expect(block.tagName).toBe('BUTTON');
      expect(block.getAttribute('type')).toBe('button');

      fireEvent.click(block);

      expect(onSelectEvent).toHaveBeenCalledExactlyOnceWith(event);
    });

    it('offers no control on a busy or a closed slot, and none without a way to select', () => {
      const { container } = renderAgenda({
        events: [
          booking({ end: '09:30', id: 'b', resourceId: 'ben', start: '09:00' }),
        ],
        onSelectSlot: vi.fn(),
        openRanges: [
          {
            end: '2026-12-07T11:00:00+01:00',
            resourceId: 'ana',
            start: '2026-12-07T09:30:00+01:00',
          },
          {
            end: '2026-12-07T11:00:00+01:00',
            resourceId: 'ben',
            start: '2026-12-07T09:00:00+01:00',
          },
        ],
      });
      const names = [...container.querySelectorAll('[data-agenda-target]')].map(
        (element) => element.getAttribute('aria-label') ?? '',
      );

      expect(names.filter((name) => name.startsWith('Ana'))).toHaveLength(6);
      expect(names.filter((name) => name.startsWith('Ben,'))).toHaveLength(6);
      expect(names.filter((name) => name.startsWith('Cleo'))).toHaveLength(0);
      expect(container.querySelector('td')?.textContent).toBe('Closed');

      cleanup();

      const { container: bare } = renderAgenda();

      expect(screen.queryAllByRole('button')).toEqual([]);
      expect(getGrid(bare).getAttribute('role')).toBeNull();
    });
  });

  describe('the keyboard', () => {
    const KEYBOARD_EVENTS = [
      booking({ end: '09:45', id: 'k', resourceId: 'ben', start: '09:15' }),
    ];
    const BLOCK = 'Booking k, Ben, 09:15–09:45';

    const renderKeyboardAgenda = () =>
      renderAgenda({
        endHour: 10,
        events: KEYBOARD_EVENTS,
        onSelectSlot: vi.fn(),
      });

    it.each([
      {
        end: slot({ resource: 'Ana', times: '09:15–09:30' }),
        key: 'ArrowDown',
        start: slot({ resource: 'Ana', times: '09:00–09:15' }),
      },
      {
        end: BLOCK,
        key: 'ArrowRight',
        start: slot({ resource: 'Ana', times: '09:15–09:30' }),
      },
      {
        end: slot({ resource: 'Ben', times: '09:45–10:00' }),
        key: 'ArrowDown',
        start: BLOCK,
      },
      {
        end: slot({ resource: 'Ben', times: '09:00–09:15' }),
        key: 'ArrowUp',
        start: BLOCK,
      },
      {
        end: slot({ resource: 'Ana', times: '09:45–10:00' }),
        key: 'ArrowLeft',
        start: slot({ resource: 'Ben', times: '09:45–10:00' }),
      },
      {
        end: slot({ resource: 'Ana', times: '09:30–09:45' }),
        key: 'Home',
        start: slot({ resource: 'Cleo', times: '09:30–09:45' }),
      },
      {
        end: slot({ resource: 'Cleo', times: '09:30–09:45' }),
        key: 'End',
        start: slot({ resource: 'Ana', times: '09:30–09:45' }),
      },
      {
        end: slot({ resource: 'Ana', times: '09:45–10:00' }),
        key: 'PageDown',
        start: slot({ resource: 'Ana', times: '09:00–09:15' }),
      },
      {
        end: slot({ resource: 'Ana', times: '09:00–09:15' }),
        key: 'PageUp',
        start: slot({ resource: 'Ana', times: '09:45–10:00' }),
      },
    ])('$key moves focus and the tab stop to $end', ({ end, key, start }) => {
      const { container } = renderKeyboardAgenda();
      const from = focusTarget(start);

      expect(fireEvent.keyDown(from, { key })).toBe(false);
      expect(getFocusedName()).toBe(end);
      expect(getTabStops(container)).toEqual([end]);
    });

    it.each([
      {
        end: slot({ resource: 'Ana', times: '09:00–09:15' }),
        key: 'Home',
        modifier: { ctrlKey: true },
      },
      {
        end: slot({ resource: 'Cleo', times: '09:45–10:00' }),
        key: 'End',
        modifier: { metaKey: true },
      },
    ])(
      '$key with a modifier moves to the corner $end',
      ({ end, key, modifier }) => {
        renderKeyboardAgenda();

        fireEvent.keyDown(focusTarget(BLOCK), { key, ...modifier });

        expect(getFocusedName()).toBe(end);
      },
    );

    it('gives the grid a single tab stop on its first target', () => {
      const { container } = renderKeyboardAgenda();

      expect(getGrid(container).getAttribute('role')).toBe('grid');
      expect(getGrid(container).getAttribute('aria-label')).toBe('Bookings');
      expect(getTabStops(container)).toEqual([
        slot({ resource: 'Ana', times: '09:00–09:15' }),
      ]);
      expect(
        new Set(
          [...container.querySelectorAll('[data-agenda-target]')].map(
            (element) => element.getAttribute('tabindex'),
          ),
        ),
      ).toEqual(new Set(['-1', '0']));
    });

    it.each([
      { key: 'ArrowLeft', modifier: {} },
      { key: 'ArrowDown', modifier: { altKey: true } },
      { key: 'Enter', modifier: {} },
      { key: 'a', modifier: {} },
    ])(
      'leaves $key to the browser where it moves nothing',
      ({ key, modifier }) => {
        renderKeyboardAgenda();

        const from = focusTarget(
          slot({ resource: 'Ana', times: '09:00–09:15' }),
        );

        expect(fireEvent.keyDown(from, { key, ...modifier })).toBe(true);
        expect(document.activeElement).toBe(from);
      },
    );

    it('moves the tab stop to a target focused by the pointer', () => {
      const { container } = renderKeyboardAgenda();

      focusTarget(BLOCK);

      expect(getTabStops(container)).toEqual([BLOCK]);
    });

    describe('in the head', () => {
      const MONDAY = 'Mon 7 Dec';

      it('moves up from the first row to the resource header and the day header, and back down the same way', () => {
        renderKeyboardAgenda();

        const from = focusTarget(
          slot({ resource: 'Ben', times: '09:00–09:15' }),
        );

        expect(fireEvent.keyDown(from, { key: 'ArrowUp' })).toBe(false);
        expect(document.activeElement).toBe(getHeader('Ben'));
        expect(pressKey('ArrowUp')).toBe(false);
        expect(document.activeElement).toBe(getHeader(MONDAY));
        expect(pressKey('ArrowUp')).toBe(true);
        expect(document.activeElement).toBe(getHeader(MONDAY));

        pressKey('ArrowDown');

        expect(document.activeElement).toBe(getHeader('Ben'));

        pressKey('ArrowDown');

        expect(getFocusedName()).toBe(
          slot({ resource: 'Ben', times: '09:00–09:15' }),
        );
      });

      it('moves along the resource row, and down from the day to the resource header last focused', () => {
        renderKeyboardAgenda();
        focusHeader(getHeader('Ana'));

        expect(pressKey('ArrowLeft')).toBe(true);
        expect(pressKey('ArrowRight')).toBe(false);
        expect(document.activeElement).toBe(getHeader('Ben'));

        pressKey('ArrowRight');

        expect(document.activeElement).toBe(getHeader('Cleo'));
        expect(pressKey('ArrowRight')).toBe(true);

        pressKey('ArrowUp');
        pressKey('ArrowDown');

        expect(document.activeElement).toBe(getHeader('Cleo'));

        pressKey('ArrowLeft');

        expect(document.activeElement).toBe(getHeader('Ben'));
      });

      it('moves down from a day header to its first resource, or to the column of the target last focused', () => {
        renderKeyboardAgenda();
        focusHeader(getHeader(MONDAY));
        pressKey('ArrowDown');

        expect(document.activeElement).toBe(getHeader('Ana'));

        focusTarget(slot({ resource: 'Cleo', times: '09:30–09:45' }));
        focusHeader(getHeader(MONDAY));
        pressKey('ArrowDown');

        expect(document.activeElement).toBe(getHeader('Cleo'));
      });

      it('moves along the day row of a week, and down to the resource nearest the column it came from', () => {
        const { container } = renderAgenda({
          onSelectSlot: vi.fn(),
          view: 'week',
        });
        const [dayRow = [], resourceRow = []] = getHeadRows(container);

        focusHeader(resourceRow[1]);
        pressKey('ArrowUp');

        expect(document.activeElement).toBe(dayRow[0]);
        expect(pressKey('ArrowLeft')).toBe(true);

        pressKey('ArrowRight');

        expect(document.activeElement).toBe(dayRow[1]);

        pressKey('ArrowDown');

        expect(document.activeElement).toBe(resourceRow[3]);

        focusHeader(resourceRow[7]);
        pressKey('ArrowUp');
        pressKey('ArrowLeft');
        pressKey('ArrowDown');

        expect(document.activeElement).toBe(resourceRow[5]);

        focusHeader(resourceRow[3]);
        pressKey('ArrowUp');

        expect(document.activeElement).toBe(dayRow[1]);

        focusHeader(dayRow[6]);

        expect(pressKey('ArrowRight')).toBe(true);
      });

      it('reaches every header with one tab stop for the grid, and leaves Enter and Space on a header to the browser', () => {
        const { container } = renderKeyboardAgenda();
        const thead = getGrid(container).tHead ?? document.body;
        const headers = getHeadRows(container).flat();

        expect(
          headers.map((cell) => [
            cell.getAttribute('tabindex'),
            cell.getAttribute('aria-current'),
          ]),
        ).toEqual(Array.from({ length: 4 }, () => ['-1', null]));
        expect(getTabStops(container)).toEqual([
          slot({ resource: 'Ana', times: '09:00–09:15' }),
        ]);

        const ben = getHeader('Ben');

        focusHeader(ben);

        expect(container.querySelectorAll('[tabindex="0"]')).toHaveLength(1);
        expect(ben.getAttribute('tabindex')).toBe('0');
        expect(within(thead).queryAllByRole('button')).toEqual([]);
        expect(pressKey('Enter')).toBe(true);
        expect(pressKey(' ')).toBe(true);
        expect(document.activeElement).toBe(ben);
      });
    });
  });

  describe('time zones', () => {
    it.each([
      { date: '2026-03-28', instant: '2026-03-28T09:00:00Z', timeZone: ZONE },
      { date: '2026-03-29', instant: '2026-03-29T08:00:00Z', timeZone: ZONE },
      { date: '2026-10-25', instant: '2026-10-25T09:00:00Z', timeZone: ZONE },
      {
        date: '2026-03-08',
        instant: '2026-03-08T14:00:00Z',
        timeZone: 'America/New_York',
      },
      {
        date: '2026-11-01',
        instant: '2026-11-01T15:00:00Z',
        timeZone: 'America/New_York',
      },
    ])(
      'places an event at 10:00 on the wall clock of $timeZone on $date',
      ({ date, instant, timeZone }) => {
        renderAgenda({
          date,
          endHour: 12,
          events: [
            {
              end: new Date(Date.parse(instant) + 1_800_000),
              id: 'w',
              kind: 'booking',
              label: 'Wall clock',
              resourceId: 'ana',
              start: instant,
            },
          ],
          startHour: 8,
          timeZone,
        });

        const block = screen.getByRole('button', { name: /^Wall clock,/u });

        expect(getPosition(block)).toEqual({ column: 0, row: 8 });
        expect(block.getAttribute('aria-label')).toBe(
          'Wall clock, Ana, 10:00–10:30',
        );
      },
    );

    it('closes the slots of the hour the clocks skip, and starts the next one after the change', () => {
      const onSelectSlot = vi.fn();
      const { container } = renderAgenda({
        date: '2026-03-29',
        endHour: 4,
        onSelectSlot,
        resources: [RESOURCES[0] ?? { id: 'ana', label: 'Ana' }],
        startHour: 1,
      });
      const cells = [...container.querySelectorAll(':scope tbody td')];

      expect(cells.map((cell) => cell.textContent)).toEqual([
        '',
        '',
        '',
        '',
        'Closed',
        'Closed',
        'Closed',
        'Closed',
        '',
        '',
        '',
        '',
      ]);

      fireEvent.click(
        screen.getByRole('button', {
          name: 'Ana, Sunday 29 March, 03:00–03:15',
        }),
      );

      expect(onSelectSlot.mock.calls[0]?.[0]).toMatchObject({
        start: new Date('2026-03-29T01:00:00Z'),
        time: '03:00',
      });
    });

    it('starts a slot in the hour the clocks repeat at its first occurrence', () => {
      const onSelectSlot = vi.fn();

      renderAgenda({
        date: '2026-10-25',
        endHour: 3,
        onSelectSlot,
        startHour: 2,
      });
      fireEvent.click(
        screen.getByRole('button', { name: /^Ana, Sunday 25 October, 02:00/u }),
      );

      expect(onSelectSlot.mock.calls[0]?.[0]).toMatchObject({
        start: new Date('2026-10-25T00:00:00Z'),
        time: '02:00',
      });
    });

    it('ends a slot in the hour the clocks repeat with its first occurrence, beside a booking in the second', () => {
      const onSelectSlot = vi.fn();

      renderAgenda({
        date: '2026-10-25',
        endHour: 4,
        events: [
          {
            end: '2026-10-25T01:30:00Z',
            id: 'second',
            kind: 'booking',
            label: 'Second occurrence',
            resourceId: 'ana',
            start: '2026-10-25T01:15:00Z',
          },
        ],
        onSelectSlot,
        resources: [RESOURCES[0] ?? { id: 'ana', label: 'Ana' }],
        startHour: 1,
      });
      fireEvent.click(
        screen.getByRole('button', {
          name: 'Ana, Sunday 25 October, 02:45–03:00',
        }),
      );

      expect(onSelectSlot.mock.calls[0]?.[0]).toMatchObject({
        end: new Date('2026-10-25T01:00:00Z'),
        start: new Date('2026-10-25T00:45:00Z'),
        time: '02:45',
      });
    });
  });

  describe('a block too short for its text', () => {
    const LABEL = 'Consultation about a long and detailed treatment plan';

    const renderShortBlock = () =>
      renderAgenda({
        events: [
          booking({
            end: '09:20',
            id: 's',
            label: LABEL,
            resourceId: 'ana',
            start: '09:00',
          }),
        ],
      });

    it('keeps its whole label in its accessible name and in a tooltip, and never cuts the text in script', () => {
      renderShortBlock();

      const block = screen.getByRole('button', {
        name: `${LABEL}, Ana, 09:00–09:20`,
      });
      const label = block.firstElementChild;
      const tooltip = document.getElementById(
        block.parentElement?.getAttribute('aria-describedby') ?? '',
      );

      expect(getPlacement(block)).toContain(
        '--x-blockSize: calc(1.3333333333333333 *',
      );
      expect(label?.textContent).toBe(LABEL);
      expect(label?.getAttribute('class')).toBe(
        stylex.props(
          agendaStyles.eventLabel,
          agendaStyles.eventLabelLines(4 / 3),
        ).className,
      );
      expect(tooltip?.getAttribute('role')).toBe('tooltip');
      expect(tooltip?.textContent).toBe(`${LABEL}\n09:00–09:20`);
    });

    it('opens its tooltip when it takes focus', () => {
      renderShortBlock();

      focusTarget(`${LABEL}, Ana, 09:00–09:20`);

      expect(showPopover).toHaveBeenCalledOnce();
    });

    it('opens its tooltip when the pointer rests on it', () => {
      renderShortBlock();

      fireEvent.mouseEnter(
        screen.getByRole('button', { name: `${LABEL}, Ana, 09:00–09:20` }),
      );

      expect(showPopover).toHaveBeenCalledOnce();
    });
  });

  describe('events of one group', () => {
    const WASH = {
      ...booking({
        end: '09:30',
        id: 'wash',
        resourceId: 'ana',
        start: '09:00',
      }),
      groupId: 'visit',
    };
    const DRY = {
      ...booking({
        end: '10:00',
        id: 'dry',
        resourceId: 'ben',
        start: '09:30',
      }),
      groupId: 'visit',
    };
    const TRIM = booking({
      end: '10:30',
      id: 'trim',
      resourceId: 'cleo',
      start: '10:00',
    });

    const renderGroup = (props: RenderArgs = {}) =>
      renderAgenda({ events: [WASH, DRY, TRIM], ...props });

    it('are highlighted together while one is hovered, from anywhere inside it', () => {
      renderGroup();

      expect(listHighlighted()).toEqual([]);

      fireEvent.pointerOver(getBlock('wash').firstElementChild ?? document);
      expect(listHighlighted()).toEqual(['wash', 'dry']);

      fireEvent.pointerOver(getBlock('trim'));
      expect(listHighlighted()).toEqual([]);

      fireEvent.pointerOver(getBlock('dry'));
      expect(listHighlighted()).toEqual(['wash', 'dry']);

      fireEvent.pointerLeave(getGrid(document.body).parentElement ?? document);
      expect(listHighlighted()).toEqual([]);
    });

    it('are highlighted together while one is focused, also as another block is hovered', () => {
      renderGroup();

      act(() => {
        getBlock('dry').focus();
      });
      fireEvent.pointerOver(getBlock('trim'));
      expect(listHighlighted()).toEqual(['wash', 'dry']);

      act(() => {
        getBlock('dry').blur();
      });
      expect(listHighlighted()).toEqual([]);
    });

    it('are named, and described in their tooltip, as parts of one', () => {
      renderGroup();

      const tooltip = document.getElementById(
        getBlock('dry').parentElement?.getAttribute('aria-describedby') ?? '',
      );

      expect(getBlock('wash').getAttribute('aria-label')).toBe(
        'Booking wash, Ana, 09:00–09:30, part 1 of 2',
      );
      expect(tooltip?.textContent).toBe(
        'Booking dry\n09:30–10:00\npart 2 of 2',
      );
      expect(getBlock('trim').getAttribute('aria-label')).toBe(
        'Booking trim, Cleo, 10:00–10:30',
      );
    });

    it('take the words for a part from the translations, also with an event text that knows no parts', () => {
      renderGroup({
        translations: {
          agenda: {
            event: ({ label }) => label,
            part: ({ number, total }) => `parte ${number} de ${total}`,
          },
        },
      });

      expect(
        screen.getByRole('button', { name: 'Booking dry, parte 2 de 2' }),
      ).toBeDefined();
    });
  });

  describe('texts', () => {
    const SPANISH: TranslationOverrides = {
      agenda: {
        closed: 'Cerrado',
        event: ({ label, resource, times }) =>
          `${label}, ${resource}, ${times}`,
        next: { day: 'Día siguiente', week: 'Semana siguiente' },
        previous: { day: 'Día anterior', week: 'Semana anterior' },
        slot: ({ day, resource, times }) => `${resource}, ${day}, ${times}`,
        time: 'Hora',
        timeOff: ({ label, resource, times }) =>
          `Ausencia: ${label}, ${resource}, ${times}`,
        today: 'Hoy',
      },
    };
    const ENGLISH = [
      DEFAULT_TRANSLATIONS.agenda.closed,
      DEFAULT_TRANSLATIONS.agenda.next.day,
      DEFAULT_TRANSLATIONS.agenda.previous.day,
      DEFAULT_TRANSLATIONS.agenda.time,
      DEFAULT_TRANSLATIONS.agenda.today,
      'Time off',
      'Monday',
      'December',
    ];

    it('draws every text from the translations and every date and time from the locale', () => {
      const { container } = renderAgenda({
        events: [
          booking({
            end: '10:00',
            id: 'v',
            kind: 'timeOff',
            label: 'Vacaciones',
            resourceId: 'ben',
            start: '09:00',
          }),
        ],
        locale: 'es-ES',
        onNavigate: vi.fn(),
        onSelectSlot: vi.fn(),
        openRanges: [
          {
            end: '2026-12-07T11:00:00+01:00',
            resourceId: 'ana',
            start: '2026-12-07T10:00:00+01:00',
          },
        ],
        today: '2026-12-07',
        translations: SPANISH,
      });
      const texts = [
        container.textContent,
        ...[...container.querySelectorAll('[aria-label]')].map(
          (element) => element.getAttribute('aria-label') ?? '',
        ),
      ].join('\n');

      expect(ENGLISH.filter((text) => texts.includes(text))).toEqual([]);
      expect(container.querySelector(':scope thead time')?.textContent).toBe(
        'lun, 7 dic',
      );
      expect(container.querySelector('p')?.textContent).toBe(
        'lunes, 7 de diciembre de 2026',
      );
      expect(
        screen.getByRole('button', {
          name: 'Ausencia: Vacaciones, Ben, 9:00–10:00',
        }),
      ).toBeTruthy();
    });
  });

  describe('the date controls', () => {
    it.each([
      { next: '2026-12-08', previous: '2026-12-06', view: 'day' as const },
      { next: '2026-12-14', previous: '2026-11-30', view: 'week' as const },
    ])(
      'move a $view at a time and back to today',
      ({ next, previous, view }) => {
        const onNavigate = vi.fn();

        renderAgenda({ onNavigate, today: '2026-12-25', view });

        const controls = screen.getAllByRole('button', {
          name: /^(Previous|Today|Next)/u,
        });

        for (const control of controls) {
          fireEvent.click(control);
        }

        expect(onNavigate.mock.calls).toEqual([
          [previous],
          ['2026-12-25'],
          [next],
        ]);
      },
    );

    it('become links when the app gives an address for a date, and title the range they show', () => {
      const { container } = renderAgenda({
        date: '2026-12-09',
        getDateHref: (date) => `/agenda/${date}`,
        view: 'week',
      });

      expect(
        screen.getAllByRole('link').map((link) => link.getAttribute('href')),
      ).toEqual(['/agenda/2026-12-02', '/agenda/2026-12-16']);
      expect(container.querySelector('p')?.textContent).toBe(
        '7–13 December 2026',
      );
    });

    it('never mark a date link as the current page, even the one at the current address', () => {
      render(
        <MemoryRouter initialEntries={['/agenda/2026-12-07']}>
          <Agenda
            date='2026-12-07'
            getDateHref={(date) => `/agenda/${date}`}
            label='Bookings'
            resources={RESOURCES}
            timeZone={ZONE}
            today='2026-12-07'
            view='day'
          />
        </MemoryRouter>,
      );

      const links = screen.getAllByRole('link');

      expect(links.map((link) => link.getAttribute('href'))).toEqual([
        '/agenda/2026-12-06',
        '/agenda/2026-12-07',
        '/agenda/2026-12-08',
      ]);
      expect(links.map((link) => link.getAttribute('aria-current'))).toEqual([
        null,
        null,
        null,
      ]);
    });

    it('are left out when the app moves the dates itself', () => {
      const { container } = renderAgenda();

      expect(container.querySelector('p')).toBeNull();
    });
  });

  describe('the styles of the grid', () => {
    it.each([
      {
        case: 'a closed slot on the hour, first of its day',
        column: 0,
        expected: [
          agendaStyles.cellHour,
          agendaStyles.cellDayStart,
          agendaStyles.cellClosed,
        ],
        row: 0,
      },
      {
        case: 'a closed slot past the hour inside a day',
        column: 1,
        expected: [agendaStyles.cellClosed],
        row: 1,
      },
      {
        case: 'a closed slot today on the hour, first of its day',
        column: 3,
        expected: [
          agendaStyles.cellHour,
          agendaStyles.cellDayStart,
          agendaStyles.cellToday,
          agendaStyles.cellClosed,
        ],
        row: 0,
      },
      {
        case: 'an open slot today past the hour',
        column: 3,
        expected: [agendaStyles.cellDayStart, agendaStyles.cellToday],
        row: 1,
      },
    ])('styles $case', ({ column, expected, row }) => {
      renderStyledWeek();

      expect(getBodyCell({ column, row })?.getAttribute('class')).toBe(
        stylex.props(agendaStyles.cell, ...expected).className,
      );
    });

    it('marks today and the first column of each day in the head', () => {
      const { container } = renderStyledWeek();
      const [dayRow, resourceRow] = getGrid(container).tHead?.rows ?? [];
      const dayHeaders = [...(dayRow?.cells ?? [])].slice(1);
      const resourceHeaders = [...(resourceRow?.cells ?? [])];
      const day = stylex.props(
        agendaStyles.columnHeader,
        agendaStyles.columnHeaderDayStart,
      ).className;

      expect(
        dayHeaders.slice(0, 2).map((cell) => cell.getAttribute('class')),
      ).toEqual([
        day,
        stylex.props(
          agendaStyles.columnHeader,
          agendaStyles.columnHeaderDayStart,
          agendaStyles.columnHeaderToday,
        ).className,
      ]);
      expect(
        resourceHeaders.slice(0, 2).map((cell) => cell.getAttribute('class')),
      ).toEqual([day, stylex.props(agendaStyles.columnHeader).className]);
      expect(
        dayHeaders.map((cell) => cell.getAttribute('aria-current')),
      ).toEqual([null, 'date', null, null, null, null, null]);
    });

    it.each([
      {
        expected: [agendaStyles.timeOff],
        kind: 'timeOff' as const,
        tone: 'success' as const,
      },
      {
        expected: [agendaToneStyles.success],
        kind: 'booking' as const,
        tone: 'success' as const,
      },
      {
        expected: [agendaToneStyles.info],
        kind: 'booking' as const,
        tone: undefined,
      },
    ])(
      'styles a $kind block with the tone $tone',
      ({ expected, kind, tone }) => {
        renderAgenda({
          events: [
            {
              ...booking({
                end: '10:00',
                id: 'styled',
                kind,
                label: 'Styled',
                resourceId: 'ana',
                start: '09:00',
              }),
              tone,
            },
          ],
        });

        expect(
          screen
            .getByRole('button', { name: /^(Time off: )?Styled, Ana/ })
            .getAttribute('class'),
        ).toBe(stylex.props(agendaStyles.event, ...expected).className);
      },
    );

    it('hides the time of a row past the hour from sight only', () => {
      const { container } = renderStyledWeek();
      const labels = [...(getGrid(container).tBodies[0]?.rows ?? [])].map(
        (row) => row.cells[0]?.firstElementChild?.getAttribute('class'),
      );

      expect(labels).toEqual([
        stylex.props().className ?? null,
        stylex.props(accessibility.visuallyHidden).className,
      ]);
    });
  });

  describe('marks', () => {
    const MARKS: AgendaEvent['marks'] = [
      {
        icon: <svg aria-hidden='true' data-mark-icon='' />,
        key: 'paid',
        label: 'Paid',
      },
      { key: 'note', label: 'Has a note' },
    ];

    const marked = (overrides: Partial<AgendaEvent> = {}): AgendaEvent => ({
      ...booking({
        end: '10:00',
        id: 'm',
        label: 'Trim',
        resourceId: 'ana',
        start: '09:00',
      }),
      marks: MARKS,
      ...overrides,
    });

    it('draws each mark after the label: an icon named by its label, or its label as text', () => {
      renderAgenda({ events: [marked()] });

      const block = screen.getByRole('button', { name: /^Trim,/u });
      const [line, times] = block.children;
      const [label, icon, text] = line?.children ?? [];

      expect(line?.getAttribute('class')).toBe(
        stylex.props(agendaStyles.blockLine).className,
      );
      expect(label?.textContent).toBe('Trim');
      expect(screen.getByRole('img', { name: 'Paid' })).toBe(icon);
      expect(icon?.getAttribute('class')).toBe(
        stylex.props(agendaStyles.markIcon).className,
      );
      expect(icon?.firstElementChild?.hasAttribute('data-mark-icon')).toBe(
        true,
      );
      expect(icon?.textContent).toBe('');
      expect(text?.textContent).toBe('Has a note');
      expect(text?.getAttribute('class')).toBe(
        stylex.props(agendaStyles.mark).className,
      );
      expect(text?.hasAttribute('role')).toBe(false);
      expect(times?.textContent).toBe('09:00–10:00');
    });

    it.each([
      {
        kind: 'booking' as const,
        name: 'Trim, Paid, Has a note, Ana, 09:00–09:20',
      },
      {
        kind: 'timeOff' as const,
        name: 'Time off: Trim, Paid, Has a note, Ana, 09:00–09:20',
      },
    ])(
      'names a $kind block too short to draw its marks, and its tooltip, with every mark after the label',
      ({ kind, name }) => {
        renderAgenda({
          events: [marked({ end: '2026-12-07T09:20:00+01:00', kind })],
        });

        const block = screen.getByRole('button', { name });
        const tooltip = document.getElementById(
          block.parentElement?.getAttribute('aria-describedby') ?? '',
        );

        expect(getPlacement(block)).toContain(
          '--x-blockSize: calc(1.3333333333333333 *',
        );
        expect(tooltip?.textContent).toBe(
          'Trim\nPaid\nHas a note\n09:00–09:20',
        );
      },
    );
  });

  describe('the details of an event', () => {
    const EVENT = booking({
      end: '10:00',
      id: 'a',
      resourceId: 'ana',
      start: '09:30',
    });
    const OTHER = booking({
      end: '10:30',
      id: 'c',
      resourceId: 'cleo',
      start: '10:00',
    });
    const NAME = 'Booking a, Ana, 09:30–10:00';
    const OTHER_NAME = 'Booking c, Cleo, 10:00–10:30';

    const renderDetails = (props: Partial<AgendaProps> = {}) =>
      renderAgenda({ events: [EVENT, OTHER], renderEventDetails, ...props });

    const besideTree = (details: AgendaProps['renderEventDetails']) => (
      <>
        <input aria-label='Elsewhere' />
        {agendaTree({ events: [EVENT], renderEventDetails: details })}
      </>
    );

    const renderBeside = (details: AgendaProps['renderEventDetails']) =>
      render(besideTree(details));

    const openDetails = () => {
      const block = screen.getByRole('button', { name: NAME });

      fireEvent.click(block);

      return { block, details: screen.getByRole('dialog', { name: NAME }) };
    };

    beforeEach(displayPopovers);

    it('opens a popover anchored to a clicked block, holding what renderEventDetails returns, and still reports the event', () => {
      const onSelectEvent = vi.fn();

      renderDetails({ onSelectEvent });

      const { block, details } = openDetails();

      expect(details.getAttribute('aria-label')).toBe(NAME);
      expect(details.textContent).toBe('Details of Booking a');
      expect(details.getAttribute('popover')).toBe('manual');
      expect(details.getAttribute('class')).toBe(
        stylex.props(agendaStyles.details, scrollRoom.bothEdges).className,
      );
      expect(showPopover).toHaveBeenCalledExactlyOnceWith({ source: block });
      expect(showPopover.mock.contexts).toEqual([details]);
      expect(onSelectEvent).toHaveBeenCalledExactlyOnceWith(EVENT);
    });

    it('opens it from Enter on a focused block, which its native button turns into a click', () => {
      renderDetails();

      const block = focusTarget(NAME);

      expect(fireEvent.keyDown(block, { key: 'Enter' })).toBe(true);

      fireEvent.click(block);

      expect(queryDetails()?.getAttribute('aria-label')).toBe(NAME);
    });

    it('moves focus into the popover, and Escape closes it and returns focus to the block', () => {
      renderDetails();

      const { block, details } = openDetails();

      expect(document.activeElement).toBe(details);
      expect(details.getAttribute('tabindex')).toBe('-1');
      expect(fireEvent.keyDown(details, { key: 'Enter' })).toBe(true);
      expect(queryDetails()).toBe(details);
      expect(fireEvent.keyDown(details, { key: 'Escape' })).toBe(false);
      expect(queryDetails()).toBeNull();
      expect(document.activeElement).toBe(block);
    });

    it('hands its content a close that removes the popover without hiding it first, and returns focus to the block', () => {
      const renderWithClose = vi.fn(renderClosable);

      renderDetails({ renderEventDetails: renderWithClose });

      const { block, details } = openDetails();

      expect(renderWithClose).toHaveBeenLastCalledWith(EVENT, {
        close: expect.any(Function),
      });

      fireEvent.click(
        within(details).getByRole('button', { name: 'Close Booking a' }),
      );

      expect(queryDetails()).toBeNull();
      expect(hidePopover).not.toHaveBeenCalled();
      expect(document.activeElement).toBe(block);
    });

    it('moves the popover to another block that is selected', () => {
      renderDetails();

      const { details } = openDetails();
      const other = screen.getByRole('button', { name: OTHER_NAME });

      fireEvent.click(other);

      expect(screen.getAllByRole('dialog')).toEqual([details]);
      expect(details.getAttribute('aria-label')).toBe(OTHER_NAME);
      expect(details.textContent).toBe('Details of Booking c');
      expect(hidePopover.mock.contexts).toEqual([details]);
      expect(showPopover).toHaveBeenLastCalledWith({ source: other });
      expect(document.activeElement).toBe(details);

      fireEvent.keyDown(details, { key: 'Escape' });

      expect(document.activeElement).toBe(other);
    });

    describe('the tooltip of the block', () => {
      const HIDDEN = classOf(agendaStyles.blockOpened);
      const SHOWN = classOf(agendaStyles.eventOpened);

      const readCover = (block: HTMLElement) => {
        const frame = block.parentElement?.parentElement;

        return [
          frame?.classList.contains(HIDDEN),
          block.classList.contains(SHOWN),
        ];
      };

      it('is hidden with everything of the block but its button while the card is open, and only for that block', () => {
        renderDetails();

        const other = screen.getByRole('button', { name: OTHER_NAME });

        expect(readCover(other)).toEqual([false, false]);

        const { block, details } = openDetails();

        expect(readCover(block)).toEqual([true, true]);
        expect(readCover(other)).toEqual([false, false]);

        fireEvent.click(other);

        expect(readCover(block)).toEqual([false, false]);
        expect(readCover(other)).toEqual([true, true]);

        fireEvent.keyDown(details, { key: 'Escape' });

        expect(readCover(other)).toEqual([false, false]);
      });

      it('still describes the block while the card is open', () => {
        renderDetails();

        const block = screen.getByRole('button', { name: NAME });
        const readDescription = () =>
          document.getElementById(
            block.parentElement?.getAttribute('aria-describedby') ?? '',
          )?.textContent;

        const closed = readDescription();

        openDetails();

        expect(closed).toBe('Booking a\n09:30–10:00');
        expect(readDescription()).toBe(closed);
        expect(block.getAttribute('aria-label')).toBe(NAME);
      });
    });

    describe.each([
      { nothing: 'null', value: null },
      { nothing: 'undefined', value: undefined },
      { nothing: 'false', value: false },
    ])('when renderEventDetails returns $nothing for an event', ({ value }) => {
      const renderOther: NonNullable<AgendaProps['renderEventDetails']> = (
        event,
      ) => (event.id === OTHER.id ? renderEventDetails(event) : value);

      it('reports the event once and opens no popover, and focus and tooltip stay as they were', () => {
        const onSelectEvent = vi.fn();

        renderDetails({ onSelectEvent, renderEventDetails: renderOther });

        const block = focusTarget(NAME);
        const frame = block.parentElement?.parentElement;

        showPopover.mockClear();
        fireEvent.click(block);

        expect(onSelectEvent).toHaveBeenCalledExactlyOnceWith(EVENT);
        expect(queryDetails()).toBeNull();
        expect(showPopover).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(block);
        expect(
          frame?.classList.contains(classOf(agendaStyles.blockOpened)),
        ).toBe(false);
      });

      it('closes the popover of another event, and leaves focus on the block that was selected', () => {
        renderDetails({ renderEventDetails: renderOther });
        fireEvent.click(screen.getByRole('button', { name: OTHER_NAME }));

        expect(queryDetails()?.getAttribute('aria-label')).toBe(OTHER_NAME);

        const block = focusTarget(NAME);

        fireEvent.click(block);

        expect(queryDetails()).toBeNull();
        expect(document.activeElement).toBe(block);
      });

      it('closes a popover that was open, gives focus back to the block, and stays closed', () => {
        const { rerender } = renderDetails();
        const { block } = openDetails();

        rerender(
          agendaTree({
            events: [EVENT, OTHER],
            renderEventDetails: renderOther,
          }),
        );

        expect(queryDetails()).toBeNull();
        expect(document.activeElement).toBe(block);

        rerender(agendaTree({ events: [EVENT, OTHER], renderEventDetails }));

        expect(queryDetails()).toBeNull();
      });
    });

    it.each([
      { content: 0, text: '0', title: 'a zero' },
      { content: '', text: '', title: 'an empty text' },
      { content: <></>, text: '', title: 'an element that renders nothing' },
    ])('opens a popover for $title', ({ content, text }) => {
      renderDetails({ renderEventDetails: () => content });

      expect(openDetails().details.textContent).toBe(text);
    });

    it('asks for the details of a selected event only', () => {
      const renderAsked = vi.fn(renderEventDetails);

      renderDetails({ renderEventDetails: renderAsked });

      expect(renderAsked).not.toHaveBeenCalled();

      openDetails();

      expect(new Set(renderAsked.mock.calls.map(([event]) => event))).toEqual(
        new Set([EVENT]),
      );
    });

    it('leaves focus outside the popover where it is when the details go', () => {
      const { rerender } = renderBeside(renderEventDetails);

      openDetails();

      const elsewhere = screen.getByRole('textbox', { name: 'Elsewhere' });

      act(() => {
        elsewhere.focus();
      });
      rerender(besideTree(() => null));

      expect(queryDetails()).toBeNull();
      expect(document.activeElement).toBe(elsewhere);
    });

    it('renders a popover only while renderEventDetails is given', () => {
      const onSelectEvent = vi.fn();
      const { rerender } = renderAgenda({ events: [EVENT], onSelectEvent });
      const block = screen.getByRole('button', { name: NAME });

      fireEvent.click(block);

      expect(onSelectEvent).toHaveBeenCalledExactlyOnceWith(EVENT);
      expect(queryDetails()).toBeNull();

      rerender(
        agendaTree({ events: [EVENT], onSelectEvent, renderEventDetails }),
      );

      expect(queryDetails()).toBeNull();

      fireEvent.click(block);

      expect(queryDetails()?.textContent).toBe('Details of Booking a');

      rerender(agendaTree({ events: [EVENT], onSelectEvent }));

      expect(queryDetails()).toBeNull();
      expect(showPopover).toHaveBeenCalledOnce();

      rerender(
        agendaTree({ events: [EVENT], onSelectEvent, renderEventDetails }),
      );

      expect(queryDetails()).toBeNull();
    });

    it('commits nothing when a block is clicked and nothing renders its details', async () => {
      const onSelectEvent = vi.fn();
      const onRender = vi.fn();

      render(
        <Profiler id='agenda' onRender={onRender}>
          {agendaTree({ events: [EVENT], onSelectEvent })}
        </Profiler>,
      );
      await act(async () => {});
      onRender.mockClear();

      fireEvent.click(screen.getByRole('button', { name: NAME }));

      expect(onSelectEvent).toHaveBeenCalledExactlyOnceWith(EVENT);
      expect(onRender).not.toHaveBeenCalled();
    });

    describe('when the grid it was opened on changes', () => {
      const MOVED_NAME = 'Booking a, Ana, 10:15–10:45';

      it.each<GridChange>([
        { change: 'a new date', from: {}, to: { date: '2026-12-08' } },
        {
          change: 'a new view',
          from: { date: '2026-12-08', view: 'week' },
          to: { view: 'day' },
        },
        { change: 'new events', from: {}, to: { events: [OTHER] } },
      ])(
        'closes when the block leaves the grid with $change, and stays closed when it is drawn again',
        ({ from, to }) => {
          const { rerender } = renderDetails(from);

          openDetails();
          rerender(
            agendaTree({
              events: [EVENT, OTHER],
              renderEventDetails,
              ...from,
              ...to,
            }),
          );

          expect(queryDetails()).toBeNull();

          rerender(
            agendaTree({ events: [EVENT, OTHER], renderEventDetails, ...from }),
          );

          expect(screen.getByRole('button', { name: NAME })).toBeDefined();
          expect(queryDetails()).toBeNull();
        },
      );

      it('shows the event as new events hold it under the same id, beside the same block', () => {
        const { rerender } = renderDetails();
        const { block, details } = openDetails();

        rerender(
          agendaTree({
            events: [{ ...EVENT, label: 'Renamed' }, OTHER],
            renderEventDetails,
          }),
        );

        expect(queryDetails()).toBe(details);
        expect(details.getAttribute('aria-label')).toBe(
          'Renamed, Ana, 09:30–10:00',
        );
        expect(details.textContent).toBe('Details of Renamed');
        expect(block.isConnected).toBe(true);
        expect(showPopover).toHaveBeenCalledExactlyOnceWith({ source: block });
      });

      it('moves to the block new events draw the event in, and gives focus back to that block', () => {
        const { rerender } = renderDetails();
        const { block, details } = openDetails();

        rerender(
          agendaTree({
            events: [
              booking({
                end: '10:45',
                id: 'a',
                resourceId: 'ana',
                start: '10:15',
              }),
              OTHER,
            ],
            renderEventDetails,
          }),
        );

        const moved = screen.getByRole('button', { name: MOVED_NAME });

        expect(block.isConnected).toBe(false);
        expect(queryDetails()).toBe(details);
        expect(details.getAttribute('aria-label')).toBe(MOVED_NAME);
        expect(showPopover).toHaveBeenLastCalledWith({ source: moved });
        expect(document.activeElement).toBe(details);

        fireEvent.keyDown(details, { key: 'Escape' });

        expect(document.activeElement).toBe(moved);
      });
    });

    describe('a click outside it', () => {
      beforeEach(() => {
        vi.useFakeTimers({ toFake: ['clearTimeout', 'setTimeout'] });
      });

      afterEach(() => {
        vi.useRealTimers();
      });

      it('closes it and returns focus to the block, also after the click has taken focus away', () => {
        renderDetails();

        const { block, details } = openDetails();

        fireEvent.mouseDown(
          screen.getByRole('link', { name: 'Details of Booking a' }),
        );

        expect(queryDetails()).toBe(details);

        fireEvent.mouseDown(document.body);

        expect(queryDetails()).toBeNull();
        expect(document.activeElement).toBe(block);

        act(() => {
          block.blur();
        });

        expect(document.activeElement).toBe(document.body);

        act(() => {
          vi.runAllTimers();
        });

        expect(document.activeElement).toBe(block);
      });

      it('leaves the focus on the control the click moved it to', () => {
        render(
          <>
            <input aria-label='Elsewhere' />
            {agendaTree({ events: [EVENT], renderEventDetails })}
          </>,
        );
        openDetails();

        const elsewhere = screen.getByRole('textbox', { name: 'Elsewhere' });

        fireEvent.mouseDown(elsewhere);
        act(() => {
          elsewhere.focus();
          vi.runAllTimers();
        });

        expect(queryDetails()).toBeNull();
        expect(document.activeElement).toBe(elsewhere);
      });

      it.each<ClickLanding>([
        {
          getTarget: () => screen.getByRole('main'),
          title: 'a container focusable only by script',
        },
        {
          getTarget: () => getHeader('Cleo'),
          title: 'a header cell the grid keeps out of the tab order',
        },
      ])(
        'returns focus to the block when the click lands on $title',
        ({ getTarget }) => {
          render(
            <main tabIndex={-1}>
              {agendaTree({ events: [EVENT, OTHER], renderEventDetails })}
            </main>,
          );

          const { block } = openDetails();
          const target = getTarget();

          expect(target.getAttribute('tabindex')).toBe('-1');

          fireEvent.mouseDown(target);
          act(() => {
            target.focus();
          });
          runTimers();

          expect(document.activeElement).toBe(block);
        },
      );

      it('judges the element as the click focused it, before a handler of the page makes it a tab stop', () => {
        render(
          <main tabIndex={-1}>
            {agendaTree({ events: [EVENT], renderEventDetails })}
          </main>,
        );

        const { block } = openDetails();
        const main = screen.getByRole('main');

        fireEvent.mouseDown(main);
        main.addEventListener(
          'focusin',
          () => {
            main.tabIndex = 0;
          },
          { once: true },
        );
        act(() => {
          main.focus();
        });
        runTimers();

        expect(main.tabIndex).toBe(0);
        expect(document.activeElement).toBe(block);
      });

      it('leaves the focus on a free slot, a button the grid keeps out of the tab order', () => {
        renderDetails({ onSelectSlot: vi.fn() });
        openDetails();

        const free = screen.getByRole('button', {
          name: 'Ben, Monday 7 December, 09:15–09:30',
        });

        expect(free.getAttribute('tabindex')).toBe('-1');

        fireEvent.mouseDown(free);
        act(() => {
          free.focus();
        });
        runTimers();

        expect(document.activeElement).toBe(free);
      });

      it('judges only the focus the click itself moved', () => {
        render(
          <>
            <input aria-label='Elsewhere' />
            <main tabIndex={-1}>
              {agendaTree({ events: [EVENT], renderEventDetails })}
            </main>
          </>,
        );

        const { block } = openDetails();

        fireEvent.mouseDown(document.body);
        act(() => {
          screen.getByRole('main').focus();
          screen.getByRole('textbox', { name: 'Elsewhere' }).focus();
        });
        runTimers();

        expect(document.activeElement).toBe(block);
      });
    });

    describe('Escape', () => {
      it('closes it wherever focus is, and returns focus to the block', () => {
        renderBeside(renderEventDetails);

        const { block } = openDetails();
        const elsewhere = screen.getByRole('textbox', { name: 'Elsewhere' });

        act(() => {
          elsewhere.focus();
        });

        expect(queryDetails()).not.toBeNull();
        expect(fireEvent.keyDown(elsewhere, { key: 'Escape' })).toBe(false);
        expect(queryDetails()).toBeNull();
        expect(document.activeElement).toBe(block);
      });

      it('closes it from the block that opened it', () => {
        renderBeside(renderEventDetails);

        const { block } = openDetails();

        act(() => {
          block.focus();
        });
        fireEvent.keyDown(block, { key: 'Escape' });

        expect(queryDetails()).toBeNull();
        expect(document.activeElement).toBe(block);
      });

      it('leaves a press something else already handled', () => {
        renderBeside(() => (
          <input
            aria-label='Note'
            onKeyDown={(event) => {
              event.preventDefault();
            }}
          />
        ));
        openDetails();

        const note = screen.getByRole('textbox', { name: 'Note' });

        act(() => {
          note.focus();
        });
        fireEvent.keyDown(note, { key: 'Escape' });

        expect(queryDetails()?.contains(note)).toBe(true);
      });

      it('leaves a press inside a dialog opened from the card to that dialog', () => {
        renderBeside(() => (
          <dialog aria-label='Confirm' open>
            <button type='button'>Inside</button>
          </dialog>
        ));
        openDetails();

        const inside = screen.getByRole('button', { name: 'Inside' });

        act(() => {
          inside.focus();
        });

        expect(fireEvent.keyDown(inside, { key: 'Escape' })).toBe(true);
        expect(screen.getByRole('dialog', { name: NAME })).not.toBeNull();
      });

      it('still closes it when the agenda itself sits in an open dialog', () => {
        render(
          <dialog aria-label='Planner' open>
            {agendaTree({ events: [EVENT], renderEventDetails })}
          </dialog>,
        );

        const { block, details } = openDetails();

        fireEvent.keyDown(details, { key: 'Escape' });

        expect(screen.queryByRole('dialog', { name: NAME })).toBeNull();
        expect(document.activeElement).toBe(block);
      });

      it('stops taking the key once the card has closed', () => {
        renderBeside(renderEventDetails);

        const { details } = openDetails();
        const elsewhere = screen.getByRole('textbox', { name: 'Elsewhere' });

        fireEvent.keyDown(details, { key: 'Escape' });
        act(() => {
          elsewhere.focus();
        });

        expect(fireEvent.keyDown(elsewhere, { key: 'Escape' })).toBe(true);
        expect(document.activeElement).toBe(elsewhere);
      });
    });
  });

  describe('a header too long for its column', () => {
    const LONG = 'Bartholomew Featherstonehaugh';
    const observers = new Set<ResizeObserverCallback>();
    const width = { current: 100 };
    const headerText = stylex.props(agendaStyles.headerText).className;
    const [ANA_SHORT, ANA_LONG] = ['Ana', LONG].map((label) => [
      { id: 'ana', label },
    ]);

    const renderHeaders = async (props: Partial<AgendaProps> = {}) => {
      const { container } = renderAgenda({
        resources: [
          { id: 'ana', label: 'Ana' },
          { id: 'cleo', label: 'Cleo Dupre' },
          { color: 'tomato', id: 'bart', label: LONG },
        ],
        ...props,
      });

      await act(async () => {});

      const [dayRow = [], resourceRow = []] = getHeadRows(container);

      return { container, dayRow, resourceRow };
    };

    const resize = async (next: number) => {
      width.current = next;

      await act(async () => {
        for (const observer of observers) observer([], {} as ResizeObserver);
      });
    };

    beforeEach(() => {
      width.current = 100;
      observers.clear();
      displayPopovers();
      vi.useFakeTimers({ toFake: ['clearTimeout', 'setTimeout'] });
      vi.spyOn(Element.prototype, 'clientWidth', 'get').mockImplementation(
        function clientWidth(this: Element) {
          return measureWidth({ element: this, measured: width.current });
        },
      );
      vi.spyOn(Element.prototype, 'scrollWidth', 'get').mockImplementation(
        function scrollWidth(this: Element) {
          return measureWidth({
            element: this,
            measured: (this.textContent?.length ?? 0) * 10,
          });
        },
      );
      vi.stubGlobal(
        'ResizeObserver',
        class {
          readonly #callback: ResizeObserverCallback;

          constructor(callback: ResizeObserverCallback) {
            this.#callback = callback;
          }

          disconnect() {
            observers.delete(this.#callback);
          }

          observe() {
            observers.add(this.#callback);
          }
        },
      );
    });

    afterEach(() => {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    });

    it('shows the whole text of a cut header in a tooltip on hover and while it is focused, and none on a header that fits', async () => {
      const { resourceRow } = await renderHeaders({ onSelectSlot: vi.fn() });
      const [ana, cleo, bart] = resourceRow;
      const tooltip = getTooltip(bart);
      const trigger = tooltip?.previousElementSibling ?? document.body;
      const label = trigger.firstElementChild;

      expect([ana, cleo].map((cell) => getTooltip(cell))).toEqual([
        undefined,
        undefined,
      ]);
      expect(
        [ana, cleo].map((cell) =>
          cell?.firstElementChild?.getAttribute('class'),
        ),
      ).toEqual([headerText, headerText]);
      expect(trigger.parentElement?.getAttribute('class')).toBe(
        stylex.props(agendaStyles.headerFrame).className,
      );
      expect(label?.getAttribute('class')).toBe(headerText);
      expect(label?.firstElementChild?.getAttribute('style')).toContain(
        'tomato',
      );
      expect(tooltip?.textContent).toBe(LONG);
      expect(
        ['role', 'tabindex', 'aria-describedby'].map((name) =>
          trigger.getAttribute(name),
        ),
      ).toEqual([null, null, null]);
      expect(tooltip?.getAttribute('aria-hidden')).toBe('true');

      fireEvent.mouseEnter(trigger);

      expect(showPopover.mock.contexts).toEqual([tooltip]);

      fireEvent.mouseLeave(trigger);
      runTimers();

      expect(hidePopover.mock.contexts).toEqual([tooltip]);

      focusHeader(bart);

      expect(document.activeElement).toBe(bart);
      expect(showPopover.mock.contexts).toEqual([tooltip, tooltip]);
      expect(getHeader(LONG)).toBe(bart);

      fireEvent.mouseLeave(trigger);
      runTimers();

      expect(hidePopover).toHaveBeenCalledOnce();

      act(() => {
        bart?.blur();
      });
      runTimers();

      expect(hidePopover.mock.contexts).toEqual([tooltip, tooltip]);
    });

    it('keeps a tooltip that focus opened over a hide the pointer had started', async () => {
      const { resourceRow } = await renderHeaders({ onSelectSlot: vi.fn() });
      const bart = resourceRow[2];
      const tooltip = getTooltip(bart);
      const trigger = tooltip?.previousElementSibling ?? document.body;

      fireEvent.mouseEnter(trigger);
      fireEvent.mouseLeave(trigger);
      focusHeader(bart);
      runTimers();

      expect(document.activeElement).toBe(bart);
      expect(showPopover.mock.contexts).toEqual([tooltip]);
      expect(hidePopover).not.toHaveBeenCalled();
    });

    it('measures a header again when its text changes under the same id, and keeps focus on it', async () => {
      const shown = { onSelectSlot: vi.fn() };
      const { container, rerender } = renderAgenda({
        ...shown,
        resources: ANA_SHORT,
      });

      await act(async () => {});

      const [, [ana] = []] = getHeadRows(container);

      focusHeader(ana);
      rerender(agendaTree({ ...shown, resources: ANA_LONG }));
      await act(async () => {});

      expect(getTooltip(ana)?.textContent).toBe(LONG);
      expect(document.activeElement).toBe(ana);

      rerender(agendaTree({ ...shown, resources: ANA_SHORT }));
      await act(async () => {});

      expect(getTooltip(ana)).toBeUndefined();
      expect(document.activeElement).toBe(ana);
    });

    it('cuts a day header the same way', async () => {
      width.current = 50;

      const { dayRow } = await renderHeaders({ view: 'week' });
      const tooltip = getTooltip(dayRow[0]);

      expect(
        tooltip?.previousElementSibling?.firstElementChild?.firstElementChild
          ?.tagName,
      ).toBe('TIME');
      expect(tooltip?.textContent).toBe('Mon 7 Dec');
    });

    it('drops the tooltip once the column is wide enough, and brings it back when it narrows', async () => {
      const { resourceRow } = await renderHeaders();
      const bart = resourceRow[2];

      expect(getTooltip(bart)).toBeDefined();

      await resize(1000);

      expect(getTooltip(bart)).toBeUndefined();
      expect(bart?.textContent).toBe(LONG);

      await resize(100);

      expect(getTooltip(bart)?.textContent).toBe(LONG);
    });

    it('gives a grid where nothing can be selected one tab stop, on its first cut header, and none once nothing is cut', async () => {
      const { container, dayRow, resourceRow } = await renderHeaders();
      const [monday] = dayRow;
      const [ana, cleo, bart] = resourceRow;
      const grid = getGrid(container);
      const tabIndexes = () =>
        [monday, ana, cleo, bart].map((cell) => cell?.getAttribute('tabindex'));

      expect(grid.getAttribute('role')).toBe('grid');
      expect(tabIndexes()).toEqual(['-1', '-1', '-1', '0']);

      focusHeader(bart);
      pressKey('ArrowUp');

      expect(document.activeElement).toBe(monday);

      pressKey('ArrowDown');

      expect(document.activeElement).toBe(bart);
      expect(pressKey('ArrowDown')).toBe(true);

      await resize(1000);

      expect(grid.getAttribute('role')).toBeNull();
      expect(
        container.querySelectorAll('[tabindex], [data-agenda-target]'),
      ).toHaveLength(0);

      await resize(100);

      expect(grid.getAttribute('role')).toBe('grid');
      expect(tabIndexes()).toEqual(['-1', '-1', '-1', '0']);
    });

    it('puts that tab stop on a cut day header first, and goes down from it to the first resource of the day', async () => {
      width.current = 50;

      const { dayRow, resourceRow } = await renderHeaders({ view: 'week' });
      const [monday] = dayRow;
      const [ana] = resourceRow;

      expect(monday?.getAttribute('tabindex')).toBe('0');

      focusHeader(monday);
      pressKey('ArrowDown');

      expect(document.activeElement).toBe(ana);
    });
  });

  it('applies customStylex after its own styles', () => {
    const custom = stylex.create({ root: { gap: 0 } });
    const { container } = renderAgenda({ customStylex: custom.root });

    expect(container.firstElementChild?.getAttribute('class')).toBe(
      stylex.props(agendaStyles.root, custom.root).className,
    );
  });

  it('takes a theme in customStylex, alone or in a list with styles, and puts it on the root', () => {
    const { container, rerender } = renderAgenda({ customStylex: agendaTheme });
    const readRoot = () => container.firstElementChild?.getAttribute('class');

    expect(readRoot()).toBe(
      stylex.props(agendaStyles.root, agendaTheme).className,
    );

    rerender(
      agendaTree({ customStylex: [agendaFixtureStyles.root, agendaTheme] }),
    );

    expect(readRoot()).toBe(
      stylex.props(agendaStyles.root, agendaFixtureStyles.root, agendaTheme)
        .className,
    );
    expect(stylex.props(agendaTheme).className).toBeTruthy();
    expectTypeOf(agendaTheme).toExtend<AgendaProps['customStylex']>();
    expectTypeOf<readonly ['p-4']>().not.toExtend<
      AgendaProps['customStylex']
    >();
  });

  it('hydrates the server markup with no recoverable error', async () => {
    const consoleError = vi.spyOn(console, 'error');
    const tree = agendaTree({
      events: [
        booking({ end: '10:00', id: 'a', resourceId: 'ana', start: '09:30' }),
      ],
      onNavigate: vi.fn(),
      onSelectSlot: vi.fn(),
      today: '2026-12-07',
      view: 'week',
    });
    const container = renderServerMarkup(tree);
    const serverGrid = container.querySelector('[role="grid"]');
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    expect(serverGrid).not.toBeNull();
    expect(container.querySelector('[role="grid"]')).toBe(serverGrid);

    unmount();
  });
});
