package com.fita.vnua.quiz.repository;

import com.fita.vnua.quiz.model.entity.QuestionReport;
import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface QuestionReportRepository extends JpaRepository<QuestionReport, Long> {

    boolean existsByReporterIdAndQuestion_QuestionIdAndStatus(
            UUID reporterId,
            Long questionId,
            QuestionReportStatus status
    );

    long countByStatus(QuestionReportStatus status);

    @Query(
            value = """
                    SELECT qr FROM QuestionReport qr
                    JOIN FETCH qr.question q
                    LEFT JOIN FETCH q.chapter c
                    LEFT JOIN FETCH c.subject s
                    WHERE (:status IS NULL OR qr.status = :status)
                    AND (:reason IS NULL OR qr.reason = :reason)
                    AND (
                        :keyword IS NULL OR :keyword = ''
                        OR LOWER(q.content) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(COALESCE(qr.description, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(COALESCE(qr.reporterUsername, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(COALESCE(s.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    )
                    ORDER BY qr.createdAt DESC
                    """,
            countQuery = """
                    SELECT COUNT(qr) FROM QuestionReport qr
                    JOIN qr.question q
                    LEFT JOIN q.chapter c
                    LEFT JOIN c.subject s
                    WHERE (:status IS NULL OR qr.status = :status)
                    AND (:reason IS NULL OR qr.reason = :reason)
                    AND (
                        :keyword IS NULL OR :keyword = ''
                        OR LOWER(q.content) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(COALESCE(qr.description, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(COALESCE(qr.reporterUsername, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                        OR LOWER(COALESCE(s.name, '')) LIKE LOWER(CONCAT('%', :keyword, '%'))
                    )
                    """
    )
    Page<QuestionReport> findFilteredReports(
            @Param("status") QuestionReportStatus status,
            @Param("reason") QuestionReportReason reason,
            @Param("keyword") String keyword,
            Pageable pageable
    );
}
