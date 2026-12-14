import React from 'react';
import { isMultipleChoice } from 'pages/Subject/utils/questionUtils';
import QuestionContent from 'pages/Subject/components/QuestionPanelShared/QuestionContent';
import QuestionPanelShell from 'pages/Subject/components/QuestionPanelShared/QuestionPanelShell';
import ReportQuestionButton from 'pages/Subject/components/QuestionPanelShared/ReportQuestionButton';
import SelectableAnswerList from 'pages/Subject/components/QuestionPanelShared/SelectableAnswerList';
import { getPracticeAnswerClassName } from '../utils/practiceAnswerStyles';
import ConfirmMultipleAnswerButton from './ConfirmMultipleAnswerButton';
import MarkedQuestionButton from './MarkedQuestionButton';
import PracticeAnswerExplanation from './PracticeAnswerExplanation';

export const PracticeQuestionPanel = ({
  confirmedAnswers,
  currentQuestion,
  currentQuestionIndex,
  hasAnswered,
  isMarkingEnabled = true,
  markedQuestions,
  onAnswerSelect,
  onConfirmMultipleAnswer,
  onNext,
  onPrevious,
  onToggleMarkedQuestion,
  questionCount,
  selectedValue,
  visibleAnswers,
}) => {
  const isMultiple = isMultipleChoice(currentQuestion);
  const isMarked = markedQuestions.has(Number(currentQuestion?.questionId));

  return (
    <QuestionPanelShell
      footerLabels={{ previous: 'Câu trước', next: 'Câu tiếp theo' }}
      isNextDisabled={currentQuestionIndex === questionCount - 1}
      isPreviousDisabled={currentQuestionIndex === 0}
      onNext={onNext}
      onPrevious={onPrevious}
      showMarkShortcut={isMarkingEnabled}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <QuestionContent
            label={`Câu ${currentQuestionIndex + 1}:`}
            question={currentQuestion}
          />
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <ReportQuestionButton questionId={currentQuestion?.questionId} compact />
          {isMarkingEnabled && (
            <MarkedQuestionButton
              isMarked={isMarked}
              onClick={onToggleMarkedQuestion}
            />
          )}
        </div>
      </div>
      <SelectableAnswerList
        answers={visibleAnswers}
        disabled={hasAnswered}
        getAnswerClassName={({ answer, isSelected }) =>
          getPracticeAnswerClassName({
            hasAnswered,
            isCorrect: Boolean(answer.isCorrect),
            isSelected,
          })
        }
        getAnswerSuffix={({ answer, isSelected }) => (
          <>
            {hasAnswered && answer.isCorrect && (
              <span className="material-symbols-outlined ml-3 text-green-600">
                check_circle
              </span>
            )}
            {hasAnswered && isSelected && !answer.isCorrect && (
              <span className="material-symbols-outlined ml-3 text-red-600">
                cancel
              </span>
            )}
          </>
        )}
        inputName={`question-${currentQuestionIndex}`}
        onAnswerSelect={onAnswerSelect}
        question={currentQuestion}
        selectedValue={selectedValue}
      />

      {isMultiple && !confirmedAnswers[currentQuestionIndex] && (
        <ConfirmMultipleAnswerButton onClick={onConfirmMultipleAnswer} />
      )}

      {hasAnswered && (
        <PracticeAnswerExplanation
          questionId={currentQuestion?.questionId}
          selectedAnswerIds={
            Array.isArray(selectedValue)
              ? selectedValue
              : selectedValue !== undefined && selectedValue !== null
              ? [selectedValue]
              : []
          }
        />
      )}
    </QuestionPanelShell>
  );
};
