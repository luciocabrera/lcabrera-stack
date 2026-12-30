type ResolveTableChoicesKeyArgs = {
  readonly canSaveChoices: boolean;
  readonly persistenceKey?: string;
  readonly viewSwitchKey?: string;
};

export const resolveTableChoicesKey = ({
  canSaveChoices,
  persistenceKey = '',
  viewSwitchKey = persistenceKey,
}: ResolveTableChoicesKeyArgs) =>
  canSaveChoices && viewSwitchKey !== '' ? viewSwitchKey : undefined;
