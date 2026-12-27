import { redirect } from 'react-router';
import { describe, expect, it, vi } from 'vite-plus/test';

import { createSlowRouter } from '../SearchParamTabs.fixtures';
import { waitForSubmission } from './waitForSubmission.service';

const startSubmission = async (answer?: () => unknown) => {
  const slowRouter = createSlowRouter(answer);
  const onDone = vi.fn();

  slowRouter.submit();
  void waitForSubmission(slowRouter.router).then(onDone);
  await slowRouter.settle();

  return { ...slowRouter, onDone };
};

describe('waitForSubmission', () => {
  it.each([
    { answer: () => 'saved', hasLanded: true, name: 'an answer' },
    {
      answer: () => redirect('/page?q=1'),
      hasLanded: true,
      name: 'a redirect to the same page',
    },
    {
      answer: () => redirect('/other'),
      hasLanded: false,
      name: 'a redirect to another page',
    },
  ])(
    'waits for the reload after $name and gives $hasLanded',
    async ({ answer, hasLanded }) => {
      const { finish, onDone } = await startSubmission(answer);

      await finish();

      expect(onDone).not.toHaveBeenCalled();

      await finish();

      expect(onDone).toHaveBeenCalledExactlyOnceWith({ hasLanded });
    },
  );

  it('gives false after an error', async () => {
    const { finish, onDone } = await startSubmission(() => {
      throw new Error('Not saved');
    });

    await finish();

    expect(onDone).toHaveBeenCalledExactlyOnceWith({ hasLanded: false });
  });

  it('waits for a second submission that replaces the first', async () => {
    const { finish, onDone, settle, submit } = await startSubmission();

    submit();
    await settle();

    expect(onDone).not.toHaveBeenCalled();

    await finish();
    await finish();

    expect(onDone).toHaveBeenCalledExactlyOnceWith({ hasLanded: true });
  });

  it('gives up at once when a link replaces it', async () => {
    const { onDone, router, settle } = await startSubmission();

    void router.navigate('/page?tab=c');
    await settle();

    expect(router.state.navigation.state).toBe('loading');
    expect(onDone).toHaveBeenCalledExactlyOnceWith({ hasLanded: false });
  });

  it('gives up at once when a GET form replaces it', async () => {
    const { onDone, settle, submit } = await startSubmission();

    submit('get');
    await settle();

    expect(onDone).toHaveBeenCalledExactlyOnceWith({ hasLanded: false });
  });
});
