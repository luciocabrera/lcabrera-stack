export const isTouchClick = (event: Event) =>
  'pointerType' in event && event.pointerType === 'touch';
