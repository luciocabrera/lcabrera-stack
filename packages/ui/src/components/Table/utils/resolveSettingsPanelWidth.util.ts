type ResolveSettingsPanelWidthArgs = {
  readonly room: number | undefined;
  readonly width: unknown;
};

export const resolveSettingsPanelWidth = ({
  room = Number.POSITIVE_INFINITY,
  width,
}: ResolveSettingsPanelWidthArgs) =>
  typeof width === 'number' && Number.isFinite(width) && width > 0
    ? Math.min(width, room)
    : undefined;
