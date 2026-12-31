const PANEL_WIDTH_REM = 26;
const ROWS_WIDTH_REM = 20;
const RETURN_MARGIN_REM = 2;

type ResolvePinnedPanelRoomArgs = {
  readonly currentRoom: number | undefined;
  readonly rootFontSize: number;
  readonly tableWidth: number;
};

export const resolvePinnedPanelRoom = ({
  currentRoom,
  rootFontSize,
  tableWidth,
}: ResolvePinnedPanelRoomArgs) => {
  if (tableWidth === 0) return currentRoom;

  const neededRem =
    PANEL_WIDTH_REM +
    ROWS_WIDTH_REM +
    (currentRoom === 0 ? RETURN_MARGIN_REM : 0);

  return tableWidth < neededRem * rootFontSize
    ? 0
    : tableWidth - ROWS_WIDTH_REM * rootFontSize;
};
