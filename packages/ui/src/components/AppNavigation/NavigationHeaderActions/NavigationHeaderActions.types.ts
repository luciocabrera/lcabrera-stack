export type NavigationHeaderActionsProps = {
  readonly controlButtonSize: 'md' | 'mini' | 'sm';
  readonly controlTooltipPlacement: 'right' | undefined;
  readonly isCollapsed: boolean;
  readonly isExpanded: boolean;
  readonly navIconSize: number;
  readonly onToggleExpanded: () => void;
};
