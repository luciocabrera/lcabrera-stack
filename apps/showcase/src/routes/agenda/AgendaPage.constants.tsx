import type {
  AgendaEvent,
  AgendaResource,
} from '@lcabrera/ui/components/Agenda';

import { CheckIcon } from '@lcabrera/ui/components/Icons';

type AgendaPageBooking = Pick<
  AgendaEvent,
  'end' | 'groupId' | 'label' | 'marks' | 'resourceId' | 'start'
>;

const toBooking = ({ resourceId, start, ...booking }: AgendaPageBooking) =>
  ({
    ...booking,
    id: `${resourceId}/${String(start)}`,
    kind: 'booking',
    resourceId,
    start,
  }) satisfies AgendaEvent;

export const AGENDA_PAGE_DATE = '2026-12-07';

export const AGENDA_PAGE_RESOURCES: readonly AgendaResource[] = [
  { avatar: {}, color: '#2f855a', id: 'ana', label: 'Ana' },
  { id: 'cleo', label: 'Cleo' },
  { avatar: {}, color: '#fffde7', id: 'bart', label: 'Bartholomew Lindqvist' },
];

const TIME_OFF: AgendaEvent = {
  ...toBooking({
    end: '2026-12-07T15:00:00+01:00',
    label: 'Lunch',
    resourceId: 'cleo',
    start: '2026-12-07T14:00:00+01:00',
  }),
  kind: 'timeOff',
};

const BOOKINGS = [
  {
    end: '2026-12-07T09:30:00+01:00',
    label: 'Haircut',
    resourceId: 'ana',
    start: '2026-12-07T09:00:00+01:00',
  },
  {
    end: '2026-12-07T11:00:00+01:00',
    groupId: 'colour-visit',
    label: 'Colour',
    resourceId: 'cleo',
    start: '2026-12-07T10:00:00+01:00',
  },
  {
    end: '2026-12-07T09:30:00+01:00',
    label: 'Beard trim',
    marks: [{ icon: <CheckIcon />, key: 'paid', label: 'Paid' }],
    resourceId: 'bart',
    start: '2026-12-07T09:00:00+01:00',
  },
  {
    end: '2026-12-07T12:00:00+01:00',
    groupId: 'colour-visit',
    label:
      'Blow dry with a treatment for dry ends and a second look at the colour in daylight',
    resourceId: 'ana',
    start: '2026-12-07T11:00:00+01:00',
  },
  {
    end: '2026-12-07T13:30:00+01:00',
    label: 'Fringe',
    resourceId: 'ana',
    start: '2026-12-07T13:00:00+01:00',
  },
  {
    end: '2026-12-07T18:00:00+01:00',
    label: 'Last cut',
    marks: [{ key: 'new', label: 'New client' }],
    resourceId: 'ana',
    start: '2026-12-07T17:30:00+01:00',
  },
  {
    end: '2026-12-07T18:00:00+01:00',
    label: 'Late shave',
    resourceId: 'bart',
    start: '2026-12-07T17:30:00+01:00',
  },
  {
    end: '2026-12-13T09:30:00+01:00',
    label: 'Sunday trim',
    resourceId: 'bart',
    start: '2026-12-13T09:00:00+01:00',
  },
  {
    end: '2026-12-13T18:00:00+01:00',
    label: 'Sunday shave',
    resourceId: 'bart',
    start: '2026-12-13T17:30:00+01:00',
  },
].map((booking) => toBooking(booking));

export const AGENDA_PAGE_EVENTS: readonly AgendaEvent[] = [
  ...BOOKINGS,
  TIME_OFF,
];

export const AGENDA_PAGE_TIME_ZONE = 'Europe/Amsterdam';
