import type {
  AgendaEvent,
  AgendaResource,
} from '@lcabrera/ui/components/Agenda';

type AgendaPageBooking = Pick<
  AgendaEvent,
  'end' | 'label' | 'resourceId' | 'start'
>;

const toBooking = ({ end, label, resourceId, start }: AgendaPageBooking) =>
  ({
    end,
    id: `${resourceId}/${String(start)}`,
    kind: 'booking',
    label,
    resourceId,
    start,
  }) satisfies AgendaEvent;

export const AGENDA_PAGE_DATE = '2026-12-07';

export const AGENDA_PAGE_RESOURCES: readonly AgendaResource[] = [
  { id: 'ana', label: 'Ana' },
  { id: 'cleo', label: 'Cleo' },
  { id: 'bart', label: 'Bartholomew Lindqvist' },
];

export const AGENDA_PAGE_EVENTS: readonly AgendaEvent[] = [
  {
    end: '2026-12-07T10:00:00+01:00',
    label: 'Haircut',
    resourceId: 'ana',
    start: '2026-12-07T09:30:00+01:00',
  },
  {
    end: '2026-12-07T11:00:00+01:00',
    label: 'Colour',
    resourceId: 'cleo',
    start: '2026-12-07T10:00:00+01:00',
  },
  {
    end: '2026-12-07T10:00:00+01:00',
    label: 'Beard trim',
    resourceId: 'bart',
    start: '2026-12-07T09:00:00+01:00',
  },
  {
    end: '2026-12-07T18:00:00+01:00',
    label: 'Last cut',
    resourceId: 'ana',
    start: '2026-12-07T17:30:00+01:00',
  },
  {
    end: '2026-12-13T12:00:00+01:00',
    label: 'Sunday shave',
    resourceId: 'bart',
    start: '2026-12-13T11:00:00+01:00',
  },
].map((booking) => toBooking(booking));

export const AGENDA_PAGE_TIME_ZONE = 'Europe/Amsterdam';
