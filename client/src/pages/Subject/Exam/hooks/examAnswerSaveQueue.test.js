import { describe, expect, it, vi } from 'vitest';
import { createExamAnswerSaveQueue } from './examAnswerSaveQueue';

describe('createExamAnswerSaveQueue', () => {
  it('waits for queued answer saves before continuing submission', async () => {
    let resolveSave;
    let notifySaveStarted;
    const saveStarted = new Promise((resolve) => {
      notifySaveStarted = resolve;
    });
    const save = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveSave = resolve;
          notifySaveStarted();
        })
    );
    const submit = vi.fn();
    const queue = createExamAnswerSaveQueue();

    queue.enqueue(101, save);
    const submission = queue.flush().then(submit);

    await saveStarted;
    expect(submit).not.toHaveBeenCalled();

    resolveSave();
    await submission;

    expect(submit).toHaveBeenCalledOnce();
  });

  it('blocks submission after a failed save until that answer is saved successfully', async () => {
    const saveError = new Error('save failed');
    const onError = vi.fn();
    const queue = createExamAnswerSaveQueue(onError);
    const retrySave = vi.fn().mockResolvedValue(undefined);
    const submit = vi.fn();

    queue.enqueue(101, () => Promise.reject(saveError));
    await expect(queue.flush()).rejects.toBe(saveError);
    expect(onError).toHaveBeenCalledWith(saveError);
    expect(submit).not.toHaveBeenCalled();

    queue.enqueue(101, retrySave);
    await queue.flush();
    submit();

    expect(retrySave).toHaveBeenCalledOnce();
    expect(submit).toHaveBeenCalledOnce();
  });
});
