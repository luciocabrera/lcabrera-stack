import type { StyleXStyles } from '@stylexjs/stylex';

import type {
  ImageFrameShape,
  ImagePosition,
} from '#ui/components/PositionedImage';

export type ImagePositionerProps = {
  /** Read with the element that takes the focus, after the hint. */
  readonly 'aria-describedby'?: string;
  /** The frame's width divided by its height. Defaults to 1. */
  readonly aspectRatio?: number;
  /** Applied last to the box around the frame, its controls and its previews. */
  readonly customStylex?: StyleXStyles;
  /** Goes on the element that takes the focus, for a label and a failed submit. */
  readonly id?: string;
  /** Where the button to centre again goes. Defaults to the middle, with no zoom. */
  readonly initialValue?: ImagePosition;
  readonly isDisabled?: boolean;
  /** Draws the frame as a circle, or as an ellipse when it is not square. */
  readonly isRound?: boolean;
  /** Names the frame and its controls together, in a form too: the field's own label is not read with the sliders. */
  readonly label: string;
  /** The smallest `size` a reader can choose, which is the largest zoom. Defaults to 1/3, a zoom of 3. With 1 there is no zoom. */
  readonly minSize?: number;
  /** Adds a hidden input that posts the value as JSON. */
  readonly name?: string;
  /** Called when the reader moves or zooms the image, with a value inside the image and four decimals. Never called on load. */
  readonly onChange: (value: ImagePosition) => void;
  /** The image did not load. The controls are disabled and a text says so. */
  readonly onError?: () => void;
  /** Widths in CSS pixels, each drawn as a small copy of the result. */
  readonly previewWidths?: readonly number[];
  /** The frame's outline: `'arch'` rounds the two upper corners by half the frame's width. Unset is `'rectangle'`, or `'round'` with `isRound`, which it wins over. */
  readonly shape?: ImageFrameShape;
  /** The whole image. A new one keeps `value`. */
  readonly src: string;
  readonly value: ImagePosition;
};
