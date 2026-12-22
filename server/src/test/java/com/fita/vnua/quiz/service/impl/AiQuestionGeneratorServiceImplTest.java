package com.fita.vnua.quiz.service.impl;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.model.dto.ai.GenerateQuestionsResponse;
import com.fita.vnua.quiz.model.entity.Chapter;
import com.fita.vnua.quiz.model.entity.Question;
import com.fita.vnua.quiz.model.entity.Subject;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.model.enums.QuestionDifficulty;
import com.fita.vnua.quiz.model.enums.UserRole;
import com.fita.vnua.quiz.repository.ChapterRepository;
import com.fita.vnua.quiz.repository.QuestionRepository;
import com.fita.vnua.quiz.service.AdminCapabilityService;
import com.fita.vnua.quiz.service.ai.AiClient;
import com.fita.vnua.quiz.service.ai.AiClientRouter;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.cache.CacheManager;
import org.springframework.http.HttpStatus;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.transaction.TransactionStatus;
import org.springframework.transaction.support.TransactionCallback;
import org.springframework.transaction.support.TransactionTemplate;

import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.anyString;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AiQuestionGeneratorServiceImplTest {

    @Mock
    private AiClientRouter aiClientRouter;

    @Mock
    private ChapterRepository chapterRepository;

    @Mock
    private QuestionRepository questionRepository;

    @Mock
    private AdminCapabilityService adminCapabilityService;

    @Mock
    private TransactionTemplate transactionTemplate;

    @Mock
    private CacheManager cacheManager;

    @Mock
    private AiClient aiClient;

    private AiQuestionGeneratorServiceImpl generatorService;
    private User adminUser;
    private Chapter chapter;

    @BeforeEach
    void setUp() {
        generatorService = new AiQuestionGeneratorServiceImpl(
                aiClientRouter,
                chapterRepository,
                questionRepository,
                adminCapabilityService,
                transactionTemplate,
                cacheManager,
                new ObjectMapper()
        );

        adminUser = new User();
        adminUser.setUserId(UUID.randomUUID());
        adminUser.setRole(UserRole.ADMIN);

        Subject subject = new Subject();
        subject.setSubjectId(4L);
        subject.setName("Cơ sở dữ liệu");
        subject.setDeleted(false);

        chapter = new Chapter();
        chapter.setChapterId(10L);
        chapter.setName("Chương 1: Tổng quan CSDL");
        chapter.setSubject(subject);
        chapter.setDeleted(false);
    }

    @Test
    void generateQuestionsFromFile_LoadsChapterWithSubjectEagerlyAndParsesQuestions() {
        when(chapterRepository.findByIdWithSubject(10L)).thenReturn(Optional.of(chapter));
        when(aiClientRouter.getActiveClient()).thenReturn(aiClient);
        when(aiClient.getProviderName()).thenReturn("gemini");
        when(aiClient.generateExplanation(anyString(), anyString())).thenReturn("""
                {
                  "relevant": true,
                  "reason": "",
                  "questions": [
                    {
                      "content": "Hệ quản trị cơ sở dữ liệu (DBMS) là gì?",
                      "difficulty": "EASY",
                      "explanation": "DBMS là phần mềm quản lý và khai thác CSDL.",
                      "answers": [
                        { "content": "Phần mềm quản lý CSDL", "isCorrect": true },
                        { "content": "Phần cứng mạng", "isCorrect": false },
                        { "content": "Trình duyệt web", "isCorrect": false },
                        { "content": "Hệ điều hành di động", "isCorrect": false }
                      ]
                    }
                  ]
                }
                """);

        MockMultipartFile file = new MockMultipartFile(
                "file",
                "csdl-chuong1.txt",
                "text/plain",
                "Tài liệu bài giảng môn Cơ sở dữ liệu Chương 1 giới thiệu về hệ quản trị cơ sở dữ liệu DBMS.".getBytes(StandardCharsets.UTF_8)
        );

        GenerateQuestionsResponse response = generatorService.generateQuestionsFromFile(
                file, 10L, 1, QuestionDifficulty.EASY, false, adminUser
        );

        assertThat(response.getTotalGenerated()).isEqualTo(1);
        assertThat(response.getTotalSaved()).isEqualTo(0);
        assertThat(response.getChapterId()).isEqualTo(10L);
        assertThat(response.getQuestions()).hasSize(1);
        assertThat(response.getQuestions().get(0).getContent()).contains("DBMS");

        verify(chapterRepository).findByIdWithSubject(10L);
        verify(chapterRepository, never()).findById(any());
    }

    @Test
    void generateQuestionsFromText_WhenSaveToDatabaseTrue_PersistsQuestionsInTransaction() {
        when(chapterRepository.findByIdWithSubject(10L)).thenReturn(Optional.of(chapter));
        when(aiClientRouter.getActiveClient()).thenReturn(aiClient);
        when(aiClient.getProviderName()).thenReturn("gemini");
        when(aiClient.generateExplanation(anyString(), anyString())).thenReturn("""
                {
                  "relevant": true,
                  "reason": "",
                  "questions": [
                    {
                      "content": "Khóa chính (Primary Key) có đặc điểm gì?",
                      "difficulty": "MEDIUM",
                      "explanation": "Khóa chính định danh duy nhất và không được NULL.",
                      "answers": [
                        { "content": "Duy nhất và không NULL", "isCorrect": true },
                        { "content": "Được phép trùng lặp", "isCorrect": false },
                        { "content": "Luôn là kiểu chuỗi", "isCorrect": false },
                        { "content": "Có thể chứa nhiều NULL", "isCorrect": false }
                      ]
                    }
                  ]
                }
                """);

        when(transactionTemplate.execute(any())).thenAnswer(invocation -> {
            TransactionCallback<List<Question>> callback = invocation.getArgument(0);
            return callback.doInTransaction(mock(TransactionStatus.class));
        });
        when(questionRepository.saveAll(any())).thenAnswer(invocation -> {
            List<Question> toSave = invocation.getArgument(0);
            toSave.get(0).setQuestionId(999L);
            return toSave;
        });

        GenerateQuestionsResponse response = generatorService.generateQuestionsFromText(
                "Nội dung bài giảng chi tiết về khóa chính Primary Key trong mô hình cơ sở dữ liệu quan hệ.",
                "pk.txt",
                10L,
                1,
                QuestionDifficulty.MEDIUM,
                true,
                adminUser
        );

        assertThat(response.getTotalSaved()).isEqualTo(1);
        assertThat(response.getQuestions().get(0).getSavedQuestionId()).isEqualTo(999L);
    }

    @Test
    void generateQuestionsFromText_WhenChapterDeleted_ThrowsNotFound() {
        chapter.setDeleted(true);
        when(chapterRepository.findByIdWithSubject(10L)).thenReturn(Optional.of(chapter));

        assertThatThrownBy(() -> generatorService.generateQuestionsFromText(
                "Nội dung tài liệu hợp lệ có độ dài lớn hơn ba mươi ký tự để kiểm tra.",
                "doc.txt",
                10L,
                5,
                QuestionDifficulty.EASY,
                false,
                adminUser
        ))
                .isInstanceOf(CustomApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.NOT_FOUND);
    }
}
