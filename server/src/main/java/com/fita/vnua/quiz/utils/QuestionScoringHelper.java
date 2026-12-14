package com.fita.vnua.quiz.utils;

import com.fita.vnua.quiz.model.entity.Answer;
import com.fita.vnua.quiz.model.entity.Question;
import com.fita.vnua.quiz.model.enums.QuestionType;

import java.util.Collections;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

public final class QuestionScoringHelper {

    private QuestionScoringHelper() {
    }

    public static boolean isQuestionCorrect(Question question, Set<Long> chosenAnswerIds) {
        if (question == null || chosenAnswerIds == null || chosenAnswerIds.isEmpty()) {
            return false;
        }

        List<Answer> answers = question.getAnswers() != null ? question.getAnswers() : Collections.emptyList();
        Set<Long> correctAnswerIds = answers.stream()
                .filter(answer -> Boolean.TRUE.equals(answer.getIsCorrect()))
                .map(Answer::getOptionId)
                .collect(Collectors.toSet());
        if (correctAnswerIds.isEmpty()) {
            return false;
        }

        QuestionType questionType = question.getQuestionType() != null
                ? question.getQuestionType()
                : QuestionType.SINGLE_CHOICE;

        return switch (questionType) {
            case SINGLE_CHOICE -> chosenAnswerIds.size() == 1
                    && correctAnswerIds.size() == 1
                    && correctAnswerIds.equals(chosenAnswerIds);
            case MULTIPLE_CHOICE -> correctAnswerIds.equals(chosenAnswerIds);
            case FILL_IN_THE_BLANK -> false;
        };
    }
}
