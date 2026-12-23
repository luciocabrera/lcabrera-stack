// @vitest-environment jsdom

import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { Textarea } from '#ui/components/Textarea';
import { createGetFormRoutesStub } from '#ui/utils/tests/createGetFormRoutesStub.util';
import { getFormQuery } from '#ui/utils/tests/getFormQuery.util';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

const unmounts: (() => void)[] = [];

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
  cleanup();
});

const createStub = () =>
  createGetFormRoutesStub({
    fields: <Textarea defaultValue='open' label='Notes' name='notes' />,
  });

describe('Textarea in a router form', () => {
  it('renders a named native textarea that submits without any script', () => {
    const { tree } = createStub();
    const container = renderServerMarkup(tree);
    const form = container.querySelector('form') as HTMLFormElement;

    unmounts.push(() => container.remove());

    expect(getFormQuery(form)).toBe('notes=open');

    (form.elements.namedItem('notes') as HTMLTextAreaElement).value =
      'closed later';

    expect(getFormQuery(form)).toBe('notes=closed+later');
  });

  it('hydrates its generated label id and submits through the router', async () => {
    const { resultsLoader, tree } = createStub();
    const container = renderServerMarkup(tree);
    const serverId = container.querySelector('textarea')?.id;
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    unmounts.push(unmount);

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect(screen.getByLabelText('Notes').id).toBe(serverId);

    fireEvent.change(screen.getByLabelText('Notes'), {
      target: { value: 'closed' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    const result = await screen.findByRole('status');

    expect(result.textContent).toBe('?notes=closed');
    expect(resultsLoader).toHaveBeenCalledTimes(1);
  });
});
