-- Tạo bảng lưu báo lỗi câu hỏi từ người dùng
CREATE TABLE IF NOT EXISTS question_reports (
    id BIGINT NOT NULL AUTO_INCREMENT,
    question_id BIGINT NOT NULL,
    reporter_id BINARY(16) NOT NULL,
    reporter_username VARCHAR(255) NULL,
    reason VARCHAR(32) NOT NULL,
    description TEXT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'OPEN',
    admin_note TEXT NULL,
    resolved_by BINARY(16) NULL,
    resolved_by_username VARCHAR(255) NULL,
    created_at DATETIME(6) NOT NULL,
    resolved_at DATETIME(6) NULL,
    PRIMARY KEY (id),
    KEY idx_qr_status_created (status, created_at),
    KEY idx_qr_question_id (question_id),
    KEY idx_qr_reporter_question_status (reporter_id, question_id, status),
    CONSTRAINT fk_question_reports_question FOREIGN KEY (question_id) REFERENCES question (question_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
