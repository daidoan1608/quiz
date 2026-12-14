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
          failedSaves.set(key, error);
          onError(error);
        }
      );
  };

  const flush = async () => {
    await queue;
    if (failedSaves.size > 0) {
      throw failedSaves.values().next().value;
    }
  };

  return { enqueue, flush };
};
