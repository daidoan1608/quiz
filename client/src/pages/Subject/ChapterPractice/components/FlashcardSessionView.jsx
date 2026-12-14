import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { parseMarkdown } from 'utils/markdown/parseMarkdown';
import { resolveMediaUrl } from 'utils/mediaUrl';
import { typesetMath } from 'utils/typesetMath';
import { ProgressBar } from 'components/common/ProgressBar';
import AiExplanationBlock from 'components/Ai/AiExplanationBlock';
import ReportQuestionButton from 'pages/Subject/components/QuestionPanelShared/ReportQuestionButton';
import { getUniqueAnswers } from 'pages/Subject/utils/answerSelection';
import MarkedQuestionButton from './MarkedQuestionButton';

const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

const isTypingTarget = (target) => {
  if (document.querySelector('[role="dialog"]')) return true;
  if (!target || !(target instanceof HTMLElement)) return false;
  return (
    ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName) ||
    target.isContentEditable ||
    Boolean(target.closest('[role="dialog"]'))
  );
};

export const FlashcardSessionView = ({
  markedQuestions,
  onSwitchToQuiz,
  onToggleMarkedQuestion,
  questions = [],
}) => {
  const [queue, setQueue] = useState(() => questions.map((_, idx) => idx));
  const [masteredIds, setMasteredIds] = useState(() => new Set());
  const [forgottenIds, setForgottenIds] = useState(() => new Set());
  const [isFlipped, setIsFlipped] = useState(false);
  const [showOptionsHint, setShowOptionsHint] = useState(false);
  const cardRef = useRef(null);

  useEffect(() => {
    setQueue(questions.map((_, idx) => idx));
    setMasteredIds(new Set());
    setForgottenIds(new Set());
    setIsFlipped(false);
  }, [questions]);

  const currentQuestionIndex = queue.length > 0 ? queue[0] : -1;
  const currentQuestion =
    currentQuestionIndex >= 0 ? questions[currentQuestionIndex] : null;
  const visibleAnswers = useMemo(
    () => getUniqueAnswers(currentQuestion?.answers || []),
    [currentQuestion]
  );
  const correctAnswers = useMemo(
    () => visibleAnswers.filter((answer) => Boolean(answer.isCorrect)),
    [visibleAnswers]
  );

  useEffect(() => {
    if (cardRef.current) {
      typesetMath(cardRef.current);
    }
  }, [currentQuestion?.questionId, isFlipped, showOptionsHint]);

  const handleFlip = useCallback(() => {
    if (!currentQuestion) return;
    setIsFlipped((prev) => !prev);
  }, [currentQuestion]);

  const handleMarkRemembered = useCallback(() => {
    if (!currentQuestion) return;
    const qId = Number(currentQuestion.questionId);
    setMasteredIds((prev) => {
      const next = new Set(prev);
      next.add(qId);
      return next;
    });
    setQueue((prev) => prev.slice(1));
    setIsFlipped(false);
  }, [currentQuestion]);

  const handleMarkForgotten = useCallback(() => {
    if (!currentQuestion) return;
    const qId = Number(currentQuestion.questionId);
    setForgottenIds((prev) => {
      const next = new Set(prev);
      next.add(qId);
      return next;
    });
    setQueue((prev) => {
      if (prev.length <= 1) return prev;
      const [head, ...rest] = prev;
      const insertAt = Math.min(3, rest.length);
      return [...rest.slice(0, insertAt), head, ...rest.slice(insertAt)];
    });
    setIsFlipped(false);
  }, [currentQuestion]);

  const handleShuffle = useCallback(() => {
    setQueue((prev) => {
      const next = [...prev];
      for (let i = next.length - 1; i > 0; i -= 1) {
        const j = Math.floor(Math.random() * (i + 1));
        [next[i], next[j]] = [next[j], next[i]];
      }
      return next;
    });
    setIsFlipped(false);
  }, []);

  const handleRestartAll = () => {
    setQueue(questions.map((_, idx) => idx));
    setMasteredIds(new Set());
    setForgottenIds(new Set());
    setIsFlipped(false);
  };

  const handleReviewForgotten = () => {
    const forgottenIndexes = questions
      .map((q, idx) => (forgottenIds.has(Number(q.questionId)) ? idx : -1))
      .filter((idx) => idx >= 0);
    if (!forgottenIndexes.length) {
      handleRestartAll();
      return;
    }
    setQueue(forgottenIndexes);
    setMasteredIds((prev) => {
      const next = new Set(prev);
      forgottenIndexes.forEach((idx) =>
        next.delete(Number(questions[idx]?.questionId))
      );
      return next;
    });
    setForgottenIds(new Set());
    setIsFlipped(false);
  };

  useEffect(() => {
    if (!currentQuestion) return undefined;

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (isTypingTarget(event.target)) return;

      if (event.code === 'Space') {
        event.preventDefault();
        handleFlip();
      } else if (event.key === '1') {
        event.preventDefault();
        handleMarkForgotten();
      } else if (event.key === '2' || event.key === 'Enter') {
        event.preventDefault();
        if (!isFlipped && event.key === 'Enter') {
          handleFlip();
        } else {
          handleMarkRemembered();
        }
      } else if (event.key === 'h' || event.key === 'H') {
        event.preventDefault();
        setShowOptionsHint((prev) => !prev);
      } else if (
        (event.key === 'f' || event.key === 'F' || event.key === 'm' || event.key === 'M') &&
        onToggleMarkedQuestion
      ) {
        event.preventDefault();
        onToggleMarkedQuestion(currentQuestion);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        setQueue((prev) => (prev.length > 1 ? [...prev.slice(1), prev[0]] : prev));
        setIsFlipped(false);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        setQueue((prev) =>
          prev.length > 1 ? [prev[prev.length - 1], ...prev.slice(0, -1)] : prev
        );
        setIsFlipped(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    currentQuestion,
    handleFlip,
    handleMarkForgotten,
    handleMarkRemembered,
    isFlipped,
    onToggleMarkedQuestion,
  ]);

  const totalCount = questions.length;
  const masteredCount = masteredIds.size;
  const progressPercent = totalCount
    ? Math.round((masteredCount / totalCount) * 100)
    : 0;

  if (!currentQuestion) {
    const firstTryCount = Math.max(0, totalCount - forgottenIds.size);
    const firstTryPercent = totalCount
      ? Math.round((firstTryCount / totalCount) * 100)
      : 0;

    return (
      <div className="mx-auto w-full max-w-2xl">
        <div className="aura-surface-panel rounded-2xl p-8 text-center">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400">
            <span className="material-symbols-outlined text-3xl">task_alt</span>
          </div>
          <h2 className="text-2xl font-black tracking-[-0.01em] text-gray-900 dark:text-white">
            Hoàn thành phiên Flashcard!
          </h2>
          <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
            Bạn đã ôn thuộc toàn bộ <strong>{totalCount}</strong> thẻ câu hỏi trong phiên này.
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-xl border border-[var(--aura-border)]/70 bg-[var(--aura-canvas)] p-3.5 dark:bg-gray-800/60">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Đã thuộc</p>
              <p className="mt-1 text-xl font-black text-emerald-600 dark:text-emerald-400">
                {masteredCount}/{totalCount}
              </p>
            </div>
            <div className="rounded-xl border border-[var(--aura-border)]/70 bg-[var(--aura-canvas)] p-3.5 dark:bg-gray-800/60">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Nhớ lần đầu</p>
              <p className="mt-1 text-xl font-black text-primary">
                {firstTryPercent}%
              </p>
            </div>
            <div className="rounded-xl border border-[var(--aura-border)]/70 bg-[var(--aura-canvas)] p-3.5 dark:bg-gray-800/60">
              <p className="text-xs font-medium text-gray-500 dark:text-gray-400">Từng quên</p>
              <p className="mt-1 text-xl font-black text-amber-600 dark:text-amber-400">
                {forgottenIds.size}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {forgottenIds.size > 0 && (
              <button
                type="button"
                onClick={handleReviewForgotten}
                className="aura-button aura-button-primary px-5 py-2.5 text-sm"
              >
                <span className="material-symbols-outlined text-base">replay</span>
                Ôn lại {forgottenIds.size} thẻ từng quên
              </button>
            )}
            <button
              type="button"
              onClick={handleRestartAll}
              className="aura-button aura-button-subtle px-5 py-2.5 text-sm"
            >
              Học lại từ đầu
            </button>
            {onSwitchToQuiz && (
              <button
                type="button"
                onClick={onSwitchToQuiz}
                className="aura-button aura-button-subtle px-5 py-2.5 text-sm"
              >
                Chuyển sang Trắc nghiệm
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  const isMarked = markedQuestions?.has(Number(currentQuestion.questionId));

  return (
    <div className="mx-auto w-full max-w-3xl space-y-5">
      {/* Progress & Controls Bar */}
      <div className="aura-surface-panel rounded-2xl p-4 sm:p-5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2 text-sm">
          <div className="flex items-center gap-3">
            <span className="font-bold text-gray-900 dark:text-white">
              Đã thuộc {masteredCount}/{totalCount}
            </span>
            <span className="text-xs text-gray-500 dark:text-gray-400">
              • Còn {queue.length} thẻ trong hàng đợi
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowOptionsHint((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                showOptionsHint
                  ? 'border-primary/40 bg-primary/10 text-primary dark:text-blue-300'
                  : 'border-[var(--aura-border)] text-gray-600 hover:border-primary/40 dark:text-gray-300'
              }`}
              title="Bật/tắt gợi ý phương án (phím H)"
            >
              <span className="material-symbols-outlined text-sm">visibility</span>
              <span>Gợi ý A–D</span>
            </button>
            <button
              type="button"
              onClick={handleShuffle}
              className="inline-flex items-center gap-1 rounded-lg border border-[var(--aura-border)] px-2.5 py-1 text-xs font-medium text-gray-600 transition-colors hover:border-primary/40 hover:text-primary dark:text-gray-300"
              title="Xáo trộn các thẻ còn lại"
            >
              <span className="material-symbols-outlined text-sm">shuffle</span>
              <span className="hidden sm:inline">Xáo trộn</span>
            </button>
          </div>
        </div>
        <ProgressBar className="h-2" value={progressPercent} />
      </div>

      {/* Main Flashcard */}
      <div
        ref={cardRef}
        className="aura-surface-panel flex min-h-[340px] flex-col justify-between rounded-2xl p-6 sm:p-8 transition-all duration-200"
      >
        <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--aura-border)]/60 pb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
            <span className="material-symbols-outlined text-base">
              {isFlipped ? 'check_circle' : 'style'}
            </span>
            {isFlipped ? 'Mặt sau • Đáp án đúng' : 'Mặt trước • Câu hỏi'}
          </span>

          <div className="flex items-center gap-1">
            <ReportQuestionButton questionId={currentQuestion.questionId} compact />
            {onToggleMarkedQuestion && (
              <MarkedQuestionButton
                isMarked={isMarked}
                onClick={() => onToggleMarkedQuestion(currentQuestion)}
              />
            )}
          </div>
        </div>

        {/* Clickable Card Body to Flip */}
        <div
          onClick={handleFlip}
          role="button"
          tabIndex={0}
          className="flex flex-1 cursor-pointer flex-col justify-center py-2 focus:outline-none"
        >
          {!isFlipped ? (
            <div className="space-y-4">
              <div
                className="text-lg sm:text-xl font-bold leading-relaxed text-gray-900 dark:text-white break-words"
                dangerouslySetInnerHTML={{
                  __html: parseMarkdown(currentQuestion.content || ''),
                }}
              />

              {currentQuestion.imageUrl && (
                <div>
                  <img
                    src={resolveMediaUrl(currentQuestion.imageUrl)}
                    alt="Minh họa câu hỏi"
                    className="max-h-56 max-w-full rounded-xl border border-gray-200 object-contain dark:border-gray-700"
                    decoding="async"
                    loading="lazy"
                  />
                </div>
              )}

              {showOptionsHint && visibleAnswers.length > 0 && (
                <div className="grid grid-cols-1 gap-2 pt-2 sm:grid-cols-2">
                  {visibleAnswers.map((answer, idx) => (
                    <div
                      key={answer.optionId || idx}
                      className="flex items-start gap-2 rounded-xl border border-[var(--aura-border)]/70 bg-[var(--aura-canvas)] px-3 py-2 text-sm text-gray-700 dark:bg-gray-800/60 dark:text-gray-200"
                    >
                      <span className="font-bold text-primary">
                        {OPTION_LETTERS[idx] || idx + 1}.
                      </span>
                      <span
                        className="min-w-0 flex-1 break-words"
                        dangerouslySetInnerHTML={{
                          __html: parseMarkdown(answer.content || ''),
                        }}
                      />
                    </div>
                  ))}
                </div>
              )}

              <p className="pt-4 text-center text-xs font-medium text-gray-400 dark:text-gray-500">
                Nhấn vào thẻ hoặc bấm phím <kbd className="rounded border border-gray-300 px-1.5 py-0.5 font-mono text-[11px] dark:border-gray-600">Space</kbd> để lật xem đáp án
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div
                className="text-sm font-medium text-gray-500 dark:text-gray-400 line-clamp-2"
                dangerouslySetInnerHTML={{
                  __html: parseMarkdown(currentQuestion.content || ''),
                }}
              />

              <div className="space-y-2.5">
                {correctAnswers.map((answer, idx) => (
                  <div
                    key={answer.optionId || idx}
                    className="flex items-start gap-3 rounded-xl border border-emerald-300/80 bg-emerald-50/70 p-4 text-base font-semibold text-emerald-950 dark:border-emerald-800 dark:bg-emerald-950/35 dark:text-emerald-200"
                  >
                    <span className="material-symbols-outlined mt-0.5 shrink-0 text-emerald-600 dark:text-emerald-400">
                      check_circle
                    </span>
                    <div
                      className="min-w-0 flex-1 break-words leading-relaxed"
                      dangerouslySetInnerHTML={{
                        __html: parseMarkdown(answer.content || ''),
                      }}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* AI Explanation on Back Side (outside flip click handler!) */}
        {isFlipped && (
          <div className="mt-4 border-t border-[var(--aura-border)]/60 pt-3">
            <AiExplanationBlock
              questionId={currentQuestion.questionId}
              buttonSize="small"
            />
          </div>
        )}
      </div>

      {/* Bottom Action Buttons */}
      <div className="flex flex-col items-center gap-3">
        {!isFlipped ? (
          <button
            type="button"
            onClick={handleFlip}
            className="aura-button aura-button-primary w-full sm:w-auto px-8 py-3 text-sm font-semibold"
          >
            <span className="material-symbols-outlined text-base">flip</span>
            Lật xem đáp án (Space)
          </button>
        ) : (
          <div className="grid w-full grid-cols-2 gap-3 sm:max-w-md">
            <button
              type="button"
              onClick={handleMarkForgotten}
              className="flex items-center justify-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-3 text-sm font-bold text-amber-800 transition-colors hover:bg-amber-100 dark:border-amber-700/70 dark:bg-amber-950/30 dark:text-amber-300 dark:hover:bg-amber-950/50"
            >
              <span className="material-symbols-outlined text-lg">replay</span>
              <span>Chưa nhớ (1)</span>
            </button>
            <button
              type="button"
              onClick={handleMarkRemembered}
              className="flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-emerald-700"
            >
              <span className="material-symbols-outlined text-lg">check</span>
              <span>Đã thuộc (2)</span>
            </button>
          </div>
        )}

        <p className="hidden text-xs text-gray-400 dark:text-gray-500 sm:block">
          Phím tắt: Space (lật) • 1 (chưa nhớ) • 2 (đã thuộc) • H (gợi ý A–D) • F (đánh dấu) • ←/→ (đổi thẻ)
        </p>
      </div>
    </div>
  );
};
