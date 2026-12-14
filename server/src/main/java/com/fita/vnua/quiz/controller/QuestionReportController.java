package com.fita.vnua.quiz.controller;

import com.fita.vnua.quiz.model.dto.request.CreateQuestionReportRequest;
import com.fita.vnua.quiz.model.dto.request.UpdateQuestionReportStatusRequest;
import com.fita.vnua.quiz.model.dto.response.ApiResponse;
import com.fita.vnua.quiz.model.dto.response.QuestionReportResponse;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import com.fita.vnua.quiz.service.QuestionReportService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequiredArgsConstructor
@Tag(name = "Question Report API", description = "API báo lỗi câu hỏi và duyệt báo lỗi")
public class QuestionReportController {

    private final QuestionReportService questionReportService;

    @PostMapping("/api/v1/question-reports")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Sinh viên gửi báo lỗi câu hỏi")
    public ResponseEntity<ApiResponse<QuestionReportResponse>> createReport(
            @Valid @RequestBody CreateQuestionReportRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        QuestionReportResponse response = questionReportService.createReport(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Đã gửi báo lỗi câu hỏi. Cảm ơn bạn đã đóng góp!", response));
    }

    @GetMapping("/api/v1/admin/question-reports")
    @PreAuthorize("hasAnyRole('ADMIN', 'MOD')")
    @Operation(summary = "Admin/Mod xem danh sách báo lỗi câu hỏi")
    public ResponseEntity<ApiResponse<Page<QuestionReportResponse>>> getReports(
            @RequestParam(required = false) QuestionReportStatus status,
            @RequestParam(required = false) QuestionReportReason reason,
            @RequestParam(required = false) String keyword,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size
    ) {
        int safeSize = Math.min(Math.max(size, 1), 100);
        int safePage = Math.max(page, 0);
        Page<QuestionReportResponse> reports = questionReportService.getReports(
                status, reason, keyword, PageRequest.of(safePage, safeSize));
        return ResponseEntity.ok(ApiResponse.success("Lấy danh sách báo lỗi câu hỏi thành công", reports));
    }

    @GetMapping("/api/v1/admin/question-reports/summary")
    @PreAuthorize("hasAnyRole('ADMIN', 'MOD')")
    @Operation(summary = "Thống kê số lượng báo lỗi câu hỏi theo trạng thái")
    public ResponseEntity<ApiResponse<Map<String, Long>>> getSummaryCounts() {
        return ResponseEntity.ok(ApiResponse.success("Lấy thống kê báo lỗi thành công",
                questionReportService.getSummaryCounts()));
    }

    @PatchMapping("/api/v1/admin/question-reports/{id}/status")
    @PreAuthorize("hasAnyRole('ADMIN', 'MOD')")
    @Operation(summary = "Admin/Mod cập nhật trạng thái xử lý báo lỗi câu hỏi")
    public ResponseEntity<ApiResponse<QuestionReportResponse>> updateReportStatus(
            @PathVariable Long id,
            @Valid @RequestBody UpdateQuestionReportStatusRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        QuestionReportResponse updated = questionReportService.updateReportStatus(id, request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Cập nhật trạng thái báo lỗi thành công", updated));
    }
}
