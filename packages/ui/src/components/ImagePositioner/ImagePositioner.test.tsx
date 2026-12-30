// @vitest-environment jsdom

import type { StyleXStyles } from '@stylexjs/stylex';

import * as stylex from '@stylexjs/stylex';
import {
  cleanup,
  fireEvent,
  render,
  screen,
  within,
} from '@testing-library/react';
import { useState } from 'react';
import { createRoutesStub } from 'react-router';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { buttonStyles } from '#ui/components/Button/Button.stylex';
import { Form } from '#ui/components/Form';
import { frameShapeStyles } from '#ui/components/PositionedImage/frameShape.stylex';
import { Text } from '#ui/components/Text';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { stubImageSize } from '#ui/utils/tests/stubImageSize.util';

import type { ImagePosition } from '.';
import type { ImagePositionerProps } from './ImagePositioner.types';

import { ImagePositioner } from './ImagePositioner.component';
import { styles } from './ImagePositionerFrame/ImagePositionerFrame.stylex';

const FAILED = 'The image could not be loaded.';
const HINT =
  'Drag the image, or use the arrow keys. Zoom in to move it further.';
const START: ImagePosition = { size: 0.5, x: 0.5, y: 0.5 };

const onChange = vi.fn<(value: ImagePosition) => void>();

type Overrides = Partial<ImagePositionerProps>;

const Controlled = (props: Overrides) => {
  const [value, setValue] = useState(props.value ?? START);

  return (
    <ImagePositioner
      label='Portrait'
      src='/robin.webp'
      {...props}
      onChange={(next) => {
        onChange(next);
        setValue(next);
      }}
      value={value}
    />
  );
};

const getPicture = (container: HTMLElement) => {
  const picture = container.querySelector('img');

  if (picture === null) throw new Error('No image was drawn.');

  return picture;
};

const getFrame = (container: HTMLElement) => {
  const frame = getPicture(container).closest('label');

  if (frame === null) throw new Error('No frame was drawn.');

  return frame;
};

const renderLoaded = (props: Overrides = {}) => {
  const { container } = render(<Controlled {...props} />);

  fireEvent.load(getPicture(container));

  return { container, frame: getFrame(container) };
};

const getSlider = (name: string) =>
  screen.getByRole<HTMLInputElement>('slider', { name });

const getCenterButton = () =>
  screen.getByRole<HTMLButtonElement>('button', { name: 'Center again' });

const getHorizontal = () => getSlider('Position from left to right');

type HasStyleArgs = {
  readonly element: Element | null;
  readonly style: StyleXStyles;
};

const hasStyle = ({ element, style }: HasStyleArgs) =>
  (stylex.props(style).className ?? '')
    .split(' ')
    .every((name) => element?.classList.contains(name));

const getTextStyle = (tone: 'error' | 'secondary') => {
  const { container } = render(
    <Text as='span' size='sm' tone={tone}>
      Text
    </Text>,
  );

  return container.firstElementChild?.className;
};

type DragRightArgs = {
  readonly distance: number;
  readonly frame: HTMLElement;
};

const dragRight = ({ distance, frame }: DragRightArgs) => {
  fireEvent.pointerDown(frame, { clientX: 100, clientY: 100, pointerId: 1 });
  fireEvent.pointerMove(frame, {
    clientX: 100 + distance,
    clientY: 100,
    pointerId: 1,
  });
};

const onValuesChange = vi.fn<(args: unknown) => void>();
const setPointerCapture = vi.fn<(id: number) => void>();

const PortraitForm = () => (
  <Form<{ readonly portrait: ImagePosition }>
    cancelTo='/'
    fields={[
      {
        accessor: 'portrait',
        label: 'Portrait',
        renderField: ({ describedBy, fieldId, isDisabled, ...field }) => (
          <ImagePositioner
            aria-describedby={describedBy}
            id={fieldId}
            isDisabled={isDisabled}
            label='Portrait'
            onChange={field.onChange}
            src='/robin.webp'
            value={field.value as ImagePosition}
          />
        ),
        type: 'custom',
      },
    ]}
    initialValues={{ portrait: START }}
    mode='edit'
    onValuesChange={onValuesChange}
  />
);

