import { describe, expect, it, vi } from 'vite-plus/test';

import { LoginQueueFullError } from '../errors/login-queue-full.error.ts';
import { createTaskQueue } from './create-task-queue.util.ts';

const createHeldTask = () => {
  const { promise, reject, resolve } = Promise.withResolvers<string>();
  return { fail: reject, finish: resolve, task: vi.fn(() => promise) };
};

const settle = () =>
  new Promise((resolve) => {
    setImmediate(resolve);
  });

describe('createTaskQueue', () => {
  it('answers with what the task answered', async () => {
    const run = createTaskQueue({ maxRunning: 1, maxWaiting: 0 });

    await expect(run(async () => 'done')).resolves.toBe('done');
  });

  it('runs up to the maximum at once and starts the rest in order', async () => {
    const run = createTaskQueue({ maxRunning: 2, maxWaiting: 2 });
    const [a, b, c, d] = [
      createHeldTask(),
      createHeldTask(),
      createHeldTask(),
      createHeldTask(),
    ];
    const results = Promise.all([a, b, c, d].map(({ task }) => run(task)));
    await settle();

    expect(a.task).toHaveBeenCalledOnce();
    expect(b.task).toHaveBeenCalledOnce();
    expect(c.task).not.toHaveBeenCalled();

    b.finish('b');
    await settle();

    expect(c.task).toHaveBeenCalledOnce();
    expect(d.task).not.toHaveBeenCalled();

    a.finish('a');
    c.finish('c');
    d.finish('d');

    await expect(results).resolves.toEqual(['a', 'b', 'c', 'd']);
  });

  it('refuses a task beyond the waiting line without starting it', async () => {
    const run = createTaskQueue({ maxRunning: 1, maxWaiting: 1 });
    const running = createHeldTask();
    const waiting = createHeldTask();
    const refused = createHeldTask();
    const first = run(running.task);
    const second = run(waiting.task);

    await expect(run(refused.task)).rejects.toThrow(LoginQueueFullError);
    expect(refused.task).not.toHaveBeenCalled();

    running.finish('running');
    waiting.finish('waiting');
    await Promise.all([first, second]);
    refused.finish('accepted');

    await expect(run(refused.task)).resolves.toBe('accepted');
  });

  it('gives the place of a failed task to the next one', async () => {
    const run = createTaskQueue({ maxRunning: 1, maxWaiting: 1 });
    const failing = createHeldTask();
    const first = run(failing.task);
    const second = run(async () => 'second');
    failing.fail(new Error('task failed'));

    await expect(first).rejects.toThrow('task failed');
    await expect(second).resolves.toBe('second');
    await expect(run(async () => 'third')).resolves.toBe('third');
  });

  it('still holds the maximum after the line has drained', async () => {
    const run = createTaskQueue({ maxRunning: 1, maxWaiting: 1 });
    await Promise.all([run(async () => 'a'), run(async () => 'b')]);
    const held = createHeldTask();
    const next = createHeldTask();
    const results = Promise.all([run(held.task), run(next.task)]);
    await settle();

    expect(held.task).toHaveBeenCalledOnce();
    expect(next.task).not.toHaveBeenCalled();

    held.finish('held');
    next.finish('next');

    await expect(results).resolves.toEqual(['held', 'next']);
  });
});
