import { describe, expect, it } from '@jest/globals';
import { createQueue } from '../src/store/queue';

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

describe('createQueue', () => {
  it('runs tasks one after another, in order', async () => {
    const enqueue = createQueue();
    const log: string[] = [];
    await Promise.all([
      enqueue(async () => {
        log.push('a start');
        await wait(20);
        log.push('a end');
      }),
      enqueue(async () => {
        log.push('b start');
        log.push('b end');
      }),
    ]);
    expect(log).toEqual(['a start', 'a end', 'b start', 'b end']);
  });

  it('keeps running after a task fails, and reports the failure to its caller', async () => {
    const enqueue = createQueue();
    const failed = enqueue(async () => {
      throw new Error('boom');
    });
    const next = enqueue(async () => 'ok');
    await expect(failed).rejects.toThrow('boom');
    await expect(next).resolves.toBe('ok');
  });
});
