import type { HTMLFormMethod } from 'react-router';

import { createMemoryRouter } from 'react-router';

const settle = async () =>
  new Promise<void>((resolve) => {
    setTimeout(resolve);
  });

export const createSlowRouter = (answer?: () => unknown) => {
  let gate = Promise.withResolvers<void>();

  const wait = async () => gate.promise;

  const router = createMemoryRouter(
    [
      {
        action: async () => {
          await wait();

          return answer?.();
        },
        loader: wait,
        path: '/page',
      },
      { loader: wait, path: '/other' },
    ],
    {
      hydrationData: { loaderData: { 0: {} } },
      initialEntries: ['/page'],
    },
  );

  const finish = async () => {
    gate.resolve();
    gate = Promise.withResolvers<void>();
    await settle();
  };

  const submit = (formMethod: HTMLFormMethod = 'post') => {
    void router.navigate(router.state.location, {
      formData: new FormData(),
      formMethod,
    });
  };

  return { finish, router, settle, submit };
};
