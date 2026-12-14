package com.fita.vnua.quiz.service;

import com.fita.vnua.quiz.model.dto.request.CreateQuestionReportRequest;
import com.fita.vnua.quiz.model.dto.request.UpdateQuestionReportStatusRequest;
import com.fita.vnua.quiz.model.dto.response.QuestionReportResponse;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;

import java.util.Map;

public interface QuestionReportService {
    QuestionReportResponse createReport(CreateQuestionReportRequest request, User currentUser);

    Page<QuestionReportResponse> getReports(
            QuestionReportStatus status,
            QuestionReportReason reason,
            String keyword,
            Pageable pageable
    );

    Map<String, Long> getSummaryCounts();

    QuestionReportResponse updateReportStatus(
            Long reportId,
            UpdateQuestionReportStatusRequest request,
            User currentUser
    );
}
