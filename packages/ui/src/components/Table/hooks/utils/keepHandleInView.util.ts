/** Scrolls a resize handle back into view after a key has moved it. It waits a frame, because the column gets its new width only after the key press. */
export const keepHandleInView = (handle: HTMLElement) => {
  if (!('scrollIntoView' in handle)) return;

  requestAnimationFrame(() => {
    handle.scrollIntoView({
      behavior: 'instant',
      block: 'nearest',
      inline: 'nearest',
    });
  });
};
