// @vitest-environment jsdom

import { cleanup, fireEvent, screen } from '@testing-library/react';
import { createRoutesStub, Form } from 'react-router';
import { afterEach, describe, expect, it } from 'vite-plus/test';

import { FileInput } from '#ui/components/FileInput';
import { hydrateServerMarkup } from '#ui/utils/tests/hydrateServerMarkup.util';
import { renderServerMarkup } from '#ui/utils/tests/renderServerMarkup.util';

const UploadRoute = () => (
  <Form encType='multipart/form-data' method='post'>
    <FileInput accept='image/*' label='Photos' multiple name='photos' />
    <button type='submit'>Upload</button>
  </Form>
);

const Stub = createRoutesStub([{ Component: UploadRoute, path: '/' }]);

const unmounts: (() => void)[] = [];

afterEach(() => {
  for (const unmount of unmounts.splice(0)) unmount();
  cleanup();
});

describe('FileInput in a multipart router form', () => {
  it('renders a named native file input in a multipart POST form before any script runs', () => {
    const container = renderServerMarkup(<Stub />);
    const form = container.querySelector('form') as HTMLFormElement;
    const input = form.elements.namedItem('photos') as HTMLInputElement;

    unmounts.push(() => container.remove());

    expect([
      form.method,
      form.enctype,
      input.type,
      input.multiple,
      input.accept,
    ]).toStrictEqual(['post', 'multipart/form-data', 'file', true, 'image/*']);
    expect(new FormData(form).get('photos')).toBeInstanceOf(File);
  });

  it('hydrates its generated ids and lists the chosen names', async () => {
    const tree = <Stub />;
    const container = renderServerMarkup(tree);
    const serverIds = [
      container.querySelector('input')?.id,
      container.querySelector('input')?.getAttribute('aria-describedby'),
    ];
    const { onRecoverableError, unmount } = await hydrateServerMarkup({
      container,
      tree,
    });

    unmounts.push(unmount);

    const input = screen.getByLabelText('Photos');

    fireEvent.change(input, {
      target: {
        files: [new File(['a'], 'front.png'), new File(['b'], 'back.png')],
      },
    });

    expect(onRecoverableError).not.toHaveBeenCalled();
    expect([input.id, input.getAttribute('aria-describedby')]).toStrictEqual(
      serverIds,
    );
    expect(screen.getByText('front.png, back.png').id).toBe(serverIds[1]);
  });
});
