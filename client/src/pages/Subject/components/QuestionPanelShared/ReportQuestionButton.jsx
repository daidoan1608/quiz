import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { questionReportApi } from 'api/services/questionReportApi';
import { getApiErrorMessage } from 'api/http/apiError';
import { useAuth } from 'context/auth/AuthProvider';
import { appMessage } from 'utils/appMessage';

const REPORT_REASONS = [
  { value: 'WRONG_ANSWER', label: 'Sai đáp án đúng' },
  { value: 'TYPO', label: 'Lỗi chính tả / định dạng' },
  { value: 'UNCLEAR_CONTENT', label: 'Nội dung câu hỏi chưa rõ' },
  { value: 'MISSING_IMAGE', label: 'Thiếu hoặc lỗi hình ảnh' },
  { value: 'OTHER', label: 'Lý do khác' },
];

export default function ReportQuestionButton({
  questionId,
  compact = false,
  className = '',
}) {
  const { isLoggedIn } = useAuth();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState('WRONG_ANSWER');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setOpen(false);
    setReason('WRONG_ANSWER');
    setDescription('');
  }, [questionId]);

  useEffect(() => {
    if (!open) return undefined;
    const onKeyDown = (event) => {
      if (event.key === 'Escape' && !submitting) {
        setOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, submitting]);

  if (!questionId) return null;

  const handleOpen = () => {
    if (!isLoggedIn) {
      appMessage.warning('Vui lòng đăng nhập để báo lỗi câu hỏi.');
      return;
    }
    setOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    try {
      await questionReportApi.createReport({
        questionId,
        reason,
        description,
      });
      appMessage.success('Đã gửi báo lỗi câu hỏi. Cảm ơn bạn đã đóng góp!');
      setOpen(false);
      setDescription('');
      setReason('WRONG_ANSWER');
    } catch (error) {
      appMessage.error(
        getApiErrorMessage(error, 'Không thể gửi báo lỗi lúc này. Vui lòng thử lại.')
      );
    } finally {
      setSubmitting(false);
    }
  };

  const modal = open
    ? createPortal(
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[1px]"
          onClick={() => !submitting && setOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-question-title"
            className="w-full max-w-md rounded-2xl border border-[var(--aura-border)] bg-[var(--aura-surface)] p-5 shadow-xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between border-b border-[var(--aura-border)]/70 pb-3">
              <div className="flex items-center gap-2">
                <span className="material-symbols-outlined text-lg text-amber-500">
                  flag
                </span>
                <h3
                  id="report-question-title"
                  className="text-base font-bold text-gray-900 dark:text-white"
                >
                  Báo lỗi câu hỏi #{questionId}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => !submitting && setOpen(false)}
                className="rounded-lg p-1 text-gray-400 transition-colors hover:bg-gray-100 hover:text-gray-700 dark:hover:bg-gray-800 dark:hover:text-gray-200"
                title="Đóng"
              >
                <span className="material-symbols-outlined text-lg">close</span>
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Chọn lý do
                </p>
                <div className="space-y-2">
                  {REPORT_REASONS.map((item) => {
                    const active = reason === item.value;
                    return (
                      <label
                        key={item.value}
                        className={`flex cursor-pointer items-center gap-2.5 rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                          active
                            ? 'border-primary bg-primary/10 font-semibold text-primary dark:text-blue-300'
                            : 'border-[var(--aura-border)] text-gray-700 hover:border-primary/40 dark:text-gray-200'
                        }`}
                      >
                        <input
                          type="radio"
                          name="report-reason"
                          value={item.value}
                          checked={active}
                          onChange={() => setReason(item.value)}
                          className="accent-primary"
                        />
                        <span>{item.label}</span>
                      </label>
                    );
                  })}
                </div>
              </div>

              <div>
                <label
                  htmlFor="report-description"
                  className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
                >
                  Chi tiết bổ sung (không bắt buộc)
                </label>
                <textarea
                  id="report-description"
                  rows={3}
                  maxLength={1000}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="Ví dụ: Đáp án đúng phải là B vì..."
                  className="w-full rounded-xl border border-[var(--aura-border)] bg-[var(--aura-canvas)] px-3 py-2 text-sm text-gray-900 placeholder:text-gray-400 focus:border-primary focus:outline-none dark:bg-gray-800 dark:text-gray-100"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  disabled={submitting}
                  className="aura-button aura-button-subtle px-4 py-2 text-sm"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="aura-button aura-button-primary px-4 py-2 text-sm"
                >
                  {submitting ? 'Đang gửi...' : 'Gửi báo lỗi'}
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )
    : null;

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        title="Báo lỗi câu hỏi này"
        className={`inline-flex shrink-0 items-center gap-1 rounded-lg border border-transparent text-xs font-medium text-gray-400 transition-colors hover:border-amber-300/60 hover:bg-amber-50 hover:text-amber-700 dark:text-gray-500 dark:hover:border-amber-700/50 dark:hover:bg-amber-950/30 dark:hover:text-amber-300 ${
          compact ? 'p-1.5' : 'px-2.5 py-1.5'
        } ${className}`}
      >
        <span className="material-symbols-outlined text-base">flag</span>
        {!compact && <span className="hidden sm:inline">Báo lỗi</span>}
      </button>
      {modal}
    </>
  );
}
