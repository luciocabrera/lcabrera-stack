import type {
  AgendaDayHeader,
  AgendaHeaders,
  AgendaResourceHeader,
  AgendaTarget,
} from '#ui/components/Agenda/Agenda.types';

type FromDayArgs = {
  readonly columnIndex: number | undefined;
  readonly day: AgendaDayHeader;
  readonly headers: AgendaHeaders;
  readonly index: number;
  readonly key: string;
};

type FromResourceArgs = {
  readonly headers: AgendaHeaders;
  readonly index: number;
  readonly key: string;
  readonly resource: AgendaResourceHeader;
  readonly targets: readonly AgendaTarget[];
};

type FromTargetArgs = {
  readonly headers: AgendaHeaders;
  readonly key: string;
  readonly target: AgendaTarget;
};

type ResolveAgendaHeaderMoveArgs = {
  readonly columnIndex: number | undefined;
  readonly fromKey: string | undefined;
  readonly headers: AgendaHeaders;
  readonly key: string;
  readonly targets: readonly AgendaTarget[];
};

const ROW_STEPS: ReadonlyMap<string, number> = new Map([
  ['ArrowLeft', -1],
  ['ArrowRight', 1],
]);

const fromTarget = ({ headers, key, target }: FromTargetArgs) =>
  key === 'ArrowUp' && target.order === 0
    ? headers.resources.find(
        ({ columnIndex }) => columnIndex === target.columnIndex,
      )
    : undefined;

const fromDay = ({ columnIndex, day, headers, index, key }: FromDayArgs) => {
  const step = ROW_STEPS.get(key);

  if (key !== 'ArrowDown') {
    return step === undefined ? undefined : headers.days[index + step];
  }

  const column = Math.min(
    Math.max(columnIndex ?? day.columnIndex, day.columnIndex),
    day.columnIndex + day.span - 1,
  );

  return headers.resources.find((header) => header.columnIndex === column);
};

const fromResource = ({
  headers,
  index,
  key,
  resource,
  targets,
}: FromResourceArgs) => {
  const step = ROW_STEPS.get(key);

  if (key === 'ArrowUp') {
    return headers.days.find(
      ({ columnIndex, span }) => resource.columnIndex < columnIndex + span,
    );
  }

  if (key === 'ArrowDown') {
    return targets.find(
      ({ columnIndex, order }) =>
        columnIndex === resource.columnIndex && order === 0,
    );
  }

  return step === undefined ? undefined : headers.resources[index + step];
};

export const resolveAgendaHeaderMove = ({
  columnIndex,
  fromKey,
  headers,
  key,
  targets,
}: ResolveAgendaHeaderMoveArgs) => {
  const target = targets.find((candidate) => candidate.key === fromKey);

  if (target !== undefined) return fromTarget({ headers, key, target });

  const dayIndex = headers.days.findIndex((header) => header.key === fromKey);
  const day = headers.days[dayIndex];

  if (day !== undefined) {
    return fromDay({ columnIndex, day, headers, index: dayIndex, key });
  }

  const resourceIndex = headers.resources.findIndex(
    (header) => header.key === fromKey,
  );
  const resource = headers.resources[resourceIndex];

  return (
    resource &&
    fromResource({ headers, index: resourceIndex, key, resource, targets })
  );
};
