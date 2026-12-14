import React, { useEffect, useState } from "react";

const formatTimePart = (value) => value.toString().padStart(2, "0");

const computeRemaining = (endTimeRef, fallbackSeconds) => {
  if (endTimeRef?.current) {
    return Math.max(0, Math.floor((endTimeRef.current - Date.now()) / 1000));
  }
  return Math.max(0, fallbackSeconds ?? 0);
};

export const SubmitConfirmDialog = ({
  answeredCount,
  endTimeRef,
  initialTimeLeft = 0,
  totalQuestions,
  isSubmitting = false,
  onCancel,
  onSubmit,
}) => {
  const [remainingSeconds, setRemainingSeconds] = useState(() =>
    computeRemaining(endTimeRef, initialTimeLeft)
  );

  useEffect(() => {
    setRemainingSeconds(computeRemaining(endTimeRef, initialTimeLeft));
    if (!endTimeRef?.current) return undefined;
    const timerId = setInterval(() => {
      setRemainingSeconds(computeRemaining(endTimeRef, initialTimeLeft));
    }, 1000);
    return () => clearInterval(timerId);
  }, [endTimeRef, initialTimeLeft]);

  const hours = Math.floor(remainingSeconds / 3600);
  const minutes = Math.floor((remainingSeconds % 3600) / 60);
  const seconds = remainingSeconds % 60;
  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event) => {
      if (event.key === "Escape" && !isSubmitting) {
        onCancel?.();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isSubmitting, onCancel]);

  const handleBackdropClick = () => {
    if (!isSubmitting) {
      onCancel?.();
    }
  };

  return (
    <div
      className="exam-submit-confirm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="exam-submit-confirm-title"
    >
      <div
        className="exam-submit-confirm__backdrop"
        onClick={handleBackdropClick}
      />
      <div className="exam-submit-confirm__panel">
        <div className="exam-submit-confirm__icon">
          <span className="material-symbols-outlined">assignment_turned_in</span>
        </div>
        <div className="exam-submit-confirm__content">
          <span className="exam-submit-confirm__eyebrow">Còn câu chưa trả lời</span>
          <h2 id="exam-submit-confirm-title">Bạn vẫn muốn nộp bài?</h2>
          <p>
            Bạn đã trả lời {answeredCount}/{totalQuestions} câu và còn{" "}
            {formatTimePart(hours)}:{formatTimePart(minutes)}:
            {formatTimePart(seconds)}. Bạn có thể xem lại hoặc nộp luôn phần đã
            làm.
          </p>
        </div>
        <div className="exam-submit-confirm__actions">
          <button
            type="button"
            className="exam-submit-confirm__cancel"
            disabled={isSubmitting}
            onClick={onCancel}
          >
            Xem lại
          </button>
          <button
            type="button"
            className="exam-submit-confirm__submit"
            disabled={isSubmitting}
            onClick={onSubmit}
          >
            <span className="material-symbols-outlined">
              {isSubmitting ? "hourglass_top" : "send"}
            </span>
            {isSubmitting ? "Đang nộp..." : "Nộp bài"}
          </button>
        </div>
      </div>
    </div>
  );
};
