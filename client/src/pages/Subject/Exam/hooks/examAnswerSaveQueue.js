export const createExamAnswerSaveQueue = (onError = () => {}) => {
  let queue = Promise.resolve();
  const failedSaves = new Map();

  const enqueue = (key, save) => {
    queue = queue
      .catch(() => {})
      .then(save)
      .then(
        () => failedSaves.delete(key),
        (error) => {
          failedSaves.set(key, { save, error });
          onError(error);
        }
      );
  };

  const flush = async () => {
    await queue;
    if (failedSaves.size > 0) {
      const pendingRetries = Array.from(failedSaves.entries());
      for (const [key, entry] of pendingRetries) {
        try {
          await entry.save();
          failedSaves.delete(key);
        } catch (retryError) {
          failedSaves.set(key, { save: entry.save, error: retryError });
        }
      }
    }
    if (failedSaves.size > 0) {
      throw failedSaves.values().next().value.error;
    }
  };

  return { enqueue, flush };
};
