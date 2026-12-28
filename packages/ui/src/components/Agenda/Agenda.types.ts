import type {
  StyleXArray,
  StyleXStyles,
  Theme,
  VarGroup,
} from '@stylexjs/stylex';
import type { ReactNode } from 'react';
import type { To } from 'react-router';

import type { AvatarProps } from '#ui/components/Avatar/Avatar.types';
import type { StatusBadgeTone } from '#ui/components/StatusBadge/StatusBadge.types';

export type AgendaBlock = AgendaInterval & {
  readonly event: AgendaEvent;
  readonly groupId: string | undefined;
  readonly key: string;
  readonly lane: number;
  readonly lanes: number;
  readonly name: string;
  readonly offset: number;
  readonly part: string | undefined;
  readonly row: number;
  readonly span: number;
  readonly times: string;
};

export type AgendaCell = {
  readonly blocks: readonly AgendaBlock[];
  readonly column: AgendaColumn;
  readonly key: string;
  readonly slot: AgendaSlotCell | undefined;
  readonly start: number;
  readonly state: AgendaCellState;
};

export type AgendaColumn = {
  readonly date: string;
  readonly dayName: string;
  readonly isDayStart: boolean;
  readonly isToday: boolean;
  readonly key: string;
  readonly resource: AgendaResource;
};

export type AgendaDay = {
  readonly date: string;
  readonly isToday: boolean;
  readonly label: string;
  readonly name: string;
};

export type AgendaEvent = {
  /** An ISO 8601 string with an offset, or a `Date`; the event ends before it. */
  readonly end: AgendaInstant;
  /** Events with the same one are parts of one thing: they are highlighted together, and each is named as one of the parts. */
  readonly groupId?: string;
  readonly id: string;
  /** `timeOff` draws the block muted; its label is the reason. */
  readonly kind: AgendaEventKind;
  readonly label: string;
  /** Drawn after the label, and named after it in the block's accessible name and tooltip. */
  readonly marks?: readonly AgendaEventMark[];
  readonly resourceId: string;
  /** An ISO 8601 string with an offset, or a `Date`. */
  readonly start: AgendaInstant;
  /** Ignored by a `timeOff` block. */
  readonly tone?: StatusBadgeTone;
};

export type AgendaEventDetailsArgs = {
  /** Closes the popover and gives focus back to the block that opened it. */
  readonly close: () => void;
};

export type AgendaEventKind = 'booking' | 'timeOff';

export type AgendaEventMark = {
  /** Drawn in place of the label, which becomes its accessible name. */
  readonly icon?: ReactNode;
  readonly key: string;
  readonly label: string;
};

export type AgendaEventPart = {
  readonly groupId: string;
  readonly number: number;
  readonly total: number;
};

export type AgendaHeaderMeasure = {
  readonly isCut: boolean;
  readonly key: string;
};

export type AgendaHeaderPositions = {
  readonly days: readonly Pick<
    AgendaDayHeader,
    'columnIndex' | 'key' | 'span'
  >[];
  readonly resources: readonly Pick<
    AgendaResourceHeader,
    'columnIndex' | 'key'
  >[];
};

export type AgendaHeaders = {
  readonly days: readonly AgendaDayHeader[];
  readonly resources: readonly AgendaResourceHeader[];
};

export type AgendaHeadFocus = {
  readonly cutKeys: ReadonlySet<string>;
  readonly focusKey: string | undefined;
  readonly isReachable: boolean;
  readonly onMeasure: (measure: AgendaHeaderMeasure) => void;
  readonly tabStopKey: string | undefined;
};

export type AgendaInstant = Date | string;

export type AgendaInterval = {
  readonly end: number;
  readonly start: number;
};

export type AgendaLayout = {
  readonly blocks: readonly AgendaBlock[];
  readonly columns: readonly AgendaColumn[];
  readonly days: readonly AgendaDay[];
  readonly headers: AgendaHeaders;
  readonly rows: readonly AgendaRow[];
  readonly targets: readonly AgendaTarget[];
};

export type AgendaOpenRange = {
  readonly end: AgendaInstant;
  readonly resourceId: string;
  readonly start: AgendaInstant;
};