beforeEach(() => {
  stubImageSize({ height: 400, width: 400 });
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
    new DOMRect(0, 0, 200, 200),
  );
  HTMLElement.prototype.setPointerCapture = setPointerCapture;
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  onChange.mockReset();
  onValuesChange.mockReset();
  setPointerCapture.mockReset();
  vi.restoreAllMocks();
});

describe('ImagePositioner', () => {
  it('reports nothing on load, also for a value outside the image', () => {
    renderLoaded({ value: { size: 0.5, x: 0, y: 0 } });

    expect(onChange).not.toHaveBeenCalled();
    expect(getHorizontal().value).toBe('100');
  });

  it('moves the image with the pointer and stops when it is lifted', () => {
    const { frame } = renderLoaded();

    dragRight({ distance: 20, frame });

    expect(onChange).toHaveBeenLastCalledWith({ size: 0.5, x: 0.45, y: 0.5 });

    fireEvent.pointerUp(frame, { pointerId: 1 });

    expect(document.activeElement).toBe(getHorizontal());

    fireEvent.pointerMove(frame, { clientX: 150, clientY: 100, pointerId: 1 });

    expect(onChange).toHaveBeenCalledOnce();
  });

  it('ignores the other mouse buttons', () => {
    const { frame } = renderLoaded();

    fireEvent.pointerDown(frame, { button: 2, pointerId: 1 });
    fireEvent.pointerMove(frame, { clientX: 150, pointerId: 1 });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('follows only the pointer that was pressed', () => {
    const { frame } = renderLoaded();

    fireEvent.pointerDown(frame, { clientX: 100, clientY: 100, pointerId: 1 });

    expect(setPointerCapture).toHaveBeenCalledWith(1);

    fireEvent.pointerMove(frame, { clientX: 150, clientY: 100, pointerId: 2 });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('drags where the browser has no pointer capture', () => {
    Reflect.deleteProperty(HTMLElement.prototype, 'setPointerCapture');

    const { frame } = renderLoaded();

    dragRight({ distance: 20, frame });

    expect(onChange).toHaveBeenLastCalledWith({ size: 0.5, x: 0.45, y: 0.5 });
  });

  it('starts each drag from where the image is by then', () => {
    const { frame } = renderLoaded({ initialValue: START });

    dragRight({ distance: 40, frame });
    fireEvent.pointerUp(frame, { pointerId: 1 });
    fireEvent.click(screen.getByRole('button', { name: 'Center again' }));
    dragRight({ distance: 20, frame });

    expect(onChange).toHaveBeenLastCalledWith({ size: 0.5, x: 0.45, y: 0.5 });
  });

  it('only takes the focus when a pointer is lifted without a press', () => {
    const { frame } = renderLoaded();

    fireEvent.pointerUp(frame, { pointerId: 1 });

    expect(document.activeElement).toBe(getHorizontal());
    expect(onChange).not.toHaveBeenCalled();
  });

  it('zooms from the middle of the frame, wherever that is on the page', () => {
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(
      new DOMRect(50, 100, 200, 200),
    );

    const { frame } = renderLoaded();

    fireEvent.pointerDown(frame, { clientX: 130, clientY: 200, pointerId: 1 });
    fireEvent.pointerDown(frame, { clientX: 170, clientY: 200, pointerId: 2 });
    fireEvent.pointerMove(frame, { clientX: 180, clientY: 200, pointerId: 2 });

    expect(onChange).toHaveBeenLastCalledWith({ size: 0.4, x: 0.49, y: 0.5 });
  });

  it('ignores a third finger', () => {
    const { frame } = renderLoaded();

    fireEvent.pointerDown(frame, { clientX: 80, clientY: 100, pointerId: 1 });
    fireEvent.pointerDown(frame, { clientX: 120, clientY: 100, pointerId: 2 });
    fireEvent.pointerDown(frame, { clientX: 100, clientY: 150, pointerId: 3 });
    fireEvent.pointerMove(frame, { clientX: 100, clientY: 180, pointerId: 3 });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('forgets a press from before the image loaded', () => {
    const { container } = render(<Controlled />);
    const frame = getFrame(container);

    fireEvent.pointerDown(frame, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.load(getPicture(container));
    fireEvent.pointerMove(frame, { clientX: 150, clientY: 100, pointerId: 1 });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('stops a drag when another image comes in', () => {
    const { container, rerender } = render(<Controlled />);
    const frame = getFrame(container);

    fireEvent.load(getPicture(container));
    fireEvent.pointerDown(frame, { clientX: 100, clientY: 100, pointerId: 1 });
    rerender(<Controlled src='/other.webp' />);
    fireEvent.pointerMove(frame, { clientX: 150, clientY: 100, pointerId: 1 });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('zooms with two fingers and goes on with the one that stays', () => {
    const { frame } = renderLoaded();

    fireEvent.pointerDown(frame, { clientX: 80, clientY: 100, pointerId: 1 });
    fireEvent.pointerDown(frame, { clientX: 120, clientY: 100, pointerId: 2 });
    fireEvent.pointerMove(frame, { clientX: 130, clientY: 100, pointerId: 2 });

    const zoomed = onChange.mock.lastCall?.[0];

    expect(zoomed?.size).toBe(0.4);

    fireEvent.pointerUp(frame, { pointerId: 2 });

    expect(onChange).toHaveBeenCalledOnce();

    fireEvent.pointerMove(frame, { clientX: 80, clientY: 120, pointerId: 1 });

    expect(onChange.mock.lastCall?.[0]).toMatchObject({
      size: 0.4,
      x: zoomed?.x,
      y: 0.46,
    });
  });

  it.each([
    { key: 'ArrowRight', x: 0.49, y: 0.5 },
    { key: 'ArrowLeft', x: 0.51, y: 0.5 },
    { key: 'ArrowDown', x: 0.5, y: 0.49 },
    { key: 'ArrowUp', x: 0.5, y: 0.51 },
  ])('moves the image the way $key points', ({ key, x, y }) => {
    renderLoaded();

    expect(fireEvent.keyDown(getHorizontal(), { key })).toBe(false);
    expect(onChange).toHaveBeenCalledExactlyOnceWith({ size: 0.5, x, y });
  });

  it('reads out both directions from the slider that holds the focus', () => {
    renderLoaded();

    expect(getHorizontal().getAttribute('aria-valuetext')).toBe(
      '50% from the left, 50% from the top',
    );

    fireEvent.keyDown(getHorizontal(), { key: 'ArrowDown' });

    expect(getHorizontal().getAttribute('aria-valuetext')).toBe(
      '50% from the left, 52% from the top',
    );
  });

  it('leaves any other key alone', () => {
    renderLoaded();

    expect(fireEvent.keyDown(getHorizontal(), { key: 'Tab' })).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('moves each direction from a slider of its own', () => {
    renderLoaded();
    fireEvent.change(getHorizontal(), { target: { value: '100' } });

    expect(onChange).toHaveBeenLastCalledWith({ size: 0.5, x: 0.25, y: 0.5 });

    fireEvent.change(getSlider('Position from top to bottom'), {
      target: { value: '0' },
    });

    expect(onChange).toHaveBeenLastCalledWith({ size: 0.5, x: 0.25, y: 0.75 });
  });

  it('takes one stop with the Tab key, on the first slider', () => {
    renderLoaded();

    expect(getHorizontal().tabIndex).toBe(0);
    expect(getSlider('Position from top to bottom').tabIndex).toBe(-1);
  });

  it('zooms in as far as the smallest size', () => {
    renderLoaded({ minSize: 0.25 });

    const zoom = getSlider('Zoom');

    expect(zoom.disabled).toBe(false);
    expect(zoom.max).toBe('4');

    fireEvent.change(zoom, { target: { value: '2.5' } });

    expect(onChange).toHaveBeenLastCalledWith({ size: 0.4, x: 0.5, y: 0.5 });
  });

  it('zooms from the slider, and out again without leaving the image', () => {
    renderLoaded({ value: { size: 0.5, x: 0.25, y: 0.5 } });

    const zoom = getSlider('Zoom');

    expect(zoom.getAttribute('aria-valuetext')).toBe('200%');

    fireEvent.change(zoom, { target: { value: '1' } });

    expect(onChange).toHaveBeenLastCalledWith({ size: 1, x: 0.5, y: 0.5 });
  });

  it.each([1, 2])('has no zoom when the smallest size is %d', (minSize) => {
    renderLoaded({ minSize });

    expect(getSlider('Zoom').disabled).toBe(true);
    expect(getHorizontal().disabled).toBe(false);
  });

  it('centres again where the application says', () => {
    renderLoaded({ initialValue: { size: 0.4, x: 0.6, y: 0.3 } });
    fireEvent.click(screen.getByRole('button', { name: 'Center again' }));

    expect(onChange).toHaveBeenCalledExactlyOnceWith({
      size: 0.4,
      x: 0.6,
      y: 0.3,
    });
  });

  it.each([
    { initialValue: START, name: 'the initial value', value: START },
    {
      initialValue: { size: 0.5, x: 0, y: 0.5 },
      name: 'an initial value outside the image',
      value: { size: 0.5, x: 0.25, y: 0.5 },
    },
    {
      initialValue: { size: 0.5, x: 1 / 3, y: 0.5 },
      name: 'an initial value with more decimals',
      value: { size: 0.5, x: 0.3333, y: 0.5 },
    },
  ])('has nothing to centre at $name', ({ initialValue, value }) => {
    renderLoaded({ initialValue, value });

    const button = getCenterButton();

    expect(button.getAttribute('aria-disabled')).toBe('true');

    fireEvent.click(button);

    expect(onChange).not.toHaveBeenCalled();
  });

  it.each([
    { name: 'a move', slider: 'Position from left to right', value: '100' },
    { name: 'a zoom', slider: 'Zoom', value: '2.5' },
  ])('can centre again after $name', ({ slider, value }) => {
    renderLoaded({ initialValue: START });
    fireEvent.change(getSlider(slider), { target: { value } });

    expect(getCenterButton().hasAttribute('aria-disabled')).toBe(false);
  });

  it('is only disabled, and not faded twice, at the initial value of a disabled field', () => {
    renderLoaded({ initialValue: START, isDisabled: true });

    const button = getCenterButton();

    expect(button.disabled).toBe(true);
    expect(button.hasAttribute('aria-disabled')).toBe(false);
  });

  it('draws the button lighter than the Submit of a form', () => {
    renderLoaded();

    expect(
      hasStyle({
        element: getCenterButton(),
        style: buttonStyles.variant.outline,
      }),
    ).toBe(true);
  });

  it('keeps the focus on the button that centred the image', () => {
    renderLoaded({ initialValue: START, value: { size: 0.4, x: 0.6, y: 0.3 } });

    const button = getCenterButton();

    button.focus();
    fireEvent.click(button);

    expect(onChange).toHaveBeenCalledExactlyOnceWith(START);
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.disabled).toBe(false);
    expect(document.activeElement).toBe(button);
  });

  it('draws a preview for each width', () => {
    const { container } = renderLoaded({ previewWidths: [120, 64] });

    expect(screen.getByRole('img', { name: 'Preview' })).toBeTruthy();
    expect(container.querySelectorAll('img')).toHaveLength(3);
  });

  it('draws no preview, no circle and no field it was not asked for', () => {
    const { container, frame } = renderLoaded();

    expect(screen.queryByRole('img', { name: 'Preview' })).toBeNull();
    expect(container.querySelector('input[type="hidden"]')).toBeNull();
    expect(
      hasStyle({ element: frame.parentElement, style: frameShapeStyles.round }),
    ).toBe(false);
  });

  it('puts the focus ring around the circle', () => {
    const { frame } = renderLoaded({ isRound: true });

    expect(
      hasStyle({ element: frame.parentElement, style: frameShapeStyles.round }),
    ).toBe(true);
  });

  it('describes the sliders with the hint, and with what the field adds', () => {
    renderLoaded({ 'aria-describedby': 'help' });

    const ids = getHorizontal().getAttribute('aria-describedby')?.split(' ');

    expect(ids).toEqual([screen.getByText(HINT).id, 'help']);

    cleanup();
    renderLoaded();

    expect(getHorizontal().getAttribute('aria-describedby')).toBe(
      screen.getByText(HINT).id,
    );
  });

  it('is disabled until the image loads, and again for a new one', () => {
    const { container, rerender } = render(<Controlled />);

    const controls = [
      ...screen.getAllByRole<HTMLInputElement>('slider'),
      screen.getByRole<HTMLButtonElement>('button', { name: 'Center again' }),
    ];
    const frame = getFrame(container);

    expect(controls.map(({ disabled }) => disabled)).toEqual([
      true,
      true,
      true,
      true,
    ]);
    expect(hasStyle({ element: frame, style: styles.disabled })).toBe(true);

    fireEvent.load(getPicture(container));

    expect(controls.map(({ disabled }) => disabled)).toEqual([
      false,
      false,
      false,
      false,
    ]);
    expect(hasStyle({ element: frame, style: styles.disabled })).toBe(false);

    rerender(<Controlled src='/other.webp' />);

    expect(getHorizontal().disabled).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('moves nothing from a key or a slider before the image loads', () => {
    render(<Controlled />);
    fireEvent.keyDown(getHorizontal(), { key: 'ArrowRight' });

    for (const slider of screen.getAllByRole('slider'))
      fireEvent.change(slider, { target: { value: '1' } });

    expect(onChange).not.toHaveBeenCalled();
  });

  it('does nothing while it is disabled', () => {
    const { frame } = renderLoaded({ isDisabled: true });

    fireEvent.pointerDown(frame, { pointerId: 1 });
    fireEvent.pointerMove(frame, { clientX: 150, pointerId: 1 });

    expect(onChange).not.toHaveBeenCalled();
    expect(getSlider('Zoom').disabled).toBe(true);
  });

  it('says so when the image fails', () => {
    const onError = vi.fn<() => void>();
    const { container } = render(<Controlled onError={onError} />);

    expect(screen.getByText(HINT).className).toBe(getTextStyle('secondary'));

    fireEvent.error(getPicture(container));

    expect(onError).toHaveBeenCalledOnce();
    expect(screen.getByText(FAILED).className).toBe(getTextStyle('error'));
    expect(getHorizontal().disabled).toBe(true);
  });

  it('counts an image without pixels as failed', () => {
    stubImageSize({ height: 0, width: 0 });
    renderLoaded();

    expect(screen.getByText(FAILED)).toBeTruthy();
    expect(getHorizontal().disabled).toBe(true);
  });

  it('keeps the hint for an image that loaded', () => {
    renderLoaded();

    expect(screen.getByText(HINT)).toBeTruthy();
    expect(screen.queryByText(FAILED)).toBeNull();
  });

  it('posts the value as JSON under its name', () => {
    const { container } = renderLoaded({ name: 'portrait' });
    const input = container.querySelector<HTMLInputElement>(
      'input[name="portrait"]',
    );

    expect(JSON.parse(input?.value ?? '')).toEqual(START);
  });

  it('renders on the server', () => {
    const picture = getPicture(renderServerMarkup(<Controlled />));

    expect(picture.getAttribute('src')).toBe('/robin.webp');
  });

  it('counts as an edit in a form, and takes the click on its label', () => {
    const Stub = createRoutesStub([
      {
        Component: PortraitForm,
        path: '/',
      },
    ]);
    const { container } = render(<Stub />);

    fireEvent.load(getPicture(container));

    expect(onValuesChange).not.toHaveBeenCalled();
    expect(container.querySelector('label')?.getAttribute('for')).toBe(
      getHorizontal().id,
    );
    expect(
      within(screen.getByRole('group', { name: 'Portrait' })).getAllByRole(
        'slider',
      ),
    ).toHaveLength(3);

    fireEvent.keyDown(getHorizontal(), { key: 'ArrowRight' });

    expect(onValuesChange).toHaveBeenCalledWith(
      expect.objectContaining({
        values: { portrait: { size: 0.5, x: 0.49, y: 0.5 } },
      }),
    );
  });
});
