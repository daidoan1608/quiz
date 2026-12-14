package com.fita.vnua.quiz.controller;

import com.fita.vnua.quiz.model.dto.request.ExplainQuestionRequest;
import com.fita.vnua.quiz.model.dto.response.ApiResponse;
import com.fita.vnua.quiz.model.dto.response.ExplainQuestionResponse;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.service.AiExplainService;
import com.fita.vnua.quiz.model.dto.response.LearningRoadmapResponse;
import com.fita.vnua.quiz.service.AiRoadmapService;
import com.fita.vnua.quiz.model.dto.request.AnalyzeExamResultRequest;
import com.fita.vnua.quiz.model.dto.response.ExamAnalysisResponse;
import com.fita.vnua.quiz.service.AiExamAnalysisService;
import com.fita.vnua.quiz.model.dto.ai.GenerateQuestionsResponse;
import com.fita.vnua.quiz.model.enums.QuestionDifficulty;
import com.fita.vnua.quiz.service.AiQuestionGeneratorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

@RestController
@RequiredArgsConstructor
@RequestMapping("/api/v1/ai")
@Tag(name = "AI Assistant API", description = "API cho các tính năng trợ lý AI học tập")
public class AiController {

    private final AiExplainService aiExplainService;
    private final AiRoadmapService aiRoadmapService;
    private final AiExamAnalysisService aiExamAnalysisService;
    private final AiQuestionGeneratorService aiQuestionGeneratorService;

    @PostMapping(value = "/generate-questions-from-file", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @PreAuthorize("hasAnyRole('ADMIN', 'MOD')")
    @Operation(summary = "Tự động sinh câu hỏi trắc nghiệm từ tài liệu (PDF, DOCX, TXT) bằng AI")
    public ResponseEntity<ApiResponse<GenerateQuestionsResponse>> generateQuestionsFromFile(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "chapterId", required = false) Long chapterId,
            @RequestParam(value = "numberOfQuestions", required = false, defaultValue = "5") Integer numberOfQuestions,
            @RequestParam(value = "difficulty", required = false) QuestionDifficulty difficulty,
            @RequestParam(value = "saveToDatabase", required = false, defaultValue = "false") Boolean saveToDatabase,
            @AuthenticationPrincipal User currentUser
    ) {
        GenerateQuestionsResponse response = aiQuestionGeneratorService.generateQuestionsFromFile(
                file, chapterId, numberOfQuestions, difficulty, saveToDatabase, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Sinh câu hỏi từ tài liệu thành công", response));
    }

    @PostMapping("/explain-question")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Yêu cầu AI giải thích chi tiết câu hỏi trắc nghiệm")
    public ResponseEntity<ApiResponse<ExplainQuestionResponse>> explainQuestion(
            @Valid @RequestBody ExplainQuestionRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        ExplainQuestionResponse response = aiExplainService.explainQuestion(request, currentUser);
        return ResponseEntity.ok(ApiResponse.success("Lấy giải thích từ AI thành công", response));
    }

    @PostMapping(value = "/explain-question/stream", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Stream giải thích câu hỏi trắc nghiệm từ AI qua SSE")
    public SseEmitter streamExplainQuestion(
            @Valid @RequestBody ExplainQuestionRequest request,
            @AuthenticationPrincipal User currentUser,
            HttpServletResponse response
    ) {
        response.setHeader(HttpHeaders.CACHE_CONTROL, "no-cache");
        response.setHeader("X-Accel-Buffering", "no");
        return aiExplainService.streamExplainQuestion(request, currentUser);
    }

    @GetMapping("/roadmap")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Lấy lộ trình học tập cá nhân hóa do AI phân tích")
    public ResponseEntity<ApiResponse<LearningRoadmapResponse>> getPersonalizedRoadmap(
            @RequestParam(defaultValue = "false") boolean refresh,
            @AuthenticationPrincipal User currentUser
    ) {
        LearningRoadmapResponse roadmap = aiRoadmapService.getPersonalizedRoadmap(currentUser, refresh);
        return ResponseEntity.ok(ApiResponse.success("Lấy lộ trình học tập thành công", roadmap));
    }

    @PostMapping("/analyze-exam-result")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Yêu cầu AI phân tích sâu kết quả bài thi theo chương và độ khó")
    public ResponseEntity<ApiResponse<ExamAnalysisResponse>> analyzeExamResult(
            @Valid @RequestBody AnalyzeExamResultRequest request,
            @AuthenticationPrincipal User currentUser
    ) {
        ExamAnalysisResponse response = aiExamAnalysisService.analyzeExamResult(request.getUserExamId(), currentUser);
        return ResponseEntity.ok(ApiResponse.success("Phân tích kết quả bài thi thành công", response));
    }
}


