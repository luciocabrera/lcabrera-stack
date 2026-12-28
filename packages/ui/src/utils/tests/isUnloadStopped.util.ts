/**
 * Whether something on the page asks before a reload or a closed tab.
 */

export const isUnloadStopped = () => {
  const event = new Event('beforeunload', { cancelable: true });
  globalThis.dispatchEvent(event);

  return event.defaultPrevented;
};
