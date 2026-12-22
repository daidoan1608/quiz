import React from 'react';
import { parseMarkdown } from 'utils/markdown/parseMarkdown';
import { resolveMediaUrl } from 'utils/mediaUrl';
import { getAnswerId } from 'pages/Subject/utils/examResultSummary';
import ReviewAnswerOption from './ReviewAnswerOption';
import ReviewStatusBadge from './ReviewStatusBadge';
import AiExplanationBlock from 'components/Ai/AiExplanationBlock';
import ReportQuestionButton from 'pages/Subject/components/QuestionPanelShared/ReportQuestionButton';

export default function QuestionReviewCard({
  answerBorderStyleClass,
  answersLayoutClass,
  cardClassName,
  index,
  isCorrect,
  isSkipped,
  question,
  questionContentClassName,
  selectedIds,
  showQuestionImage = false,
}) {
  return (
    <div className={cardClassName}>
      <div className="flex flex-col gap-4">
        <div className="flex justify-between items-start gap-4">
          <div className={`min-w-0 flex-1 ${questionContentClassName || ''}`}>
            <div className="flex min-w-0 gap-2 flex-wrap">
              <span className="shrink-0">Câu {index + 1}:</span>
              <div
                className="min-w-0 flex-1 break-words overflow-x-auto overflow-y-hidden py-1 -my-1"
                dangerouslySetInnerHTML={{
                  __html: parseMarkdown(question.content),
                }}
              />
            </div>
            {showQuestionImage && question.imageUrl && (
              <div className="my-2">
                <img
                  src={resolveMediaUrl(question.imageUrl)}
                  alt="Minh họa câu hỏi"
                  className="max-h-48 max-w-full rounded-lg shadow-sm border border-gray-200 dark:border-gray-700"
                  decoding="async"
                  loading="lazy"
                />
              </div>
            )}
          </div>
          <div className="flex shrink-0 items-center gap-1.5">
            <ReportQuestionButton questionId={question.questionId} />
            <ReviewStatusBadge isCorrect={isCorrect} isSkipped={isSkipped} />
          </div>
        </div>

        <div className={answersLayoutClass}>
          {question.answers.map((answer, answerIndex) => {
            const answerId = getAnswerId(answer);
            const isUserChoice = selectedIds.includes(answerId);
            const isRightAnswer = answer.isCorrect;

            return (
              <ReviewAnswerOption
                answer={answer}
                answerId={answerId}
                answerIndex={answerIndex}
                borderStyleClass={answerBorderStyleClass}
                isRightAnswer={isRightAnswer}
                isUserChoice={isUserChoice}
                key={answerId || answerIndex}
              />
            );
          })}
        </div>

        <AiExplanationBlock
          questionId={question.questionId}
          selectedAnswerIds={selectedIds}
        />
      </div>
    </div>
  );
}
