type IsPanelPinnedArgs = {
  readonly isPinSaved: boolean | undefined;
  readonly room: number | undefined;
};

export const isPanelPinned = ({
  isPinSaved = false,
  room,
}: IsPanelPinnedArgs) => isPinSaved && room !== 0;
