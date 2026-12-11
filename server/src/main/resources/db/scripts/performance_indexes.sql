-- ============================================================================
-- Quiz VNUA - Performance Indexes Script (MySQL 8.x)
-- Muc dich: Bo sung composite indexes cho cac bang truy van nhieu nhat:
--   - notifications (user_id, type, is_read, created_at)
--   - user_exam (user_id, status, updated_at / exam_id / end_time / start_time)
--   - user_answers (user_exam_id, question_id)
--   - question (chapter_id, deleted, exam_enabled, practice_enabled, difficulty)
-- Luu y: Script an toan (idempotent), chi tao index neu chua ton tai.
-- ============================================================================

DELIMITER $$

DROP PROCEDURE IF EXISTS sp_create_index_if_not_exists $$

CREATE PROCEDURE sp_create_index_if_not_exists(
    IN p_table_name VARCHAR(128),
    IN p_index_name VARCHAR(128),
    IN p_index_columns VARCHAR(512)
)
BEGIN
    DECLARE v_exists INT DEFAULT 0;

    SELECT COUNT(1)
    INTO v_exists
    FROM information_schema.statistics
    WHERE table_schema = DATABASE()
      AND table_name = p_table_name
      AND index_name = p_index_name;

    IF v_exists = 0 THEN
        SET @ddl = CONCAT(
            'CREATE INDEX ', p_index_name,
            ' ON ', p_table_name, ' (', p_index_columns, ')'
        );
        PREPARE stmt FROM @ddl;
        EXECUTE stmt;
        DEALLOCATE PREPARE stmt;
    END IF;
END $$

DELIMITER ;

-- 1. Bang notifications (truoc day user_id khong co index -> full table scan)
CALL sp_create_index_if_not_exists('notifications', 'idx_notifications_user_type_read', 'user_id, type, is_read');
CALL sp_create_index_if_not_exists('notifications', 'idx_notifications_type_created', 'type, created_at DESC');

-- 2. Bang user_exam (in-progress, lich su thi, xep hang, thong ke theo khoang thoi gian)
CALL sp_create_index_if_not_exists('user_exam', 'idx_user_exam_user_status_updated', 'user_id, status, updated_at DESC');
CALL sp_create_index_if_not_exists('user_exam', 'idx_user_exam_user_exam_status', 'user_id, exam_id, status');
CALL sp_create_index_if_not_exists('user_exam', 'idx_user_exam_user_endtime', 'user_id, end_time DESC');
CALL sp_create_index_if_not_exists('user_exam', 'idx_user_exam_status_starttime', 'status, start_time, score');

-- 3. Bang user_answers (autosave / lookup dap an theo luot thi + cau hoi)
CALL sp_create_index_if_not_exists('user_answers', 'idx_user_answers_exam_question', 'user_exam_id, question_id');

-- 4. Bang question (loc cau hoi theo chuong, trang thai, do kho)
CALL sp_create_index_if_not_exists('question', 'idx_question_chapter_del_flags', 'chapter_id, deleted, exam_enabled, practice_enabled, difficulty');

DROP PROCEDURE IF EXISTS sp_create_index_if_not_exists;
