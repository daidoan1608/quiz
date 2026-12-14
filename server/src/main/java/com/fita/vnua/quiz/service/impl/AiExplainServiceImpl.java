package com.fita.vnua.quiz.service.impl;

import com.fita.vnua.quiz.configuration.properties.AiProperties;
import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.model.dto.request.ExplainQuestionRequest;
import com.fita.vnua.quiz.model.dto.response.ExplainQuestionResponse;
import com.fita.vnua.quiz.model.entity.Answer;
import com.fita.vnua.quiz.model.entity.Question;
import com.fita.vnua.quiz.model.entity.User;
import com.fita.vnua.quiz.repository.QuestionRepository;
import com.fita.vnua.quiz.security.InMemoryRateLimiter;
import com.fita.vnua.quiz.service.AiExplainService;
import com.fita.vnua.quiz.service.ai.AiClient;
import com.fita.vnua.quiz.service.ai.AiClientRouter;
import jakarta.annotation.PreDestroy;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.*;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.LinkedBlockingQueue;
import java.util.concurrent.ThreadPoolExecutor;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicInteger;

@Slf4j
@Service
@RequiredArgsConstructor
public class AiExplainServiceImpl implements AiExplainService {

    private static final long SSE_TIMEOUT_MS = 90_000L;
    private static final AtomicInteger STREAM_THREAD_SEQ = new AtomicInteger(1);

    private static final int STREAM_CORE_THREADS = 8;
    private static final int STREAM_MAX_THREADS = 32;
    private static final int STREAM_QUEUE_CAPACITY = 64;

    private final ExecutorService streamExecutor = new ThreadPoolExecutor(
            STREAM_CORE_THREADS,
            STREAM_MAX_THREADS,
            60L,
            TimeUnit.SECONDS,
            new LinkedBlockingQueue<>(STREAM_QUEUE_CAPACITY),
            runnable -> {
                Thread thread = new Thread(runnable, "ai-explain-sse-" + STREAM_THREAD_SEQ.getAndIncrement());
                thread.setDaemon(true);
                return thread;
            },
            new ThreadPoolExecutor.AbortPolicy()
    );

    private final QuestionRepository questionRepository;
    private final AiClientRouter aiClientRouter;
    private final AiProperties aiProperties;
    private final InMemoryRateLimiter rateLimiter;
    private final StringRedisTemplate stringRedisTemplate;

    @PreDestroy
    void shutdownStreamExecutor() {
        streamExecutor.shutdown();
    }

    private static final String SYSTEM_PROMPT = """
            Bạn là trợ giảng đại học của Học viện Nông nghiệp Việt Nam (VNUA).
            Nhiệm vụ của bạn là giải thích câu hỏi trắc nghiệm một cách ngắn gọn, súc tích và đi thẳng vào trọng tâm.
            QUY TẮC BẮT BUỘC:
            1. TUYỆT ĐỐI KHÔNG chào hỏi xã giao ở đầu bài (không viết 'Chào các em...', 'Thầy/cô rất vui...').
            2. TUYỆT ĐỐI KHÔNG chúc thi tốt hay chào tạm biệt ở cuối bài.
            3. Đi thẳng trực tiếp vào nội dung phân tích theo đúng cấu trúc yêu cầu, không lan man.
            4. Định dạng Markdown chuẩn: dùng tiêu đề ###, gạch đầu dòng -, in đậm từ khóa quan trọng, công thức LaTeX nếu có.
            """;

