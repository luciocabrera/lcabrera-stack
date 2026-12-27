import { describe, expect, it, vi } from 'vite-plus/test';

import { createSlowRouter } from '../SearchParamTabs.fixtures';
import { createHeldChoices } from './createHeldChoices.service';

const B = { key: 'tab', value: 'b' };
const C = { key: 'tab', value: 'c' };
const SIDE = { key: 'side', value: 'two' };

const startHold = () => {
  const slowRouter = createSlowRouter();
  const choices = createHeldChoices(slowRouter.router);
  const write = vi.fn(async () => {});
  const onDone = vi.fn();

  slowRouter.submit();
  void choices.hold({ update: B, write }).then(onDone);

  return { ...slowRouter, choices, onDone, write };
};

describe('createHeldChoices', () => {
  it('writes at once when nothing is held', () => {
    const choices = createHeldChoices(createSlowRouter().router);
    const write = vi.fn(async () => {});

    choices.write({ update: B, write });

    expect(write).toHaveBeenCalledExactlyOnceWith([B]);
  });

  it('writes every held choice in one go when the submission is done', async () => {
    const { choices, finish, onDone, write } = startHold();

    void choices.hold({ update: SIDE, write });
    await finish();

    expect(write).not.toHaveBeenCalled();

    await finish();

    expect(write).toHaveBeenCalledExactlyOnceWith([B, SIDE]);
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('drops them when a link replaces the submission', async () => {
    const { onDone, router, settle, write } = startHold();

    void router.navigate('/page?tab=c');
    await settle();

    expect(write).not.toHaveBeenCalled();
    expect(onDone).toHaveBeenCalledOnce();
  });

  it('takes them along with a later choice, and is done after that write', async () => {
    const { choices, finish, onDone, settle, write } = startHold();
    const writing = Promise.withResolvers<undefined>();
    const writeSlowly = vi.fn(async () => writing.promise);

    choices.write({ update: C, write: writeSlowly });

    expect(writeSlowly).toHaveBeenCalledExactlyOnceWith([B, C]);

    await finish();
    await finish();

    expect(write).toHaveBeenCalledExactlyOnceWith([]);
    expect(onDone).not.toHaveBeenCalled();

    writing.resolve(undefined);
    await settle();

    expect(onDone).toHaveBeenCalledOnce();
  });

  it('starts a new hold for the next submission', async () => {
    const { choices, finish, submit, write } = startHold();

    await finish();
    await finish();
    write.mockClear();
    submit();
    void choices.hold({ update: C, write });
    await finish();
    await finish();

    expect(write).toHaveBeenCalledExactlyOnceWith([C]);
  });
});
