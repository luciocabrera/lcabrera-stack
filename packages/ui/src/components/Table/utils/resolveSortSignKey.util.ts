type ResolveSortSignKeyArgs = {
  readonly canSaveChoices: boolean;
  readonly persistenceKey?: string;
  readonly viewSwitchKey?: string;
};

export const resolveSortSignKey = ({
  canSaveChoices,
  persistenceKey = '',
  viewSwitchKey = persistenceKey,
}: ResolveSortSignKeyArgs) =>
  canSaveChoices && viewSwitchKey !== '' ? viewSwitchKey : undefined;
