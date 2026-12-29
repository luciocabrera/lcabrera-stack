import type { PointerEvent } from 'react';

import { useRef } from 'react';

import type {
  ImagePosition,
  ImageSize,
} from '#ui/components/PositionedImage/PositionedImage.types';

import type { Point } from '../utils/dragImage.util';

import { dragImage } from '../utils/dragImage.util';

type Drag = {
  readonly from: readonly Finger[];
  readonly latest: ImagePosition;
  readonly start: ImagePosition;
  readonly to: readonly Finger[];
};

type Finger = Point & { readonly id: number };

type RestartArgs = {
  readonly fingers: readonly Finger[];
  readonly start: ImagePosition;
};

type UseImageDragArgs = {
  readonly aspectRatio: number;
  /** Left out while the image cannot move. */
  readonly imageSize: ImageSize | undefined;
  readonly minSize: number;
  readonly onMove: (position: ImagePosition) => void;
  readonly position: ImagePosition;
};

const toFinger = ({ clientX, clientY, pointerId }: PointerEvent): Finger => ({
  id: pointerId,
  x: clientX,
  y: clientY,
});

const toFrameBox = (element: Element) => {
  const { height, left, top, width } = element.getBoundingClientRect();

  return {
    centerX: left + width / 2,
    centerY: top + height / 2,
    height,
    width,
  };
};

/** The pointer handlers of the frame: one finger or the mouse moves the image, two fingers also zoom it. */
export const useImageDrag = ({
  aspectRatio,
  imageSize,
  minSize,
  onMove,
  position,
}: UseImageDragArgs) => {
  const dragRef = useRef<Drag>(undefined);

  // The drag starts again from where it is when a finger joins or leaves, so
  // the image does not jump to the new middle between them.
  const restart = ({ fingers, start }: RestartArgs) => {
    dragRef.current =
      fingers.length === 0
        ? undefined
        : { from: fingers, latest: start, start, to: fingers };
  };

  const handlePointerDown = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;
    const fingers = drag?.to ?? [];

    if (imageSize === undefined || event.button !== 0 || fingers.length > 1)
      return;

    event.currentTarget.setPointerCapture(event.pointerId);
    restart({
      fingers: [...fingers, toFinger(event)],
      start: drag?.latest ?? position,
    });
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;

    if (
      imageSize === undefined ||
      !drag?.to.some(({ id }) => id === event.pointerId)
    )
      return;

    const to = drag.to.map((finger) =>
      finger.id === event.pointerId ? toFinger(event) : finger,
    );
    const latest = dragImage({
      aspectRatio,
      frame: toFrameBox(event.currentTarget),
      from: drag.from,
      imageSize,
      minSize,
      position: drag.start,
      to,
    });

    dragRef.current = { ...drag, latest, to };
    onMove(latest);
  };

  const handlePointerEnd = (event: PointerEvent<HTMLElement>) => {
    const drag = dragRef.current;

    if (!drag?.to.some(({ id }) => id === event.pointerId)) return;

    restart({
      fingers: drag.to.filter(({ id }) => id !== event.pointerId),
      start: drag.latest,
    });
  };

  return {
    onLostPointerCapture: handlePointerEnd,
    onPointerCancel: handlePointerEnd,
    onPointerDown: handlePointerDown,
    onPointerMove: handlePointerMove,
    onPointerUp: handlePointerEnd,
  };
};
