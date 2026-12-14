package com.fita.vnua.quiz.model.dto.response;

import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Data
@Builder
public class QuestionReportResponse {
    private Long id;
    private Long questionId;
    private String questionContent;
    private Long chapterId;
    private String chapterName;
    private Long subjectId;
    private String subjectName;
    private UUID reporterId;
    private String reporterUsername;
    private QuestionReportReason reason;
    private String description;
    private QuestionReportStatus status;
    private String adminNote;
    private String resolvedByUsername;
    private LocalDateTime createdAt;
    private LocalDateTime resolvedAt;
}
