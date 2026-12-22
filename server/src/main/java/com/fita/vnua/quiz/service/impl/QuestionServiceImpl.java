package com.fita.vnua.quiz.service.impl;

import com.fita.vnua.quiz.model.enums.QuestionType;

import com.fita.vnua.quiz.model.enums.QuestionDifficulty;

import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.model.dto.AnswerDto;
import com.fita.vnua.quiz.model.dto.QuestionDto;
import com.fita.vnua.quiz.model.dto.response.ImportPreviewResponse;
import com.fita.vnua.quiz.model.dto.result.OperationResult;
import com.fita.vnua.quiz.model.entity.Answer;
import com.fita.vnua.quiz.model.entity.Chapter;
import com.fita.vnua.quiz.model.entity.Question;
import com.fita.vnua.quiz.repository.AnswerRepository;
import com.fita.vnua.quiz.repository.AuditLogRepository;
import com.fita.vnua.quiz.repository.ChapterRepository;
import com.fita.vnua.quiz.repository.ExamQuestionRepository;
import com.fita.vnua.quiz.repository.QuestionRepository;
import com.fita.vnua.quiz.repository.UserExamQuestionRepository;
import com.fita.vnua.quiz.service.QuestionService;
import com.fita.vnua.quiz.service.SoftDeleteService;
import com.fita.vnua.quiz.service.mapper.QuestionMapper;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.context.annotation.Lazy;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class QuestionServiceImpl implements QuestionService {
    private static final int MIN_ANSWERS = 2;
    private static final int MAX_ANSWERS = 8;
    private final QuestionRepository questionRepository;
    private final AnswerRepository answerRepository;
    private final ChapterRepository chapterRepository;
    private final QuestionImportService questionImportService;
    private final QuestionMapper questionMapper;
    private final SoftDeleteService softDeleteService;
    private final AuditLogRepository auditLogRepository;
    private final ExamQuestionRepository examQuestionRepository;
    private final UserExamQuestionRepository userExamQuestionRepository;
    private final QuestionDetailLoader questionDetailLoader;
    private final QuestionPracticeService questionPracticeService;

    @Autowired(required = false)
    @Lazy
    private QuestionService selfProxy;

    @Override
    public Optional<QuestionDto> getQuestionById(Long questionId) {
        return questionRepository.findByQuestionIdAndDeletedFalse(questionId)
                .map(question -> questionMapper.toDto(question));
    }

    @Override
    public List<QuestionDto> getQuestionsByChapterId(Long chapterId) {
        return questionRepository.findByChapter(chapterId).stream().map(question -> questionMapper.toDto(question)).toList();
    }

    @Override
    @Transactional(readOnly = true)
    @Cacheable(
            value = "practiceQuestions",
            key = "#chapterId + ':' + (#limit == null ? 'default' : #limit) + ':' + (#difficulty == null ? 'ALL' : #difficulty)",
            condition = "#mode == null || !#mode.equalsIgnoreCase('wrong')"
    )
    public List<QuestionDto> getPracticeQuestionsByChapter(Long chapterId, Integer limit, String difficulty, String mode, UUID userId) {
        return questionPracticeService.getPracticeQuestionsByChapter(chapterId, limit, difficulty, mode, userId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuestionDto> getPracticeQuestionsByChapter(Long chapterId, Integer limit, String difficulty, String mode, UUID userId, boolean includeCorrectAnswers) {
        QuestionService target = selfProxy != null ? selfProxy : this;
        return applyCorrectAnswerVisibility(
                target.getPracticeQuestionsByChapter(chapterId, limit, difficulty, mode, userId),
                includeCorrectAnswers
        );
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuestionDto> getSmartWrongPracticeQuestions(Long subjectId, Long chapterId, Integer limit, String difficulty, String strategy, UUID userId) {
        return questionPracticeService.getSmartWrongPracticeQuestions(subjectId, chapterId, limit, difficulty, strategy, userId);
    }

    @Override
    @Transactional(readOnly = true)
    public List<QuestionDto> getSmartWrongPracticeQuestions(Long subjectId, Long chapterId, Integer limit, String difficulty, String strategy, UUID userId, boolean includeCorrectAnswers) {
        return applyCorrectAnswerVisibility(
                getSmartWrongPracticeQuestions(subjectId, chapterId, limit, difficulty, strategy, userId),
                includeCorrectAnswers
        );
    }

    @Override
    @Transactional(readOnly = true)
    public long countSmartWrongPracticeQuestions(Long subjectId, Long chapterId, String difficulty, UUID userId) {
        return questionPracticeService.countSmartWrongPracticeQuestions(subjectId, chapterId, difficulty, userId);
    }

    @Override
    @Transactional(readOnly = true)
    public long countPracticeQuestions(Long subjectId, Long chapterId, String difficulty) {
        return questionPracticeService.countPracticeQuestions(subjectId, chapterId, difficulty);
    }

    @Override
    public List<QuestionDto> getAllQuestion() {
        return questionRepository.findByDeletedFalse().stream().map(question -> questionMapper.toDto(question)).toList();
    }

    @Override
    public List<QuestionDto> getDeletedQuestions() {
        return questionRepository.findByDeletedTrue().stream().map(question -> questionMapper.toDto(question)).toList();
    }

    @Override
    public List<QuestionDto> searchQuestions(String keyword) {
        if (keyword == null || keyword.trim().isEmpty()) {
            return getAllQuestion();
        }
        return questionRepository.findByContentContainingIgnoreCase(keyword.trim()).stream()
                .map(question -> questionMapper.toDto(question))
                .toList();
    }

    @Override
    public List<QuestionDto> getQuestionsBySubject(Long subjectId) {
        return questionRepository.findQuestionsBySubjectId(subjectId).stream().map(question -> questionMapper.toDto(question)).toList();
    }

    @Override
    public List<QuestionDto> getQuestionsBySubjectAndNumber(Long subjectId, int number) {
        List<Question> questions = questionDetailLoader.loadInSameOrder(questionRepository.findRandomQuestionsBySubject(subjectId, number));

        // Chuyển đổi từ Entity sang DTO
        return questions.stream()
                .map(question -> questionMapper.toDto(question))
                .toList();
    }

    @Override
    public List<QuestionDto> getQuestionsBySubjectAndDifficulty(Long subjectId, int number, String difficulty) {
        // Lấy câu hỏi từ repository
        List<Question> questions = questionDetailLoader.loadInSameOrder(
                questionRepository.findQuestionsBySubjectAndDifficulty(subjectId, difficulty, number)
        );

        // Chuyển đổi từ Entity sang DTO
        return questions.stream()
                .map(question -> questionMapper.toDto(question))
                .collect(Collectors.toList());
    }

    @Override
    public List<QuestionDto> getQuestionsByChapter(Long chapterId, int number) {
        // Lấy câu hỏi từ repository
        List<Question> questions = questionDetailLoader.loadInSameOrder(questionRepository.findQuestionsByChapter(chapterId, number));

        // Chuyển đổi từ Entity sang DTO
        return questions.stream()
                .map(question -> questionMapper.toDto(question))
                .collect(Collectors.toList());
    }

    @Override
    public List<QuestionDto> getQuestionsByExamId(Long examId) {
        List<Question> questions = questionRepository.findQuestionsByExamId(examId);

        return questions.stream()
                .map(question -> questionMapper.toDto(question))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    @CacheEvict(value = "practiceQuestions", allEntries = true)
    public void importQuestionsFromExcel(MultipartFile file, Long categoryId, Long subjectId, Long chapterId) throws IOException {
        validateImportTarget(subjectId, chapterId);
        questionImportService.importQuestions(file, chapterId);
    }

    @Override
    public List<QuestionDto> filterQuestions(String keyword, Long subjectId, Long chapterId, String difficulty, Boolean deleted, Boolean examEnabled, Boolean practiceEnabled, UUID creatorId) {
        String normalizedKeyword = keyword == null || keyword.trim().isEmpty() ? null : keyword.trim();
        QuestionDifficulty normalizedDifficulty = difficulty == null || difficulty.isBlank()
                ? null
                : questionMapper.parseDifficulty(difficulty);
        List<Question> questions = questionRepository.filterQuestions(normalizedKeyword, subjectId, chapterId, normalizedDifficulty, deleted, examEnabled, practiceEnabled);
        if (creatorId != null) {
            var createdQuestionIds = auditLogRepository.findByEntityTypeAndActionAndActorId("QUESTION", "CREATE", creatorId).stream()
                    .map(log -> {
                        try {
                            return Long.valueOf(log.getEntityId());
                        } catch (NumberFormatException ignored) {
                            return null;
                        }
                    })
                    .filter(java.util.Objects::nonNull)
                    .collect(Collectors.toSet());
            questions = questions.stream()
                    .filter(question -> createdQuestionIds.contains(question.getQuestionId()))
                    .toList();
        }
        return questions.stream()
                .map(question -> questionMapper.toDto(question))
                .toList();
    }

    @Override
    public Page<QuestionDto> filterQuestionsPage(String keyword, Long subjectId, Long chapterId, String difficulty, Boolean deleted, Boolean examEnabled, Boolean practiceEnabled, UUID creatorId, String usageFilter, Long excludeExamId, Boolean excludeUsedInSubject, Pageable pageable) {
        String normalizedKeyword = keyword == null || keyword.trim().isEmpty() ? null : keyword.trim();
        QuestionDifficulty normalizedDifficulty = difficulty == null || difficulty.isBlank()
                ? null
                : questionMapper.parseDifficulty(difficulty);
        List<Long> creatorQuestionIds = List.of(-1L);
        boolean creatorFilterEnabled = creatorId != null;
        if (creatorFilterEnabled) {
            creatorQuestionIds = findCreatedQuestionIds(creatorId);
            if (creatorQuestionIds.isEmpty()) {
                return new PageImpl<>(List.of(), pageable, 0);
            }
        }
        Page<Long> questionIdPage = questionRepository.filterQuestionIds(
                normalizedKeyword,
                subjectId,
                chapterId,
                normalizedDifficulty,
                deleted,
                examEnabled,
                practiceEnabled,
                creatorFilterEnabled,
                creatorQuestionIds,
                normalizeUsageFilter(usageFilter),
                excludeExamId,
                Boolean.TRUE.equals(excludeUsedInSubject),
                pageable
        );
        List<Long> questionIds = questionIdPage.getContent();
        if (questionIds.isEmpty()) {
            return new PageImpl<>(List.of(), pageable, questionIdPage.getTotalElements());
        }

        Map<Long, Integer> orderById = new HashMap<>();
        for (int index = 0; index < questionIds.size(); index++) {
            orderById.put(questionIds.get(index), index);
        }
        List<QuestionDto> content = questionRepository.findWithDetailsByQuestionIds(questionIds).stream()
                .sorted(Comparator.comparingInt(question -> orderById.getOrDefault(question.getQuestionId(), Integer.MAX_VALUE)))
                .map(question -> questionMapper.toDto(question))
                .toList();
        return new PageImpl<>(content, pageable, questionIdPage.getTotalElements());
    }

    @Override
    public Page<QuestionDto> filterQuestionsPage(
            String keyword,
            Long subjectId,
            Long chapterId,
            String difficulty,
            Boolean deleted,
            Boolean examEnabled,
            Boolean practiceEnabled,
            UUID creatorId,
            String usageFilter,
            Long excludeExamId,
            Boolean excludeUsedInSubject,
            int page,
            int size,
            String sortBy,
            String sortDir
    ) {
        Pageable pageable = PageRequest.of(
                Math.max(page, 0),
                Math.min(Math.max(size, 1), 100),
                resolveQuestionSort(sortBy, sortDir)
        );
        return filterQuestionsPage(
                keyword,
                subjectId,
                chapterId,
                difficulty,
                deleted,
                examEnabled,
                practiceEnabled,
                creatorId,
                usageFilter,
                excludeExamId,
                excludeUsedInSubject,
                pageable
        );
    }

    private List<QuestionDto> applyCorrectAnswerVisibility(List<QuestionDto> questions, boolean includeCorrectAnswers) {
        if (includeCorrectAnswers || questions == null) {
            return questions;
        }
        questions.forEach(this::stripCorrectAnswer);
        return questions;
    }

    private void stripCorrectAnswer(QuestionDto question) {
        if (question.getAnswers() == null) {
            return;
        }
        question.getAnswers().forEach(answer -> answer.setIsCorrect(null));
    }

    private Sort resolveQuestionSort(String sortBy, String sortDir) {
        String property = switch (sortBy == null ? "" : sortBy) {
            case "content" -> "content";
            case "difficulty" -> "difficulty";
            case "chapterName", "chapterId" -> "chapter.chapterId";
            case "deletedAt" -> "deletedAt";
            default -> "questionId";
        };
        Sort.Direction direction = "ascend".equalsIgnoreCase(sortDir) || "asc".equalsIgnoreCase(sortDir)
                ? Sort.Direction.ASC
                : Sort.Direction.DESC;
        return Sort.by(direction, property);
    }

    private List<Long> findCreatedQuestionIds(UUID creatorId) {
        return auditLogRepository.findByEntityTypeAndActionAndActorId("QUESTION", "CREATE", creatorId).stream()
                .map(log -> {
                    try {
                        return Long.valueOf(log.getEntityId());
                    } catch (NumberFormatException ignored) {
                        return null;
                    }
                })
                .filter(java.util.Objects::nonNull)
                .toList();
    }

    private String normalizeUsageFilter(String usageFilter) {
        if ("used".equalsIgnoreCase(usageFilter)) {
            return "used";
        }
        if ("unused".equalsIgnoreCase(usageFilter)) {
            return "unused";
        }
        return "all";
    }

    @Override
    public ImportPreviewResponse previewImportQuestions(MultipartFile file, Long categoryId, Long subjectId, Long chapterId) throws IOException {
        validateImportTarget(subjectId, chapterId);
        return questionImportService.previewImport(file);
    }

    private void validateImportTarget(Long subjectId, Long chapterId) {
        Long chapterSubjectId = chapterRepository.findSubjectIdByChapterId(chapterId)
                .orElseThrow(() -> new CustomApiException("Không tìm thấy chương", HttpStatus.NOT_FOUND));
        Chapter chapter = chapterRepository.findById(chapterId)
                .orElseThrow(() -> new CustomApiException("Không tìm thấy chương", HttpStatus.NOT_FOUND));
        if (Boolean.TRUE.equals(chapter.getDeleted())) {
            throw new CustomApiException("Không tìm thấy chương", HttpStatus.NOT_FOUND);
        }
        if (!chapterSubjectId.equals(subjectId)) {
            throw new CustomApiException("Bạn không có quyền thao tác với câu hỏi này", HttpStatus.FORBIDDEN);
        }
    }

    @Override
    @Transactional
    @CacheEvict(value = {"publicCategories", "publicSubjectsByCategory", "publicSubjectDetail", "publicChaptersBySubject", "publicExamsBySubject", "publicExamDetail", "practiceQuestions"}, allEntries = true)
    public QuestionDto create(QuestionDto questionDto) {
        Chapter chapter = chapterRepository.findById(questionDto.getChapterId())
                .orElseThrow(() -> new CustomApiException("Không tìm thấy chương", HttpStatus.NOT_FOUND));
        if (Boolean.TRUE.equals(chapter.getDeleted())) {
            throw new CustomApiException("Không tìm thấy chương", HttpStatus.NOT_FOUND);
        }
        validateCorrectAnswers(questionDto);

        Question question = questionMapper.toEntity(questionDto, chapter);
        question = questionRepository.save(question);

        return questionMapper.toDto(question);
    }

    @Override
    @Transactional
    @CacheEvict(value = {"publicCategories", "publicSubjectsByCategory", "publicSubjectDetail", "publicChaptersBySubject", "publicExamsBySubject", "publicExamDetail", "practiceQuestions"}, allEntries = true)
    public QuestionDto update(Long questionId, QuestionDto questionDto) {
        // Tìm câu hỏi hiện tại
        var existingQuestion = questionRepository.findByQuestionIdAndDeletedFalse(questionId)
                .orElseThrow(() -> new CustomApiException("Không tìm thấy câu hỏi", HttpStatus.NOT_FOUND));

        if (userExamQuestionRepository.existsSnapshotByQuestionIdAndStatuses(questionId, List.of("IN_PROGRESS", "SUBMITTED"))) {
            if (hasLockedQuestionChanges(existingQuestion, questionDto)) {
                throw new CustomApiException("Cau hoi da co trong ket qua thi, khong the sua noi dung hoac dap an. Hay tao cau hoi moi va thay trong de.", HttpStatus.BAD_REQUEST);
            }
            updateAvailabilityFlags(existingQuestion, questionDto);
            return questionMapper.toDto(questionRepository.save(existingQuestion));
        }

        if (examQuestionRepository.existsByQuestionQuestionIdAndExamDeletedFalse(questionId)
                && hasLockedQuestionChanges(existingQuestion, questionDto)) {
            throw new CustomApiException("Cau hoi dang nam trong de thi, khong the sua noi dung hoac dap an. Hay tao cau hoi moi va thay trong de.", HttpStatus.BAD_REQUEST);
        }

        questionMapper.updateEntity(existingQuestion, questionDto);

        // Cập nhật danh sách câu trả lời
        if (questionDto.getAnswers() != null) {
            validateCorrectAnswers(questionDto);
            // Xóa các câu trả lời cũ
            answerRepository.deleteAll(existingQuestion.getAnswers());
            existingQuestion.getAnswers().clear();

            existingQuestion.getAnswers().addAll(questionMapper.toAnswers(questionDto.getAnswers(), existingQuestion));
        }
        // Lưu câu hỏi đã cập nhật
        Question question = questionRepository.save(existingQuestion);

        // Trả về phản hồi
        return questionMapper.toDto(question);
    }

    private boolean hasLockedQuestionChanges(Question existingQuestion, QuestionDto questionDto) {
        if (!Objects.equals(existingQuestion.getContent(), questionDto.getContent())) {
            return true;
        }
        if (!Objects.equals(existingQuestion.getImageUrl(), questionDto.getImageUrl())) {
            return true;
        }
        if (!Objects.equals(existingQuestion.getDifficulty(), questionMapper.parseDifficulty(questionDto.getDifficulty()))) {
            return true;
        }
        QuestionType incomingType = questionMapper.parseQuestionType(questionDto.getQuestionType());
        QuestionType existingType = existingQuestion.getQuestionType() == null
                ? QuestionType.SINGLE_CHOICE
                : existingQuestion.getQuestionType();
        if (!Objects.equals(existingType, incomingType)) {
            return true;
        }
        if (questionDto.getAnswers() == null) {
            return false;
        }
        List<Answer> existingAnswers = existingQuestion.getAnswers() != null ? existingQuestion.getAnswers() : Collections.emptyList();
        if (existingAnswers.size() != questionDto.getAnswers().size()) {
            return true;
        }
        Map<Long, AnswerDto> incomingAnswers = questionDto.getAnswers().stream()
                .filter(answer -> answer.getOptionId() != null)
                .collect(Collectors.toMap(AnswerDto::getOptionId, answer -> answer));
        if (incomingAnswers.size() != existingAnswers.size()) {
            return true;
        }
        return existingAnswers.stream().anyMatch(answer -> {
            AnswerDto incoming = incomingAnswers.get(answer.getOptionId());
            return incoming == null
                    || !Objects.equals(answer.getContent(), incoming.getContent())
                    || !Objects.equals(Boolean.TRUE.equals(answer.getIsCorrect()), Boolean.TRUE.equals(incoming.getIsCorrect()));
        });
    }

    private void updateAvailabilityFlags(Question question, QuestionDto questionDto) {
        if (questionDto.getExamEnabled() != null) {
            question.setExamEnabled(questionDto.getExamEnabled());
        }
        if (questionDto.getPracticeEnabled() != null) {
            question.setPracticeEnabled(questionDto.getPracticeEnabled());
        }
    }

    private void validateCorrectAnswers(QuestionDto questionDto) {
        List<AnswerDto> answers = questionDto.getAnswers();
        if (answers == null || answers.isEmpty()) {
            throw new CustomApiException("Vui lòng nhập danh sách đáp án", HttpStatus.BAD_REQUEST);
        }
        if (answers.size() < MIN_ANSWERS || answers.size() > MAX_ANSWERS) {
            throw new CustomApiException("Câu hỏi cần có từ 2 đến 8 đáp án", HttpStatus.BAD_REQUEST);
        }
        for (int index = 0; index < answers.size(); index++) {
            AnswerDto answer = answers.get(index);
            if (answer == null || answer.getContent() == null || answer.getContent().trim().isEmpty()) {
                throw new CustomApiException("Đáp án " + (char) ('A' + index) + " không được để trống", HttpStatus.BAD_REQUEST);
            }
        }

        long correctAnswerCount = answers.stream()
                .filter(answer -> Boolean.TRUE.equals(answer.getIsCorrect()))
                .count();
        QuestionType questionType = questionMapper.parseQuestionType(questionDto.getQuestionType());

        if (questionType == QuestionType.SINGLE_CHOICE && correctAnswerCount != 1) {
            throw new CustomApiException("Câu hỏi chọn một phải có đúng 1 đáp án đúng", HttpStatus.BAD_REQUEST);
        }
        if (questionType == QuestionType.MULTIPLE_CHOICE && correctAnswerCount < 2) {
            throw new CustomApiException("Câu hỏi chọn nhiều phải có ít nhất 2 đáp án đúng", HttpStatus.BAD_REQUEST);
        }
    }

    @Override
    @Transactional
    @CacheEvict(value = {"publicCategories", "publicSubjectsByCategory", "publicSubjectDetail", "publicChaptersBySubject", "publicExamsBySubject", "publicExamDetail", "practiceQuestions"}, allEntries = true)
    public OperationResult delete(Long questionId) {
        if (examQuestionRepository.existsByQuestionQuestionIdAndExamDeletedFalse(questionId)) {
            throw new CustomApiException("Cau hoi dang nam trong de thi. Vui long go cau hoi khoi de truoc khi xoa.", HttpStatus.BAD_REQUEST);
        }

        softDeleteService.deleteQuestion(questionId, null);

        return OperationResult.builder()
                .responseMessage("Xóa câu hỏi thành công")
                .responseCode("200 OK").build();
    }

    @Override
    @Transactional
    @CacheEvict(value = {"publicCategories", "publicSubjectsByCategory", "publicSubjectDetail", "publicChaptersBySubject", "publicExamsBySubject", "publicExamDetail", "practiceQuestions"}, allEntries = true)
    public QuestionDto restore(Long questionId) {
        softDeleteService.restoreQuestion(questionId);
        Question restoredQuestion = questionDetailLoader.loadByIdsInSameOrder(List.of(questionId)).stream()
                .findFirst()
                .orElseThrow(() -> new CustomApiException("Không tìm thấy câu hỏi", HttpStatus.NOT_FOUND));
        return questionMapper.toDto(restoredQuestion);
    }

    @Override
    public Map<String, Object> totalQuestionBySubject(Long subjectId) {
        List<Chapter> chapters = chapterRepository.findBySubject(subjectId);
        int totalQuestion = 0, totalMedium = 0, totalEasy = 0, totalHard = 0;
        Map<Long, Map<String, Object>> totalQuestionByChapter = new HashMap<>();

        for (Chapter chapter : chapters) {
            Map<String, Object> chapterDetails = new HashMap<>();
            chapterDetails.put("chapterName", chapter.getName());
            chapterDetails.put("totalQuestions", 0);
            chapterDetails.put("medium", 0);
            chapterDetails.put("easy", 0);
            chapterDetails.put("hard", 0);
            totalQuestionByChapter.put(chapter.getChapterId(), chapterDetails);
        }

        List<Object[]> counts = questionRepository.countQuestionsBySubjectGroupedByChapterAndDifficulty(subjectId);

        for (Object[] row : counts) {
            Long chapterId = (Long) row[0];
            QuestionDifficulty difficulty = (QuestionDifficulty) row[1];
            int count = ((Long) row[2]).intValue();

            Map<String, Object> chapterDetails = totalQuestionByChapter.get(chapterId);
            if (chapterDetails != null) {
                int chapterTotal = (int) chapterDetails.get("totalQuestions") + count;
                chapterDetails.put("totalQuestions", chapterTotal);

                if (difficulty == QuestionDifficulty.MEDIUM) {
                    chapterDetails.put("medium", count);
                    totalMedium += count;
                } else if (difficulty == QuestionDifficulty.EASY) {
                    chapterDetails.put("easy", count);
                    totalEasy += count;
                } else if (difficulty == QuestionDifficulty.HARD) {
                    chapterDetails.put("hard", count);
                    totalHard += count;
                }
                totalQuestion += count;
            }
        }

        return Map.of(
                "totalQuestion", totalQuestion,
                "totalMedium", totalMedium,
                "totalEasy", totalEasy,
                "totalHard", totalHard,
                "totalQuestionByChapter", totalQuestionByChapter
        );
    }
}
