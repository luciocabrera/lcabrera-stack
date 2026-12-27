// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { useState } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vite-plus/test';

import { createGetFormRoutesStub } from '#ui/utils/tests/createGetFormRoutesStub.util';
import { getFormQuery } from '#ui/utils/tests/getFormQuery.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

import { VirtualSelect } from './VirtualSelect.component';

const unmounts: (() => void)[] = [];

beforeEach(() => {
  vi.stubGlobal(
    'ResizeObserver',
    class {
      public disconnect() {}

      public observe() {}
    },
  );
});

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
  vi.unstubAllGlobals();
  cleanup();
});

type StateFieldProps = {
  readonly onPick?: (selected: string[]) => void;
};

const StateField = ({ onPick }: StateFieldProps) => {
  const [selected, setSelected] = useState<readonly string[]>(['open']);

  const handleChange = (nextSelected: string[]) => {
    onPick?.(nextSelected);
    setSelected(nextSelected);
  };

  return (
    <VirtualSelect
      label='State'
      mode='single'
      name='a'
      onChange={handleChange}
      options={[
        { label: 'Open', value: 'open' },
        { label: 'Closed', value: 'closed' },
        { label: 'Any', value: '' },
      ]}
      selected={selected}
    />
  );
};

describe('VirtualSelect in a router GET form', () => {
  it('submits ?a=<value> through the router once hydrated', async () => {
    const { resultsLoader, tree } = createGetFormRoutesStub({
      fields: <StateField />,
    });
    const container = renderServerMarkup(tree);

    expect(
      getFormQuery(container.querySelector('form') as HTMLFormElement),
    ).toBe('a=open');

    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    unmounts.push(unmount);

    expect(onRecoverableError).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole('button', { name: 'State Open' }));
    fireEvent.click(screen.getByRole('option', { name: 'Closed' }));
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    const result = await screen.findByRole('status');

    expect(result.textContent).toBe('?a=closed');
    expect(resultsLoader).toHaveBeenCalledTimes(1);
  });

  it('reports, shows and submits an option with an empty value', async () => {
    const onPick = vi.fn();
    const { tree } = createGetFormRoutesStub({
      fields: <StateField onPick={onPick} />,
    });
    render(tree);

    fireEvent.click(screen.getByRole('button', { name: 'State Open' }));
    fireEvent.click(screen.getByRole('option', { name: 'Any' }));

    expect(onPick).toHaveBeenCalledExactlyOnceWith(['']);
    expect(screen.getByRole('button', { name: 'State Any' })).toBeTruthy();

    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    const result = await screen.findByRole('status');

    expect(result.textContent).toBe('?a=');
  });
});
