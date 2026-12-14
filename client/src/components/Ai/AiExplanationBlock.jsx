import React, { useEffect, useRef, useState } from 'react';
import { aiApi } from 'api/services/aiApi';
import { parseMarkdown } from 'utils/markdown/parseMarkdown';
import { useAuth } from 'context/auth/AuthProvider';

export default function AiExplanationBlock({
  questionId,
  selectedAnswerIds = [],
  className = '',
  buttonSize = 'default',
}) {
  const { isLoggedIn } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [streaming, setStreaming] = useState(false);
  const [explanationData, setExplanationData] = useState(null);
  const [error, setError] = useState(null);
  const abortControllerRef = useRef(null);

  useEffect(() => {
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const fetchExplanation = async (force = false) => {
    const isRefresh = force === true;
    if (!isLoggedIn) {
      setIsOpen(true);
      setError('Vui lòng đăng nhập để sử dụng tính năng giải thích bằng AI.');
      return;
    }

    if (explanationData && !isRefresh && !streaming) {
      setIsOpen((prev) => !prev);
      return;
    }

    abortControllerRef.current?.abort();
    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsOpen(true);
    setLoading(true);
    setStreaming(true);
    setError(null);
    if (isRefresh) {
      setExplanationData(null);
    }

    try {
      await aiApi.explainQuestionStream(questionId, selectedAnswerIds, isRefresh, {
        signal: controller.signal,
        onMeta: (meta) => {
          setExplanationData((prev) => ({
            questionId: meta.questionId ?? questionId,
            cached: Boolean(meta.cached),
            provider: meta.provider || prev?.provider || 'gemini',
            explanation: isRefresh ? '' : prev?.explanation || '',
          }));
        },
        onChunk: (chunkText) => {
          setLoading(false);
          setExplanationData((prev) => ({
            questionId: prev?.questionId ?? questionId,
            cached: Boolean(prev?.cached),
            provider: prev?.provider || 'gemini',
            explanation: (prev?.explanation || '') + chunkText,
          }));
        },
        onDone: (finalData) => {
          setExplanationData((prev) => ({
            questionId: finalData?.questionId ?? prev?.questionId ?? questionId,
            cached: Boolean(finalData?.cached ?? prev?.cached),
            provider: finalData?.provider || prev?.provider || 'gemini',
            explanation: finalData?.explanation || prev?.explanation || '',
          }));
        },
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        return;
      }
      const message =
        err?.response?.data?.detail ||
        err?.response?.data?.message ||
        err?.message ||
        'Không thể lấy giải thích từ AI vào lúc này. Vui lòng thử lại sau.';
      setError(message);
    } finally {
      if (abortControllerRef.current === controller) {
        abortControllerRef.current = null;
      }
      setLoading(false);
      setStreaming(false);
    }
  };

  const renderFormattedExplanation = (rawText) => {
    if (!rawText) return null;

    // 1. Chạy parseMarkdown để xử lý KaTeX, escape an toàn và inline markdown (bold/italic/code)
    const parsedHtml = parseMarkdown(rawText);

    // 2. Chuyển đổi tiêu đề ###, ##, gạch ngang --- và bullet points sau khi parse an toàn
    const formattedHtml = parsedHtml
      .replace(
        /(?:^|<br\s*\/?>)\s*###\s+([^<]+)/g,
        '<h4 class="ai-explain-title text-base font-bold text-indigo-700 dark:text-indigo-400 mt-3.5 mb-1 flex items-center gap-1.5">$1</h4>'
      )
      .replace(
        /(?:^|<br\s*\/?>)\s*##\s+([^<]+)/g,
        '<h3 class="ai-explain-main-title text-lg font-bold text-gray-900 dark:text-white mt-4 mb-1.5">$1</h3>'
      )
      .replace(
        /(?:^|<br\s*\/?>)\s*---\s*(?:<br\s*\/?>|$)/g,
        '<hr class="my-2.5 border-gray-200 dark:border-gray-700" />'
      )
      .replace(
        /(?:^|<br\s*\/?>)\s*[-*]\s+([^<]+)/g,
        '<div class="flex items-start gap-2 ml-1 text-gray-700 dark:text-gray-300"><span class="text-indigo-500 font-bold">•</span><span class="flex-1">$1</span></div>'
      );

    return (
      <div
        className="ai-explanation-content min-w-0 break-words overflow-x-auto space-y-1.5 text-sm leading-relaxed text-gray-800 dark:text-gray-200"
        dangerouslySetInnerHTML={{ __html: formattedHtml }}
      />
    );
  };

  const isSmall = buttonSize === 'small';

  return (
    <div className={`mt-3 ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        onClick={() => fetchExplanation(false)}
        disabled={loading}
        className={`inline-flex items-center gap-1.5 rounded-lg border font-medium transition-all duration-200 shadow-sm ${
          isSmall
            ? 'px-2.5 py-1 text-xs'
            : 'px-3.5 py-1.5 text-sm'
        } ${
          isOpen
            ? 'bg-purple-100 text-purple-800 border-purple-300 hover:bg-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-700'
            : 'bg-gradient-to-r from-purple-50 to-indigo-50 text-indigo-700 border-purple-200 hover:from-purple-100 hover:to-indigo-100 hover:border-purple-300 hover:shadow-sm dark:from-purple-950/40 dark:to-indigo-950/40 dark:text-purple-300 dark:border-purple-800 dark:hover:from-purple-950/60 dark:hover:to-indigo-950/60'
        }`}
      >
        <span className="material-symbols-outlined text-base text-purple-600 dark:text-purple-400 animate-pulse">
          auto_awesome
        </span>
        <span>
          {loading || streaming
            ? 'AI đang giải thích...'
            : isOpen
            ? 'Thu gọn giải thích AI'
            : '✨ Giải thích bằng AI'}
        </span>
      </button>

      {/* Explanation Box */}
      {isOpen && (
        <div className="mt-3 rounded-xl border border-purple-200/80 bg-gradient-to-b from-purple-50/50 via-white to-indigo-50/30 p-4 shadow-sm dark:border-purple-900/50 dark:from-purple-950/20 dark:via-background-dark dark:to-indigo-950/10">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-purple-100 pb-2.5 dark:border-purple-900/40">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-600 text-white shadow-sm">
                <span className="material-symbols-outlined text-sm">psychology</span>
              </span>
              <span className="font-semibold text-sm text-purple-950 dark:text-purple-200">
                Trợ lý AI giải thích
              </span>
              {explanationData?.cached && (
                <span className="rounded-full bg-purple-100 px-2 py-0.5 text-[11px] font-medium text-purple-700 dark:bg-purple-900/50 dark:text-purple-300">
                  ⚡ Phản hồi tức thì
                </span>
              )}
            </div>
            <div className="flex items-center gap-1">
              {explanationData && (
                <button
                  type="button"
                  onClick={() => fetchExplanation(true)}
                  disabled={loading || streaming}
                  className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-purple-600 dark:hover:bg-gray-800 dark:hover:text-purple-300 transition-colors disabled:opacity-50"
                  title="Tạo lại giải thích mới với AI"
                >
                  <span className={`material-symbols-outlined text-base ${loading || streaming ? 'animate-spin' : ''}`}>
                    refresh
                  </span>
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  abortControllerRef.current?.abort();
                  setIsOpen(false);
                }}
                className="rounded-md p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 dark:hover:bg-gray-800 dark:hover:text-gray-300 transition-colors"
                title="Đóng"
              >
                <span className="material-symbols-outlined text-base">close</span>
              </button>
            </div>
          </div>

          {/* Body */}
          <div className="pt-3">
            {loading && !explanationData?.explanation && (
              <div className="flex flex-col items-center justify-center py-6 gap-3">
                <div className="h-7 w-7 animate-spin rounded-full border-2 border-purple-600 border-t-transparent dark:border-purple-400" />
                <p className="text-xs text-purple-700 dark:text-purple-300 font-medium">
                  Đang phân tích câu hỏi và tổng hợp kiến thức...
                </p>
              </div>
            )}

            {error && (
              <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950/30 dark:text-red-300 border border-red-200 dark:border-red-900/50">
                <div className="flex items-start gap-2">
                  <span className="material-symbols-outlined text-base text-red-600 shrink-0 mt-0.5">
                    error
                  </span>
                  <div className="flex-1">
                    <p className="font-medium text-xs mb-1">Không thể tạo lời giải thích</p>
                    <p className="text-xs opacity-90">{error}</p>
                    <button
                      type="button"
                      onClick={() => fetchExplanation(false)}
                      className="mt-2 text-xs font-semibold text-red-700 dark:text-red-300 underline hover:no-underline"
                    >
                      Thử lại
                    </button>
                  </div>
                </div>
              </div>
            )}

            {explanationData?.explanation && (
              <div>
                {renderFormattedExplanation(explanationData.explanation)}
                {streaming && (
                  <span
                    className="inline-block ml-1 h-4 w-1.5 align-middle rounded-sm bg-purple-500 animate-pulse"
                    aria-hidden="true"
                  />
                )}
                {!streaming && (
                  <div className="mt-4 pt-2 border-t border-purple-100/70 dark:border-purple-900/30 flex items-center justify-between text-[11px] text-gray-400 dark:text-gray-500">
                    <span>Nội dung được tạo bởi mô hình AI ({explanationData.provider || 'AI Tutor'})</span>
                    <button
                      type="button"
                      onClick={() => setIsOpen(false)}
                      className="hover:text-gray-600 dark:hover:text-gray-300"
                    >
                      Thu gọn
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
