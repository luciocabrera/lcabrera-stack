export type SidePanelHeaderToolbarProps = {
  readonly isBusy?: boolean;
  readonly isPinned: boolean;
  readonly onClose: () => void;
  /** Left out, the toolbar shows no pin button. */
  readonly onTogglePin?: () => void;
};