    @Override
    public ExplainQuestionResponse explainQuestion(ExplainQuestionRequest request, User currentUser) {
        Question question = loadActiveQuestion(request.getQuestionId());
        enforceRateLimit(currentUser);

        List<Long> selectedIds = normalizeSelectedIds(request.getSelectedAnswerIds());
        String selectionPrefix = buildStudentSelectionPrefix(question, selectedIds);
        String cacheKey = buildCacheKey(question.getQuestionId());

        boolean isRefresh = Boolean.TRUE.equals(request.getRefresh());
        if (!isRefresh) {
            String cachedExplanation = getCachedExplanation(cacheKey);
            if (cachedExplanation != null) {
                log.info("Returning cached AI explanation for questionId={}", question.getQuestionId());
                return ExplainQuestionResponse.builder()
                        .questionId(question.getQuestionId())
                        .explanation(combineExplanation(selectionPrefix, cachedExplanation))
                        .cached(true)
                        .provider("cache")
                        .build();
            }
        }

        AiClient client = aiClientRouter.getActiveClient();
        String userPrompt = buildCanonicalUserPrompt(question);

        log.info("Generating AI explanation for questionId={} using provider={}",
                question.getQuestionId(), client.getProviderName());
        String baseExplanation = client.generateExplanation(SYSTEM_PROMPT, userPrompt);

        saveCachedExplanation(cacheKey, baseExplanation);

        return ExplainQuestionResponse.builder()
                .questionId(question.getQuestionId())
                .explanation(combineExplanation(selectionPrefix, baseExplanation))
                .cached(false)
                .provider(client.getProviderName())
                .build();
    }

    @Override
    public SseEmitter streamExplainQuestion(ExplainQuestionRequest request, User currentUser) {
        Question question = loadActiveQuestion(request.getQuestionId());
        enforceRateLimit(currentUser);

        List<Long> selectedIds = normalizeSelectedIds(request.getSelectedAnswerIds());
        String selectionPrefix = buildStudentSelectionPrefix(question, selectedIds);
        String cacheKey = buildCacheKey(question.getQuestionId());
        boolean isRefresh = Boolean.TRUE.equals(request.getRefresh());

        SseEmitter emitter = new SseEmitter(SSE_TIMEOUT_MS);
        AtomicBoolean emitterClosed = new AtomicBoolean(false);
        emitter.onCompletion(() -> emitterClosed.set(true));
        emitter.onTimeout(() -> {
            emitterClosed.set(true);
            emitter.complete();
        });
        emitter.onError(ex -> emitterClosed.set(true));

        if (!isRefresh) {
            String cachedExplanation = getCachedExplanation(cacheKey);
            if (cachedExplanation != null) {
                log.info("Streaming cached AI explanation for questionId={}", question.getQuestionId());
                String combined = combineExplanation(selectionPrefix, cachedExplanation);
                try {
                    sendEvent(emitter, emitterClosed, "meta", Map.of(
                            "questionId", question.getQuestionId(),
                            "cached", true,
                            "provider", "cache"
                    ));
                    sendEvent(emitter, emitterClosed, "chunk", Map.of("text", combined));
                    sendEvent(emitter, emitterClosed, "done", Map.of(
                            "questionId", question.getQuestionId(),
                            "cached", true,
                            "provider", "cache"
                    ));
                    emitter.complete();
                } catch (Exception e) {
                    log.debug("SSE client disconnected while sending cached explanation: {}", e.getMessage());
                }
                return emitter;
            }
        }

        AiClient client = aiClientRouter.getActiveClient();
        String userPrompt = buildCanonicalUserPrompt(question);
        Long questionId = question.getQuestionId();
        String providerName = client.getProviderName();

        CompletableFuture.runAsync(() -> {
            try {
                log.info("Streaming AI explanation for questionId={} using provider={}", questionId, providerName);
                sendEvent(emitter, emitterClosed, "meta", Map.of(
                        "questionId", questionId,
                        "cached", false,
                        "provider", providerName
                ));

                if (!selectionPrefix.isEmpty()) {
                    sendEvent(emitter, emitterClosed, "chunk", Map.of("text", selectionPrefix));
                }

                String baseExplanation = client.streamExplanation(SYSTEM_PROMPT, userPrompt, chunk -> {
                    if (!emitterClosed.get()) {
                        sendEvent(emitter, emitterClosed, "chunk", Map.of("text", chunk));
                    }
                });

                if (baseExplanation != null && !baseExplanation.isBlank()) {
                    saveCachedExplanation(cacheKey, baseExplanation);
                }

                if (!emitterClosed.get()) {
                    sendEvent(emitter, emitterClosed, "done", Map.of(
                            "questionId", questionId,
                            "cached", false,
                            "provider", providerName
                    ));
                    emitter.complete();
                }
            } catch (Exception e) {
                String message = e instanceof CustomApiException
                        ? e.getMessage()
                        : "Không thể lấy giải thích từ AI vào lúc này. Vui lòng thử lại sau.";
                log.warn("Error during AI SSE stream for questionId={}: {}", questionId, e.getMessage());
                if (!emitterClosed.get()) {
                    try {
                        sendEvent(emitter, emitterClosed, "error", Map.of("message", message));
                        emitter.complete();
                    } catch (Exception ignored) {
                        emitter.completeWithError(e);
                    }
                }
            }
        }, streamExecutor);

        return emitter;
    }