export type AgendaProps = {
  /** Merged last on the root, and takes a `stylex.createTheme` result next to the styles. */
  readonly customStylex?: StyleXArray<
    StyleXStyles | Theme<VarGroup<Record<never, never>>>
  >;
  /** The day shown, or any day of the week shown, as `YYYY-MM-DD` in `timeZone`. */
  readonly date: string;
  /** The hour the grid ends at, up to 24. Unset, the hour after the latest open or booked minute, or 18. */
  readonly endHour?: number;
  readonly events?: readonly AgendaEvent[];
  /** Turns the previous, next and today controls into links. */
  readonly getDateHref?: (date: string) => To;
  /** Turns each free slot into a link that works without JavaScript. */
  readonly getSlotHref?: (slot: AgendaSlot) => To;
  /** The accessible name of the grid. */
  readonly label: string;
  /** Called with the `YYYY-MM-DD` date a previous, next or today control moves to. */
  readonly onNavigate?: (date: string) => void;
  readonly onSelectEvent?: (event: AgendaEvent) => void;
  readonly onSelectSlot?: (slot: AgendaSlot) => void;
  /** When given, only the slots inside a resource's ranges can be selected, and the rest are drawn closed. */
  readonly openRanges?: readonly AgendaOpenRange[];
  /** Selecting a block opens a popover anchored to it, holding what this returns. Returning `null`, `undefined` or `false` opens none; an element that renders nothing still opens one. */
  readonly renderEventDetails?: (
    event: AgendaEvent,
    args: AgendaEventDetailsArgs,
  ) => ReactNode;
  readonly resources: readonly AgendaResource[];
  /** Minutes, dividing an hour. Defaults to 15. */
  readonly slotMinutes?: number;
  /** The hour the grid starts at. Unset, the hour of the earliest open or booked minute, or 8. */
  readonly startHour?: number;
  /** An IANA time zone the grid draws its days and times in. */
  readonly timeZone: string;
  /** `YYYY-MM-DD` in `timeZone`. */
  readonly today?: string;
  readonly view: AgendaView;
  /** 0 is Sunday. Defaults to 1, Monday. */
  readonly weekStartsOn?: AgendaWeekday;
};

export type AgendaResource = {
  /** Draws an avatar beside the label, in place of the marker, from the label and `color`; `{}` draws the initials. */
  readonly avatar?: AgendaResourceAvatar;
  /** A CSS colour for a marker beside the label. */
  readonly color?: string;
  readonly id: string;
  readonly label: string;
};

export type AgendaResourceAvatar = Pick<
  AvatarProps,
  'sizes' | 'src' | 'srcSet'
> & {
  /** The name the initials come from. Defaults to the resource's `label`. */
  readonly name?: string;
};

export type AgendaRow = {
  readonly cells: readonly AgendaCell[];
  readonly isHour: boolean;
  readonly key: string;
  readonly label: string;
};

export type AgendaSelection = AgendaSelectionProps & {
  readonly details:
    | undefined
    | {
        readonly anchorRef: (element: HTMLElement | null) => void;
        readonly key: string | undefined;
        readonly onOpen: (key: string) => void;
      };
};

export type AgendaSelectionProps = Pick<
  AgendaProps,
  'getSlotHref' | 'onSelectEvent' | 'onSelectSlot'
>;

export type AgendaSlot = {
  /** `YYYY-MM-DD` in the agenda's time zone. */
  readonly date: string;
  readonly end: Date;
  readonly resource: AgendaResource;
  readonly start: Date;
  /** `HH:mm` on a 24-hour clock in the agenda's time zone. */
  readonly time: string;
};

export type AgendaSlotCell = {
  readonly name: string;
  readonly slot: AgendaSlot;
};

export type AgendaTarget = {
  readonly columnIndex: number;
  readonly end: number;
  readonly key: string;
  readonly order: number;
  readonly start: number;
};

export type AgendaTargetPosition = Pick<
  AgendaTarget,
  'columnIndex' | 'key' | 'order'
>;

export type AgendaView = 'day' | 'week';

export type AgendaWeekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

type AgendaCellState = 'busy' | 'closed' | 'free';

type AgendaDayHeader = {
  readonly columnIndex: number;
  readonly day: AgendaDay;
  readonly key: string;
  readonly span: number;
};

type AgendaResourceHeader = {
  readonly column: AgendaColumn;
  readonly columnIndex: number;
  readonly key: string;
};
