-- ============================================================================
-- Quiz VNUA - V12 Performance & Composite Indexes Migration (MySQL 8.x)
-- Muc dich:
--   1. Quan ly 8 composite index hieu nang goc bang Flyway (notifications,
--      user_exam, user_answers, question).
--   2. Bo sung cac composite index con thieu cho truy van thuong xuyen
--      (user_exam_question, notification_histories, otp_codes, refresh_tokens,
--      audit_log, exam, chapter, subject).
-- Luu y: Migration idempotent - kiem tra information_schema.statistics truoc
--        khi tao index nen an toan khi chay tren DB da chay tay script cu.
-- ============================================================================

DELIMITER $$

DROP PROCEDURE IF EXISTS sp_v12_create_index_if_not_exists $$

CREATE PROCEDURE sp_v12_create_index_if_not_exists(
    IN p_table_name VARCHAR(128),
    IN p_index_name VARCHAR(128),
    IN p_index_columns VARCHAR(512)
)
BEGIN
    DECLARE v_table_exists INT DEFAULT 0;
    DECLARE v_index_exists INT DEFAULT 0;

    SELECT COUNT(1)
    INTO v_table_exists
    FROM information_schema.tables
    WHERE table_schema = DATABASE()
      AND table_name = p_table_name;

    IF v_table_exists > 0 THEN
        SELECT COUNT(1)
        INTO v_index_exists
        FROM information_schema.statistics
        WHERE table_schema = DATABASE()
          AND table_name = p_table_name
          AND index_name = p_index_name;

        IF v_index_exists = 0 THEN
            SET @ddl = CONCAT(
                'CREATE INDEX ', p_index_name,
                ' ON ', p_table_name, ' (', p_index_columns, ')'
            );
            PREPARE stmt FROM @ddl;
            EXECUTE stmt;
            DEALLOCATE PREPARE stmt;
        END IF;
    END IF;
END $$

DELIMITER ;

-- 1. Bang notifications (tranh full table scan theo user_id / type / is_read)
CALL sp_v12_create_index_if_not_exists('notifications', 'idx_notifications_user_type_read', 'user_id, type, is_read');
CALL sp_v12_create_index_if_not_exists('notifications', 'idx_notifications_type_created', 'type, created_at DESC');

-- 2. Bang user_exam (in-progress, lich su thi, xep hang, thong ke dashboard)
CALL sp_v12_create_index_if_not_exists('user_exam', 'idx_user_exam_user_status_updated', 'user_id, status, updated_at DESC');
CALL sp_v12_create_index_if_not_exists('user_exam', 'idx_user_exam_user_exam_status', 'user_id, exam_id, status');
CALL sp_v12_create_index_if_not_exists('user_exam', 'idx_user_exam_user_endtime', 'user_id, end_time DESC');
CALL sp_v12_create_index_if_not_exists('user_exam', 'idx_user_exam_status_starttime', 'status, start_time, score');

-- 3. Bang user_answers (autosave / lookup dap an theo luot thi + cau hoi)
CALL sp_v12_create_index_if_not_exists('user_answers', 'idx_user_answers_exam_question', 'user_exam_id, question_id');

-- 4. Bang question (loc cau hoi theo chuong, soft-delete, co exam/practice, do kho)
CALL sp_v12_create_index_if_not_exists('question', 'idx_question_chapter_del_flags', 'chapter_id, deleted, exam_enabled, practice_enabled, difficulty');

-- 5. Bang user_exam_question (load danh sach cau hoi theo thu tu position)
CALL sp_v12_create_index_if_not_exists('user_exam_question', 'idx_user_exam_question_exam_pos', 'user_exam_id, position');

-- 6. Bang notification_histories (tim kiem chien dich thong bao phan trang)
CALL sp_v12_create_index_if_not_exists('notification_histories', 'idx_notif_history_creator_created', 'created_by, created_at DESC');
CALL sp_v12_create_index_if_not_exists('notification_histories', 'idx_notif_history_type_created', 'send_type, created_at DESC');

-- 7. Bang otp_codes (tra cuu O(1) theo SHA-256 reset_token va don dep theo expiry)
CALL sp_v12_create_index_if_not_exists('otp_codes', 'idx_otp_codes_reset_token', 'reset_token');
CALL sp_v12_create_index_if_not_exists('otp_codes', 'idx_otp_codes_reset_expiry', 'reset_token_expiry');

-- 8. Bang refresh_tokens (thu hoi theo user_id + revoked va don dep token het han)
CALL sp_v12_create_index_if_not_exists('refresh_tokens', 'idx_refresh_tokens_user_revoked', 'user_id, revoked');
CALL sp_v12_create_index_if_not_exists('refresh_tokens', 'idx_refresh_tokens_expiry', 'expiry_date');

-- 9. Bang audit_log (loc theo entity_type, action, actor_id)
CALL sp_v12_create_index_if_not_exists('audit_log', 'idx_audit_log_entity_action_actor', 'entity_type, action, actor_id');

-- 10. Composite soft-delete indexes cho exam, chapter, subject
CALL sp_v12_create_index_if_not_exists('exam', 'idx_exam_subject_deleted', 'subject_id, deleted');
CALL sp_v12_create_index_if_not_exists('chapter', 'idx_chapter_subject_deleted_num', 'subject_id, deleted, chapter_number');
CALL sp_v12_create_index_if_not_exists('subject', 'idx_subject_category_deleted', 'category_id, deleted');

DROP PROCEDURE IF EXISTS sp_v12_create_index_if_not_exists;