    private void sendEvent(SseEmitter emitter, AtomicBoolean emitterClosed, String eventName, Object data) {
        if (emitterClosed.get()) {
            return;
        }
        try {
            emitter.send(SseEmitter.event()
                    .name(eventName)
                    .data(data, MediaType.APPLICATION_JSON));
        } catch (IOException | IllegalStateException e) {
            emitterClosed.set(true);
            log.debug("SSE emitter closed while sending event {}: {}", eventName, e.getMessage());
        }
    }

    private Question loadActiveQuestion(Long questionId) {
        return questionRepository.findByIdWithDetails(questionId)
                .filter(q -> !Boolean.TRUE.equals(q.getDeleted()))
                .or(() -> questionRepository.findByQuestionIdAndDeletedFalse(questionId))
                .orElseThrow(() -> new CustomApiException(
                        "NOT_FOUND",
                        "Không tìm thấy câu hỏi với ID: " + questionId,
                        HttpStatus.NOT_FOUND));
    }

    private void enforceRateLimit(User currentUser) {
        String userIdentifier = currentUser != null && currentUser.getUserId() != null
                ? currentUser.getUserId().toString()
                : "anonymous";
        String rateLimitKey = "ai-explain:" + userIdentifier;
        if (!rateLimiter.allow(rateLimitKey, aiProperties.getRateLimitMaxAttempts(), aiProperties.getRateLimitWindow())) {
            throw new CustomApiException("RATE_LIMIT_EXCEEDED",
                    String.format("Bạn đã sử dụng hết lượt hỏi AI (%d lượt trong %d phút). Vui lòng đợi một chút rồi thử lại nhé!",
                            aiProperties.getRateLimitMaxAttempts(), aiProperties.getRateLimitWindow().toMinutes()),
                    HttpStatus.TOO_MANY_REQUESTS);
        }
    }

    private List<Long> normalizeSelectedIds(List<Long> selectedAnswerIds) {
        if (selectedAnswerIds == null || selectedAnswerIds.isEmpty()) {
            return Collections.emptyList();
        }
        return selectedAnswerIds.stream().filter(Objects::nonNull).distinct().sorted().toList();
    }

    private String buildCacheKey(Long questionId) {
        return String.format("ai:explain:q:%d", questionId);
    }

    private String getCachedExplanation(String cacheKey) {
        try {
            String cachedExplanation = stringRedisTemplate.opsForValue().get(cacheKey);
            if (cachedExplanation != null && !cachedExplanation.isBlank()) {
                return cachedExplanation;
            }
        } catch (Exception e) {
            log.warn("Redis get cache error: {}", e.getMessage());
        }
        return null;
    }

    private void saveCachedExplanation(String cacheKey, String explanation) {
        try {
            stringRedisTemplate.opsForValue().set(cacheKey, explanation, aiProperties.getCacheTtl());
        } catch (Exception e) {
            log.warn("Redis set cache error: {}", e.getMessage());
        }
    }

