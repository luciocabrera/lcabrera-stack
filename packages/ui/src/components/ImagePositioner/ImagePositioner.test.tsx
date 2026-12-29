// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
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

import { Form } from '#ui/components/Form';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';
import { stubImageSize } from '#ui/utils/tests/stubImageSize.util';

import type { ImagePosition } from '.';
import type { ImagePositionerProps } from './ImagePositioner.types';

import { ImagePositioner } from './ImagePositioner.component';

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

const getHorizontal = () => getSlider('Position from left to right');

const onValuesChange = vi.fn<(args: unknown) => void>();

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
            disabled={isDisabled}
            id={fieldId}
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
  HTMLElement.prototype.setPointerCapture = vi.fn<(id: number) => void>();
});

afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  onChange.mockReset();
  onValuesChange.mockReset();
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

    fireEvent.pointerDown(frame, { clientX: 100, clientY: 100, pointerId: 1 });
    fireEvent.pointerMove(frame, { clientX: 120, clientY: 100, pointerId: 1 });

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
    });
  });

  it.each([
    { key: 'ArrowRight', x: 0.49, y: 0.5 },
    { key: 'ArrowLeft', x: 0.51, y: 0.5 },
    { key: 'ArrowDown', x: 0.5, y: 0.49 },
    { key: 'ArrowUp', x: 0.5, y: 0.51 },
  ])('moves the image the way $key points', ({ key, x, y }) => {
    renderLoaded();
    fireEvent.keyDown(getHorizontal(), { key });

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

  it('zooms from the slider, and out again without leaving the image', () => {
    renderLoaded({ value: { size: 0.5, x: 0.25, y: 0.5 } });

    const zoom = getSlider('Zoom');

    expect(zoom.getAttribute('aria-valuetext')).toBe('200%');

    fireEvent.change(zoom, { target: { value: '1' } });

    expect(onChange).toHaveBeenLastCalledWith({ size: 1, x: 0.5, y: 0.5 });
  });

  it('has no zoom when the smallest size is all of it', () => {
    renderLoaded({ minSize: 1 });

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

  it('draws a preview for each width', () => {
    const { container } = renderLoaded({ previewWidths: [120, 64] });

    expect(screen.getByRole('img', { name: 'Preview' })).toBeTruthy();
    expect(container.querySelectorAll('img')).toHaveLength(3);
  });

  it('is disabled until the image loads, and again for a new one', () => {
    const { container, rerender } = render(<Controlled />);

    expect(getHorizontal().disabled).toBe(true);

    fireEvent.load(getPicture(container));

    expect(getHorizontal().disabled).toBe(false);

    rerender(<Controlled src='/other.webp' />);

    expect(getHorizontal().disabled).toBe(true);
    expect(onChange).not.toHaveBeenCalled();
  });

  it('does nothing while it is disabled', () => {
    const { frame } = renderLoaded({ disabled: true });

    fireEvent.pointerDown(frame, { pointerId: 1 });
    fireEvent.pointerMove(frame, { clientX: 150, pointerId: 1 });

    expect(onChange).not.toHaveBeenCalled();
    expect(getSlider('Zoom').disabled).toBe(true);
  });

  it('says so when the image fails', () => {
    const onError = vi.fn<() => void>();
    const { container } = render(<Controlled onError={onError} />);

    fireEvent.error(getPicture(container));

    expect(onError).toHaveBeenCalledOnce();
    expect(screen.getByText('The image could not be loaded.')).toBeTruthy();
    expect(getHorizontal().disabled).toBe(true);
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

    fireEvent.keyDown(getHorizontal(), { key: 'ArrowRight' });

    expect(onValuesChange).toHaveBeenCalledWith(
      expect.objectContaining({
        values: { portrait: { size: 0.5, x: 0.49, y: 0.5 } },
      }),
    );
  });
});
