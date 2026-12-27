type IsKeyboardEntryArgs = {
  readonly isAwaitingEntry: boolean;
  readonly target: HTMLElement;
};

export const isKeyboardEntry = ({
  isAwaitingEntry,
  target,
}: IsKeyboardEntryArgs) =>
  isAwaitingEntry &&
  target.tabIndex === 0 &&
  target.matches('[role="gridcell"]:focus-visible');
