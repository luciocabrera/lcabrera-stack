type ResolveResizeStartWidthArgs<TWidth> = {
  readonly currentWidth: TWidth;
  readonly handle: HTMLElement;
  readonly isContentSized: boolean | undefined;
};

/** The width a resize starts from. A column that grows with its content can be drawn wider than the width it is given, so its header cell is measured. */
export const resolveResizeStartWidth = <TWidth extends number | undefined>({
  currentWidth,
  handle,
  isContentSized,
}: ResolveResizeStartWidthArgs<TWidth>): number | TWidth =>
  isContentSized === true
    ? handle.closest('th')?.offsetWidth || currentWidth
    : currentWidth;
