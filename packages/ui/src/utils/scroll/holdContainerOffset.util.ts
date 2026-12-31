import { canKeyScroll } from './canKeyScroll.util';
import { canReachOffset } from './canReachOffset.util';
import { isAtOffset } from './isAtOffset.util';

type HoldContainerOffsetArgs = {
  readonly container: HTMLElement;
  readonly onRelease: () => void;
  readonly pointerTarget?: EventTarget;
  readonly top: number;
};

/** What a reader does before they scroll or act; a scroll event also fires for the browser's own clamping. */
const POINTER_EVENTS = ['pointerdown', 'touchstart', 'wheel'];

/** Sets the offset again each time the content changes, also after it was reached, because rows that replace placeholders can take it away. Ends when the reader acts, or when something else scrolls the container off an offset it had reached. Gives back a function that stops it. */
export const holdContainerOffset = ({
  container,
  onRelease,
  pointerTarget = globalThis,
  top,
}: HoldContainerOffsetArgs) => {
  const readerActs = new AbortController();
  let hasReached = isAtOffset({ container, top });

  const stop = () => {
    observer.disconnect();
    readerActs.abort();
  };

  const release = () => {
    stop();
    onRelease();
  };

  const handleReaderEvent = (event: Event) => {
    if (event instanceof KeyboardEvent && !canKeyScroll(event)) return;

    release();
  };

  const observer = new MutationObserver(() => {
    container.scrollTop = top;

    hasReached ||= isAtOffset({ container, top });
  });

  const handleScroll = () => {
    if (isAtOffset({ container, top })) {
      hasReached = true;
      return;
    }

    if (hasReached && canReachOffset({ container, top })) release();
  };

  observer.observe(container, { childList: true, subtree: true });

  container.addEventListener('scroll', handleScroll, {
    signal: readerActs.signal,
  });

  const listening = { capture: true, signal: readerActs.signal };

  globalThis.addEventListener('keydown', handleReaderEvent, listening);

  for (const type of POINTER_EVENTS) {
    pointerTarget.addEventListener(type, handleReaderEvent, listening);
  }

  return stop;
};
