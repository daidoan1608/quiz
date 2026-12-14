import React from 'react';
import { useNavigate } from 'react-router-dom';
import { formatScore } from './roadmapFormatters';
import { ProgressBar } from 'components/common/ProgressBar';

export default function SubjectProgressSection({ subjectProgress = [] }) {
  const navigate = useNavigate();

  const handleOpenSubject = (subject) => {
    if (subject.subjectId) {
      navigate(`/subjects/${subject.subjectId}`, {
        state: { subjectId: subject.subjectId },
      });
      return;
    }
    navigate('/subjects');
  };

  return (
    <div className="aura-surface-panel p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-2 text-lg font-bold text-gray-900 dark:text-white">
          <span className="material-symbols-outlined text-rose-500">
            troubleshoot
          </span>
          Môn cần củng cố
        </h3>
        {subjectProgress.length > 0 && (
          <span className="text-xs font-medium text-gray-500 dark:text-gray-400">
            Ưu tiên điểm thấp
          </span>
        )}
      </div>

      {subjectProgress.length ? (
        <div className="space-y-3">
          {subjectProgress.slice(0, 4).map((subject) => {
            const isWeak = subject.averageScore < 70;
            return (
              <button
                key={subject.subjectName}
                type="button"
                onClick={() => handleOpenSubject(subject)}
                className="group block w-full rounded-xl border border-transparent bg-[var(--aura-canvas)]/70 p-3 text-left transition-all duration-200 hover:border-primary/35 hover:bg-[var(--aura-surface)] dark:bg-gray-800/60 dark:hover:bg-gray-800"
              >
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <div className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-bold text-gray-900 transition-colors group-hover:text-primary dark:text-gray-100">
                      {subject.subjectName}
                    </span>
                    <span className="text-[11px] text-gray-500 dark:text-gray-400">
                      {subject.attempts || 1} bài đã thi
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                        isWeak
                          ? 'bg-rose-50 text-rose-700 dark:bg-rose-950/50 dark:text-rose-300'
                          : 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-300'
                      }`}
                    >
                      {formatScore(subject.averageScore)}
                    </span>
                    <span className="material-symbols-outlined text-base text-gray-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-primary">
                      arrow_forward
                    </span>
                  </div>
                </div>

                <ProgressBar
                  className="h-1.5"
                  tone={isWeak ? 'danger' : 'success'}
                  value={Math.min(100, subject.averageScore)}
                />
              </button>
            );
          })}
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-gray-200 p-4 text-center dark:border-gray-700">
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Làm thử 1 bài thi để hệ thống phân tích điểm yếu theo từng môn cho bạn.
          </p>
          <button
            type="button"
            onClick={() => navigate('/subjects')}
            className="mt-3 inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
          >
            Chọn môn để bắt đầu
            <span className="material-symbols-outlined text-sm">arrow_forward</span>
          </button>
        </div>
      )}
    </div>
  );
}
