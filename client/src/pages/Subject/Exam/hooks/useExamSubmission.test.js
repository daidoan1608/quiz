import { beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  submitAttempt: vi.fn(),
  submitUserExam: vi.fn(),
  successMessage: vi.fn(),
  errorMessage: vi.fn(),
  removeStorageItem: vi.fn(),
}));

vi.mock('react', () => ({
  useCallback: (callback) => callback,
  useEffect: (callback) => callback(),
  useRef: (current) => ({ current }),
}));
vi.mock('api/services/examApi', () => ({
  examApi: {
    submitAttempt: mocks.submitAttempt,
    submitUserExam: mocks.submitUserExam,
  },
}));
vi.mock('utils/appMessage', () => ({
  appMessage: {
    success: mocks.successMessage,
    error: mocks.errorMessage,
  },
}));
vi.mock('utils/storage', () => ({
  removeStorageItem: mocks.removeStorageItem,
}));

import { useExamSubmission } from './useExamSubmission';

describe('useExamSubmission', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.submitAttempt.mockResolvedValue({
      status: 200,
      data: { data: { userExamId: 52 } },
    });
  });

  it('waits for pending answer saves before submitting the attempt', async () => {
    let resolveSaveQueue;
    const flushPendingSaves = vi.fn(
      () =>
        new Promise((resolve) => {
          resolveSaveQueue = resolve;
        })
    );
    const { handleSubmitRef } = useExamSubmission({
      duration: 30,
      examDraftKey: 'draft-key',
      examId: 7,
      hasUnansweredQuestions: false,
      flushPendingSaves,
      navigate: vi.fn(),
      questions: [],
      selectedAnswers: {},
      setIsSubmitConfirmOpen: vi.fn(),
      setIsSubmitting: vi.fn(),
      setUserExamId: vi.fn(),
      startTime: '2026-12-07T00:00:00.000Z',
      subjectId: 3,
      timeLeft: 60,
      userExamId: 41,
      userId: 'user-1',
    });

    const submission = handleSubmitRef.current();

    expect(flushPendingSaves).toHaveBeenCalledOnce();
    expect(mocks.submitAttempt).not.toHaveBeenCalled();

    resolveSaveQueue();
    await submission;

    expect(mocks.submitAttempt).toHaveBeenCalledWith(41);
  });

  it('does not submit if pending answer saves failed', async () => {
    const flushPendingSaves = vi
      .fn()
      .mockRejectedValue(new Error('save failed'));
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    const setIsSubmitting = vi.fn();
    const { handleSubmitRef } = useExamSubmission({
      duration: 30,
      examDraftKey: null,
      examId: 7,
      hasUnansweredQuestions: false,
      flushPendingSaves,
      navigate: vi.fn(),
      questions: [],
      selectedAnswers: {},
      setIsSubmitConfirmOpen: vi.fn(),
      setIsSubmitting,
      setUserExamId: vi.fn(),
      startTime: '2026-12-07T00:00:00.000Z',
      subjectId: 3,
      timeLeft: 60,
      userExamId: 41,
      userId: 'user-1',
    });

    await handleSubmitRef.current();

    expect(mocks.submitAttempt).not.toHaveBeenCalled();
    expect(setIsSubmitting).toHaveBeenLastCalledWith(false);
    expect(mocks.errorMessage).toHaveBeenCalledWith('Lỗi khi nộp bài.');
    consoleError.mockRestore();
  });
});
