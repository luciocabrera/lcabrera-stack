// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

import { FileInput } from '#ui/components/FileInput';
import { formInputStyles } from '#ui/components/Form/fields/formInput.stylex';
import { controlSizeVariants } from '#ui/design-system/tokens/commons.stylex';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { styles } from './FileInput.stylex';

const overrideStyles = stylex.create({
  wide: { width: '100%' },
});

const probeStyles = stylex.create({
  ownWidth: { width: 'fit-content' },
});

type ChooseFilesArgs = {
  readonly input: HTMLElement;
  readonly names: readonly string[];
};

const chooseFiles = ({ input, names }: ChooseFilesArgs) => {
  fireEvent.change(input, {
    target: { files: names.map((name) => new File(['x'], name)) },
  });
};

afterEach(cleanup);

describe('FileInput', () => {
  it('names the native file input with a visible label above it', () => {
    render(<FileInput label='Photo' />);

    const input = screen.getByLabelText<HTMLInputElement>('Photo');
    const label = screen.getByText('Photo');

    expect([input.tagName, input.type]).toStrictEqual(['INPUT', 'file']);
    expect(label.tagName).toBe('LABEL');
    expect(label.getAttribute('for')).toBe(input.id);
    expect(
      hasStylexStyle({
        element: label.parentElement as Element,
        style: formInputStyles.field,
      }),
    ).toBe(true);
  });

  it('keeps an id it is given, and labels through it', () => {
    render(<FileInput id='photo' label='Photo' />);

    expect(screen.getByLabelText('Photo').id).toBe('photo');
    expect(screen.getByText('Photo').getAttribute('for')).toBe('photo');
  });

  it('draws its button as a second label of the input, so a click on it opens the picker', () => {
    render(<FileInput label='Photo' />);

    const button = screen.getByText('Choose file');
    const input = screen.getByLabelText<HTMLInputElement>('Photo');

    expect([
      button.tagName,
      button.getAttribute('for'),
      [...(input.labels ?? [])].map(({ textContent }) => textContent),
    ]).toStrictEqual(['LABEL', input.id, ['Photo', 'Choose file']]);
  });

  it('is named by its button when it has no label', () => {
    render(<FileInput />);

    expect(screen.getByLabelText<HTMLInputElement>('Choose file').type).toBe(
      'file',
    );
  });

  it('says no file is chosen, and describes the input with it', () => {
    render(<FileInput label='Photo' />);

    const describedBy = screen
      .getByLabelText('Photo')
      .getAttribute('aria-describedby');

    expect(document.getElementById(String(describedBy))).toBe(
      screen.getByText('No file chosen'),
    );
  });

  it('lists the names of the chosen files', () => {
    render(<FileInput label='Photos' multiple />);

    chooseFiles({
      input: screen.getByLabelText('Photos'),
      names: ['front.png', 'back.png'],
    });

    expect(screen.getByText('front.png, back.png').id).toBe(
      screen.getByLabelText('Photos').getAttribute('aria-describedby'),
    );
  });

  it('says no file is chosen again after its form resets', async () => {
    render(
      <form>
        <FileInput label='Photo' />
        <button type='reset'>Reset</button>
      </form>,
    );

    const input = screen.getByLabelText('Photo');

    chooseFiles({ input, names: ['front.png'] });
    fireEvent.click(screen.getByText('Reset'));

    const empty = await screen.findByText('No file chosen');

    expect(empty.id).toBe(input.getAttribute('aria-describedby'));
    expect(screen.queryByText('front.png')).toBeNull();
  });

  it('still empties its list when it re-renders before the reset settles', async () => {
    const { rerender } = render(
      <form>
        <FileInput label='Photo' />
        <button type='reset'>Reset</button>
      </form>,
    );

    chooseFiles({
      input: screen.getByLabelText('Photo'),
      names: ['front.png'],
    });
    fireEvent.click(screen.getByText('Reset'));
    rerender(
      <form>
        <FileInput buttonLabel='Browse' label='Photo' />
        <button type='reset'>Reset</button>
      </form>,
    );

    expect(await screen.findByText('No file chosen')).not.toBeNull();
  });

  it('follows a reset called on its form from script', async () => {
    render(
      <form aria-label='Upload'>
        <FileInput label='Photo' />
      </form>,
    );

    chooseFiles({
      input: screen.getByLabelText('Photo'),
      names: ['front.png'],
    });
    screen.getByRole<HTMLFormElement>('form', { name: 'Upload' }).reset();

    expect(await screen.findByText('No file chosen')).not.toBeNull();
  });

  it('keeps its names through a cancelled reset and a reset of another form', async () => {
    render(
      <>
        <form
          aria-label='Upload'
          onReset={(event) => {
            event.preventDefault();
          }}
        >
          <FileInput label='Photo' />
          <button type='reset'>Reset upload</button>
        </form>
        <form aria-label='Other'>
          <button type='reset'>Reset other</button>
        </form>
      </>,
    );

    chooseFiles({
      input: screen.getByLabelText('Photo'),
      names: ['front.png'],
    });
    fireEvent.click(screen.getByText('Reset upload'));
    fireEvent.click(screen.getByText('Reset other'));
    await new Promise((resolve) => {
      setTimeout(resolve);
    });

    expect(screen.getByText('front.png').tagName).toBe('SPAN');
  });

  it('asks for files when it takes more than one', () => {
    render(<FileInput label='Photos' multiple />);

    expect(screen.getByText('Choose files').tagName).toBe('LABEL');
  });

  it('takes its button and empty texts from props', () => {
    render(
      <FileInput
        buttonLabel='Browse…'
        emptyLabel='Nothing yet'
        label='Photo'
      />,
    );

    expect([
      screen.getByText('Browse…').tagName,
      screen.getByText('Nothing yet').tagName,
    ]).toStrictEqual(['LABEL', 'SPAN']);
  });

  it('keeps a description it is given ahead of its own', () => {
    render(<FileInput aria-describedby='photo-help' label='Photo' />);

    expect(
      screen.getByLabelText('Photo').getAttribute('aria-describedby'),
    ).toBe(`photo-help ${screen.getByText('No file chosen').id}`);
  });

  it('passes native attributes and events through', () => {
    const handleBlur = vi.fn();
    const handleChange = vi.fn();
    const handleFocus = vi.fn();

    render(
      <FileInput
        accept='image/*'
        label='Photos'
        multiple
        name='photos'
        onBlur={handleBlur}
        onChange={handleChange}
        onFocus={handleFocus}
        required
      />,
    );

    const input = screen.getByLabelText<HTMLInputElement>('Photos');

    fireEvent.focus(input);
    chooseFiles({ input, names: ['front.png'] });
    fireEvent.blur(input);

    expect([
      input.accept,
      input.multiple,
      input.name,
      input.required,
      handleFocus.mock.calls.length,
      handleChange.mock.calls.length,
      handleBlur.mock.calls.length,
    ]).toStrictEqual(['image/*', true, 'photos', true, 1, 1, 1]);
  });

  it('rings its button while the input has the focus', () => {
    render(<FileInput label='Photo' />);

    const input = screen.getByLabelText('Photo');
    const button = screen.getByText('Choose file');
    const hasRing = () =>
      hasStylexStyle({ element: button, style: styles.buttonFocus });

    const rings = [hasRing()];

    fireEvent.focus(input);
    rings.push(hasRing());
    fireEvent.blur(input);
    rings.push(hasRing());

    expect(rings).toStrictEqual([false, true, false]);
  });

  it('disables the input and dims its button', () => {
    render(<FileInput disabled label='Photo' />);

    expect([
      screen.getByLabelText<HTMLInputElement>('Photo').disabled,
      hasStylexStyle({
        element: screen.getByText('Choose file'),
        style: styles.buttonDisabled,
      }),
    ]).toStrictEqual([true, true]);
  });

  it('hands its ref the native input', () => {
    const ref = createRef<HTMLInputElement>();

    render(<FileInput label='Photo' ref={ref} />);

    expect(ref.current).toBe(screen.getByLabelText('Photo'));
  });

  it('draws its button at the sm size by default, and at the size it is given', () => {
    render(
      <>
        <FileInput label='Photo' />
        <FileInput label='Scan' size='lg' />
      </>,
    );

    const [small, large] = screen.getAllByText('Choose file');

    expect([
      hasStylexStyle({
        element: small as Element,
        style: controlSizeVariants.sm,
      }),
      hasStylexStyle({
        element: large as Element,
        style: controlSizeVariants.lg,
      }),
    ]).toStrictEqual([true, true]);
  });

  it('applies customStylex last, over its own button width', () => {
    render(
      <>
        <FileInput label='Photo' />
        <FileInput customStylex={overrideStyles.wide} label='Scan' />
      </>,
    );

    const [plain, overridden] = screen.getAllByText('Choose file') as [
      HTMLElement,
      HTMLElement,
    ];

    expect([
      hasStylexStyle({ element: plain, style: probeStyles.ownWidth }),
      hasStylexStyle({ element: overridden, style: probeStyles.ownWidth }),
      hasStylexStyle({ element: overridden, style: overrideStyles.wide }),
    ]).toStrictEqual([true, false, true]);
  });
});
