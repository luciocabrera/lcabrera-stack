import { canKeyScroll } from './canKeyScroll.util';
import { isAtOffset } from './isAtOffset.util';

type HoldContainerOffsetArgs = {
  readonly container: HTMLElement;
  readonly onRelease: () => void;
  readonly top: number;
};

/** What a reader does before they scroll or act; a scroll event also fires for the browser's own clamping. */
const READER_EVENTS = ['keydown', 'pointerdown', 'touchstart', 'wheel'];

/** Sets the offset again each time the content changes, until it is reached or the reader acts. Gives back a function that stops it. */
export const holdContainerOffset = ({
  container,
  onRelease,
  top,
}: HoldContainerOffsetArgs) => {
  const readerActs = new AbortController();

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

    if (isAtOffset({ container, top })) release();
  });

  observer.observe(container, { childList: true, subtree: true });

  for (const type of READER_EVENTS) {
    globalThis.addEventListener(type, handleReaderEvent, {
      capture: true,
      signal: readerActs.signal,
    });
  }

  return stop;
};
