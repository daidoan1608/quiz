package com.fita.vnua.quiz.service.impl;

import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.model.dto.request.CreateQuestionReportRequest;
import com.fita.vnua.quiz.model.dto.request.UpdateQuestionReportStatusRequest;
import com.fita.vnua.quiz.model.dto.response.QuestionReportResponse;
import com.fita.vnua.quiz.model.entity.Question;
import com.fita.vnua.quiz.model.entity.QuestionReport;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import com.fita.vnua.quiz.repository.QuestionReportRepository;
import com.fita.vnua.quiz.repository.QuestionRepository;
import com.fita.vnua.quiz.security.InMemoryRateLimiter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;

import java.time.Duration;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class QuestionReportServiceImplTest {

    @Mock
    private QuestionReportRepository questionReportRepository;

    @Mock
    private QuestionRepository questionRepository;

    @Mock
    private InMemoryRateLimiter rateLimiter;

    private QuestionReportServiceImpl service;
    private User student;
    private User admin;
    private Question question;

    @BeforeEach
    void setUp() {
        service = new QuestionReportServiceImpl(questionReportRepository, questionRepository, rateLimiter);

        student = new User();
        student.setUserId(UUID.randomUUID());
        student.setUsername("sv01");

        admin = new User();
        admin.setUserId(UUID.randomUUID());
        admin.setUsername("admin");

        question = new Question();
        question.setQuestionId(42L);
        question.setContent("Câu hỏi mẫu");
    }

    @Test
    void createReport_WhenValid_SavesAndReturnsResponse() {
        CreateQuestionReportRequest req = new CreateQuestionReportRequest(42L, QuestionReportReason.WRONG_ANSWER, "Đáp án B mới đúng");
        when(rateLimiter.allow(anyString(), anyInt(), any(Duration.class))).thenReturn(true);
        when(questionRepository.findByQuestionIdAndDeletedFalse(42L)).thenReturn(Optional.of(question));
        when(questionReportRepository.existsByReporterIdAndQuestion_QuestionIdAndStatus(
                student.getUserId(), 42L, QuestionReportStatus.OPEN)).thenReturn(false);
        when(questionReportRepository.save(any(QuestionReport.class))).thenAnswer(inv -> {
            QuestionReport saved = inv.getArgument(0);
            saved.setId(1L);
            return saved;
        });

        QuestionReportResponse response = service.createReport(req, student);

        assertThat(response.getId()).isEqualTo(1L);
        assertThat(response.getQuestionId()).isEqualTo(42L);
        assertThat(response.getReason()).isEqualTo(QuestionReportReason.WRONG_ANSWER);
        assertThat(response.getStatus()).isEqualTo(QuestionReportStatus.OPEN);
        assertThat(response.getReporterUsername()).isEqualTo("sv01");
    }

    @Test
    void createReport_WhenDuplicateOpenReport_ThrowsConflict() {
        CreateQuestionReportRequest req = new CreateQuestionReportRequest(42L, QuestionReportReason.TYPO, "Sai chính tả");
        when(rateLimiter.allow(anyString(), anyInt(), any(Duration.class))).thenReturn(true);
        when(questionRepository.findByQuestionIdAndDeletedFalse(42L)).thenReturn(Optional.of(question));
        when(questionReportRepository.existsByReporterIdAndQuestion_QuestionIdAndStatus(
                student.getUserId(), 42L, QuestionReportStatus.OPEN)).thenReturn(true);

        assertThatThrownBy(() -> service.createReport(req, student))
                .isInstanceOf(CustomApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.CONFLICT);
    }

    @Test
    void updateReportStatus_WhenResolved_SetsResolverMetadata() {
        QuestionReport existing = new QuestionReport();
        existing.setId(5L);
        existing.setQuestion(question);
        existing.setReason(QuestionReportReason.TYPO);
        existing.setStatus(QuestionReportStatus.OPEN);

        when(questionReportRepository.findById(5L)).thenReturn(Optional.of(existing));
        when(questionReportRepository.save(any(QuestionReport.class))).thenAnswer(inv -> inv.getArgument(0));

        QuestionReportResponse updated = service.updateReportStatus(
                5L,
                new UpdateQuestionReportStatusRequest(QuestionReportStatus.RESOLVED, "Đã sửa câu hỏi"),
                admin
        );

        assertThat(updated.getStatus()).isEqualTo(QuestionReportStatus.RESOLVED);
        assertThat(updated.getAdminNote()).isEqualTo("Đã sửa câu hỏi");
        assertThat(updated.getResolvedByUsername()).isEqualTo("admin");
        assertThat(updated.getResolvedAt()).isNotNull();
    }
}
