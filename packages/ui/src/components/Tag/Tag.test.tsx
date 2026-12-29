// @vitest-environment jsdom

import * as stylex from '@stylexjs/stylex';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vite-plus/test';

const { MockButton } = vi.hoisted(() => ({
  MockButton: vi.fn(
    ({
      'aria-label': ariaLabel,
      onClick,
    }: {
      readonly 'aria-label'?: string;
      readonly onClick?: React.MouseEventHandler<HTMLButtonElement>;
    }) => <button aria-label={ariaLabel} onClick={onClick} type='button' />,
  ),
}));

vi.mock('#ui/components/Button', () => ({
  Button: MockButton,
}));

import { createStylexDeclarationReader } from '#ui/utils/tests/createStylexDeclarationReader.util';
import { hasStylexStyle } from '#ui/utils/tests/hasStylexStyle.util';

import { Tag } from './Tag.component';
import { styles } from './Tag.stylex';

const read = await createStylexDeclarationReader(
  import.meta.glob<string>('/src/components/Tag/*.stylex.ts', {
    eager: true,
    import: 'default',
    query: '?raw',
  }),
);

const custom = stylex.create({ tall: { height: '3rem' } });

const chipOf = (label: string) => {
  const chip = screen.getByText(label).parentElement;

  if (chip === null) throw new Error(`${label} has no chip`);

  return chip;
};

afterEach(() => {
  cleanup();
  MockButton.mockClear();
});

describe('Tag', () => {
  it('renders the label text', () => {
    render(<Tag label='React' onRemove={vi.fn()} />);

    expect(screen.getByText('React').textContent).toBe('React');
  });

  it('calls onRemove when the remove button is clicked', () => {
    const handleRemove = vi.fn();

    render(<Tag label='React' onRemove={handleRemove} />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove React' }));

    expect(handleRemove).toHaveBeenCalledTimes(1);
  });

  it('keeps the click from reaching anything around the chip', () => {
    const handleBodyClick = vi.fn();

    document.body.addEventListener('click', handleBodyClick);
    render(<Tag label='React' onRemove={vi.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: 'Remove React' }));
    document.body.removeEventListener('click', handleBodyClick);

    expect(handleBodyClick).not.toHaveBeenCalled();
  });

  it('does not grow in a flex row', () => {
    render(<Tag label='React' />);

    expect(
      read({ element: chipOf('React'), property: 'flex' }),
    ).toBeUndefined();
  });

  it('applies customStylex after its own styles', () => {
    render(<Tag customStylex={custom.tall} label='React' />);

    const element = chipOf('React');

    expect(hasStylexStyle({ element, style: custom.tall })).toBe(true);
    expect(hasStylexStyle({ element, style: styles.tag })).toBe(false);
  });

  it('renders a read-only chip with no remove button without onRemove', () => {
    render(<Tag label='React' />);

    expect(screen.getByText('React').textContent).toBe('React');
    expect(screen.queryByRole('button')).toBeNull();
    expect(MockButton).not.toHaveBeenCalled();
  });
});
