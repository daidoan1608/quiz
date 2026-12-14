package com.fita.vnua.quiz.service.impl;

import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.model.dto.request.CreateQuestionReportRequest;
import com.fita.vnua.quiz.model.dto.request.UpdateQuestionReportStatusRequest;
import com.fita.vnua.quiz.model.dto.response.QuestionReportResponse;
import com.fita.vnua.quiz.model.entity.Chapter;
import com.fita.vnua.quiz.model.entity.Question;
import com.fita.vnua.quiz.model.entity.QuestionReport;
import com.fita.vnua.quiz.model.entity.Subject;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import com.fita.vnua.quiz.repository.QuestionReportRepository;
import com.fita.vnua.quiz.repository.QuestionRepository;
import com.fita.vnua.quiz.security.InMemoryRateLimiter;
import com.fita.vnua.quiz.service.QuestionReportService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Duration;
import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class QuestionReportServiceImpl implements QuestionReportService {

    private static final int REPORT_RATE_LIMIT_MAX = 15;
    private static final Duration REPORT_RATE_LIMIT_WINDOW = Duration.ofMinutes(10);

    private final QuestionReportRepository questionReportRepository;
    private final QuestionRepository questionRepository;
    private final InMemoryRateLimiter rateLimiter;

    @Override
    @Transactional
    public QuestionReportResponse createReport(CreateQuestionReportRequest request, User currentUser) {
        if (currentUser == null || currentUser.getUserId() == null) {
            throw new CustomApiException("UNAUTHORIZED", "Vui lòng đăng nhập để báo lỗi câu hỏi.",
                    HttpStatus.UNAUTHORIZED);
        }

        String rateLimitKey = "question-report:" + currentUser.getUserId();
        if (!rateLimiter.allow(rateLimitKey, REPORT_RATE_LIMIT_MAX, REPORT_RATE_LIMIT_WINDOW)) {
            throw new CustomApiException("RATE_LIMIT_EXCEEDED",
                    "Bạn đã gửi quá nhiều báo lỗi trong thời gian ngắn. Vui lòng thử lại sau ít phút.",
                    HttpStatus.TOO_MANY_REQUESTS);
        }

        Question question = questionRepository.findByQuestionIdAndDeletedFalse(request.getQuestionId())
                .orElseThrow(() -> new CustomApiException("NOT_FOUND",
                        "Không tìm thấy câu hỏi với ID: " + request.getQuestionId(),
                        HttpStatus.NOT_FOUND));

        boolean alreadyOpen = questionReportRepository.existsByReporterIdAndQuestion_QuestionIdAndStatus(
                currentUser.getUserId(),
                question.getQuestionId(),
                QuestionReportStatus.OPEN
        );
        if (alreadyOpen) {
            throw new CustomApiException("DUPLICATE_REPORT",
                    "Bạn đã báo lỗi câu hỏi này và yêu cầu đang chờ xử lý.",
                    HttpStatus.CONFLICT);
        }

        QuestionReport report = new QuestionReport();
        report.setQuestion(question);
        report.setReporterId(currentUser.getUserId());
        report.setReporterUsername(currentUser.getUsername());
        report.setReason(request.getReason());
        report.setDescription(request.getDescription() != null ? request.getDescription().trim() : null);
        report.setStatus(QuestionReportStatus.OPEN);
        report.setCreatedAt(LocalDateTime.now());

        QuestionReport saved = questionReportRepository.save(report);
        return toResponse(saved);
    }

    @Override
    @Transactional(readOnly = true)
    public Page<QuestionReportResponse> getReports(
            QuestionReportStatus status,
            QuestionReportReason reason,
            String keyword,
            Pageable pageable
    ) {
        String normalizedKeyword = keyword != null && !keyword.isBlank() ? keyword.trim() : null;
        return questionReportRepository
                .findFilteredReports(status, reason, normalizedKeyword, pageable)
                .map(this::toResponse);
    }

    @Override
    @Transactional(readOnly = true)
    public Map<String, Long> getSummaryCounts() {
        long open = questionReportRepository.countByStatus(QuestionReportStatus.OPEN);
        long resolved = questionReportRepository.countByStatus(QuestionReportStatus.RESOLVED);
        long rejected = questionReportRepository.countByStatus(QuestionReportStatus.REJECTED);

        Map<String, Long> counts = new LinkedHashMap<>();
        counts.put("open", open);
        counts.put("resolved", resolved);
        counts.put("rejected", rejected);
        counts.put("total", open + resolved + rejected);
        return counts;
    }

    @Override
    @Transactional
    public QuestionReportResponse updateReportStatus(
            Long reportId,
            UpdateQuestionReportStatusRequest request,
            User currentUser
    ) {
        QuestionReport report = questionReportRepository.findById(reportId)
                .orElseThrow(() -> new CustomApiException("NOT_FOUND",
                        "Không tìm thấy báo lỗi với ID: " + reportId,
                        HttpStatus.NOT_FOUND));

        report.setStatus(request.getStatus());
        report.setAdminNote(request.getAdminNote() != null ? request.getAdminNote().trim() : null);

        if (request.getStatus() == QuestionReportStatus.OPEN) {
            report.setResolvedBy(null);
            report.setResolvedByUsername(null);
            report.setResolvedAt(null);
        } else {
            report.setResolvedBy(currentUser != null ? currentUser.getUserId() : null);
            report.setResolvedByUsername(currentUser != null ? currentUser.getUsername() : null);
            report.setResolvedAt(LocalDateTime.now());
        }

        return toResponse(questionReportRepository.save(report));
    }

    private QuestionReportResponse toResponse(QuestionReport report) {
        Question question = report.getQuestion();
        Chapter chapter = question != null ? question.getChapter() : null;
        Subject subject = chapter != null ? chapter.getSubject() : null;

        return QuestionReportResponse.builder()
                .id(report.getId())
                .questionId(question != null ? question.getQuestionId() : null)
                .questionContent(question != null ? question.getContent() : null)
                .chapterId(chapter != null ? chapter.getChapterId() : null)
                .chapterName(chapter != null ? chapter.getName() : null)
                .subjectId(subject != null ? subject.getSubjectId() : null)
                .subjectName(subject != null ? subject.getName() : null)
                .reporterId(report.getReporterId())
                .reporterUsername(report.getReporterUsername())
                .reason(report.getReason())
                .description(report.getDescription())
                .status(report.getStatus())
                .adminNote(report.getAdminNote())
                .resolvedByUsername(report.getResolvedByUsername())
                .createdAt(report.getCreatedAt())
                .resolvedAt(report.getResolvedAt())
                .build();
    }
}
