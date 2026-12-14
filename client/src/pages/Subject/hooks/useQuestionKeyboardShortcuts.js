import { useEffect } from 'react';

const isInteractiveElement = (target) => {
  if (document.querySelector('[role="dialog"]')) {
    return true;
  }
  if (!target || !(target instanceof HTMLElement)) return false;
  const tagName = target.tagName;
  if (tagName === 'INPUT' || tagName === 'TEXTAREA' || tagName === 'SELECT') {
    return true;
  }
  if (target.isContentEditable) return true;
  return Boolean(target.closest('[role="dialog"]'));
};

const resolveAnswerIndex = (key) => {
  if (/^[1-9]$/.test(key)) {
    return Number(key) - 1;
  }
  const lower = key.toLowerCase();
  if (lower >= 'a' && lower <= 'f') {
    return lower.charCodeAt(0) - 'a'.charCodeAt(0);
  }
  return -1;
};

export const useQuestionKeyboardShortcuts = ({
  answerCount = 0,
  canConfirmMultiple = false,
  disabled = false,
  onConfirmMultiple,
  onNext,
  onPrevious,
  onSelectAnswer,
  onToggleHelp,
  onToggleMark,
}) => {
  useEffect(() => {
    if (disabled) return undefined;

    const handleKeyDown = (event) => {
      if (event.ctrlKey || event.altKey || event.metaKey) return;
      if (isInteractiveElement(event.target)) return;

      const { key } = event;

      if (key === '?') {
        event.preventDefault();
        onToggleHelp?.();
        return;
      }

      if (key === 'ArrowLeft') {
        event.preventDefault();
        onPrevious?.();
        return;
      }

      if (key === 'ArrowRight') {
        event.preventDefault();
        onNext?.();
        return;
      }

      if (key === 'Enter') {
        event.preventDefault();
        if (canConfirmMultiple && onConfirmMultiple) {
          onConfirmMultiple();
        } else {
          onNext?.();
        }
        return;
      }

      if ((key === 'f' || key === 'F' || key === 'm' || key === 'M') && onToggleMark) {
        if (answerCount <= 5 || key.toLowerCase() === 'm') {
          event.preventDefault();
          onToggleMark();
          return;
        }
      }

      const answerIndex = resolveAnswerIndex(key);
      if (answerIndex >= 0 && answerIndex < answerCount) {
        event.preventDefault();
        onSelectAnswer?.(answerIndex);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    answerCount,
    canConfirmMultiple,
    disabled,
    onConfirmMultiple,
    onNext,
    onPrevious,
    onSelectAnswer,
    onToggleHelp,
    onToggleMark,
  ]);
};
