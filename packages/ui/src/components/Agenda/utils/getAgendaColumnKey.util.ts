type GetAgendaColumnKeyArgs = {
  readonly date: string;
  readonly resourceId: string;
};

export const getAgendaColumnKey = ({
  date,
  resourceId,
}: GetAgendaColumnKeyArgs) =>
  `${encodeURIComponent(date)}/${encodeURIComponent(resourceId)}`;
