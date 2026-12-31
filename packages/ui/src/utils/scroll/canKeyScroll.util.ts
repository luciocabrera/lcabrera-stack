const MODIFIER_KEYS = new Set(['Alt', 'AltGraph', 'Control', 'Meta', 'Shift']);

/** The keys that still scroll with Alt, Control or Meta held; the others are shortcuts, such as Alt and an arrow for Back. */
const SCROLL_KEYS_WITH_MODIFIER = new Set([
  'ArrowDown',
  'ArrowUp',
  'End',
  'Home',
]);

type CanKeyScrollArgs = Pick<
  KeyboardEvent,
  'altKey' | 'ctrlKey' | 'key' | 'metaKey'
>;

/** Whether a key press may move the page, by itself or by moving the focus. */
export const canKeyScroll = ({
  altKey,
  ctrlKey,
  key,
  metaKey,
}: CanKeyScrollArgs) =>
  altKey || ctrlKey || metaKey
    ? SCROLL_KEYS_WITH_MODIFIER.has(key)
    : !MODIFIER_KEYS.has(key);
