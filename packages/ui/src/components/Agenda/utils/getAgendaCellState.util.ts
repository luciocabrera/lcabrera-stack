type GetAgendaCellStateArgs = {
  readonly hasWallTime: boolean;
  readonly isBusy: boolean;
  readonly isOpen: boolean;
};

export const getAgendaCellState = ({
  hasWallTime,
  isBusy,
  isOpen,
}: GetAgendaCellStateArgs) => {
  if (!hasWallTime || !isOpen) return 'closed' as const;

  return isBusy ? ('busy' as const) : ('free' as const);
};
