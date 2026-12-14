package com.fita.vnua.quiz.model.entity;

import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import jakarta.persistence.*;
import lombok.Data;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Data
@Table(name = "question_reports")
public class QuestionReport {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "question_id", nullable = false)
    private Question question;

    @Column(name = "reporter_id", nullable = false, columnDefinition = "BINARY(16)")
    private UUID reporterId;

    @Column(name = "reporter_username", length = 255)
    private String reporterUsername;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private QuestionReportReason reason;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private QuestionReportStatus status = QuestionReportStatus.OPEN;

    @Column(name = "admin_note", columnDefinition = "TEXT")
    private String adminNote;

    @Column(name = "resolved_by", columnDefinition = "BINARY(16)")
    private UUID resolvedBy;

    @Column(name = "resolved_by_username", length = 255)
    private String resolvedByUsername;

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();

    @Column(name = "resolved_at")
    private LocalDateTime resolvedAt;
}