    private String combineExplanation(String selectionPrefix, String baseExplanation) {
        if (selectionPrefix == null || selectionPrefix.isEmpty()) {
            return baseExplanation;
        }
        return selectionPrefix + (baseExplanation != null ? baseExplanation : "");
    }

    private String buildStudentSelectionPrefix(Question question, List<Long> selectedIds) {
        if (selectedIds.isEmpty()) {
            return "";
        }
        List<Answer> answers = question.getAnswers() != null ? question.getAnswers() : Collections.emptyList();
        if (answers.isEmpty()) {
            return "";
        }

        List<String> chosenLabels = new ArrayList<>();
        List<String> correctLabels = new ArrayList<>();
        Set<Long> correctIds = new HashSet<>();

        char optionLetter = 'A';
        for (Answer answer : answers) {
            String label = String.valueOf(optionLetter);
            if (Boolean.TRUE.equals(answer.getIsCorrect())) {
                correctLabels.add(label);
                if (answer.getOptionId() != null) {
                    correctIds.add(answer.getOptionId());
                }
            }
            if (answer.getOptionId() != null && selectedIds.contains(answer.getOptionId())) {
                chosenLabels.add(label);
            }
            optionLetter++;
        }

        if (chosenLabels.isEmpty()) {
            return "";
        }

        Set<Long> selectedSet = new HashSet<>(selectedIds);
        boolean isExactCorrect = !correctIds.isEmpty() && selectedSet.equals(correctIds);
        String chosenText = String.join(", ", chosenLabels);
        String correctText = String.join(", ", correctLabels);

        if (isExactCorrect) {
            return String.format("**Lựa chọn của bạn (%s):** Chính xác!\n\n", chosenText);
        }
        return String.format("**Lựa chọn của bạn (%s):** Chưa chính xác — đáp án đúng là **%s**.\n\n",
                chosenText, correctText);
    }

    private String buildCanonicalUserPrompt(Question question) {
        StringBuilder sb = new StringBuilder();

        String subjectName = question.getChapter() != null && question.getChapter().getSubject() != null
                ? question.getChapter().getSubject().getName()
                : "Không xác định";
        String chapterName = question.getChapter() != null
                ? question.getChapter().getName()
                : "Không xác định";

        sb.append("Môn học: ").append(subjectName).append("\n");
        sb.append("Chương/Chủ đề: ").append(chapterName).append("\n\n");
        sb.append("Nội dung câu hỏi:\n").append(question.getContent()).append("\n\n");
        sb.append("Các phương án lựa chọn:\n");

        char optionLetter = 'A';
        List<Answer> answers = question.getAnswers() != null ? question.getAnswers() : Collections.emptyList();

        for (Answer answer : answers) {
            String mark = Boolean.TRUE.equals(answer.getIsCorrect()) ? " [ĐÁP ÁN ĐÚNG]" : "";
            sb.append(String.format("- %c. %s%s\n", optionLetter, answer.getContent(), mark));
            optionLetter++;
        }

        sb.append("""

                Hãy giải thích thật ngắn gọn, đi thẳng vào trọng tâm bản chất theo cấu trúc Markdown sau:
                ### 1. Đáp án đúng
                - Khẳng định đáp án đúng và giải thích lý do cốt lõi trong đúng 1-2 câu ngắn (tối đa 40 từ).

                ### 2. Vì sao các phương án khác sai
                - Mỗi phương án sai chỉ giải thích bằng đúng 1 dòng ngắn gọn (chỉ ra từ khóa sai hoặc lý do loại trừ).

                ### 3. Từ khóa cốt lõi
                - Đúng 1 câu ngắn chứa từ khóa/mẹo mấu chốt để nhận diện đáp án khi gặp lại câu hỏi này.
                """);

        return sb.toString();
    }
}
