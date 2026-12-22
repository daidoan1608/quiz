package com.fita.vnua.quiz.service.ai;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fita.vnua.quiz.configuration.properties.AiProperties;
import com.fita.vnua.quiz.exception.CustomApiException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientResponseException;

import java.io.BufferedReader;
import java.io.InputStream;
import java.io.InputStreamReader;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

@Slf4j
@Component("geminiAiClient")
public class GeminiAiClient implements AiClient {

    private static final Duration CONNECT_TIMEOUT = Duration.ofSeconds(10);
    private static final Duration READ_TIMEOUT = Duration.ofSeconds(90);
    private static final int MAX_TRANSIENT_RETRIES = 2;
    private static final long INITIAL_RETRY_BACKOFF_MS = 1000L;

    private final AiProperties aiProperties;
    private final ObjectMapper objectMapper;
    private final HttpClient httpClient;
    private final RestClient restClient;

    public GeminiAiClient(AiProperties aiProperties, ObjectMapper objectMapper) {
        this.aiProperties = aiProperties;
        this.objectMapper = objectMapper;

        this.httpClient = HttpClient.newBuilder()
                .version(HttpClient.Version.HTTP_2)
                .connectTimeout(CONNECT_TIMEOUT)
                .build();

        JdkClientHttpRequestFactory requestFactory = new JdkClientHttpRequestFactory(this.httpClient);
        requestFactory.setReadTimeout(READ_TIMEOUT);

        this.restClient = RestClient.builder()
                .requestFactory(requestFactory)
                .build();
    }

    @Override
    public String getProviderName() {
        return "gemini";
    }

    @Override
    public boolean isConfigured() {
        return StringUtils.hasText(aiProperties.getGemini().getApiKey());
    }

    @Override
    public String generateExplanation(String systemPrompt, String userPrompt) {
        String apiKey = requireApiKey();
        String url = String.format("%s/models/%s:generateContent?key=%s", resolveBaseUrl(), resolveModel(), apiKey);

        boolean includeThinking = true;
        int attempt = 0;

        while (true) {
            Map<String, Object> requestBody = buildRequestBody(systemPrompt, userPrompt, includeThinking);
            try {
                return executeGenerate(url, requestBody);
            } catch (RestClientResponseException e) {
                int status = e.getStatusCode().value();
                String body = e.getResponseBodyAsString();
                if (includeThinking && shouldRetryWithoutThinkingConfig(status, body, requestBody)) {
                    log.warn("Gemini model {} rejected thinkingConfig, retrying without it.", resolveModel());
                    includeThinking = false;
                    continue;
                }
                if (isTransientStatus(status) && attempt < MAX_TRANSIENT_RETRIES) {
                    attempt++;
                    long delayMs = INITIAL_RETRY_BACKOFF_MS * attempt;
                    log.warn("Gemini API returned transient HTTP {} (attempt {}/{}), retrying in {}ms...",
                            status, attempt, MAX_TRANSIENT_RETRIES, delayMs);
                    sleepBeforeRetry(delayMs);
                    continue;
                }
                throw mapHttpError(status, body);
            } catch (CustomApiException e) {
                throw e;
            } catch (Exception e) {
                log.error("Error calling Gemini API: {}", e.getMessage(), e);
                throw new CustomApiException("AI_SERVICE_ERROR", "Không thể kết nối đến AI service: " + e.getMessage(),
                        HttpStatus.BAD_GATEWAY);
            }
        }
    }

    @Override
    public String streamExplanation(String systemPrompt, String userPrompt, Consumer<String> onChunk) {
        String apiKey = requireApiKey();
        String url = String.format("%s/models/%s:streamGenerateContent?alt=sse&key=%s",
                resolveBaseUrl(), resolveModel(), apiKey);

        Map<String, Object> requestBody = buildRequestBody(systemPrompt, userPrompt, true);
        return executeStream(url, requestBody, systemPrompt, userPrompt, onChunk, true);
    }

    private String executeGenerate(String url, Map<String, Object> requestBody) throws Exception {
        String rawResponse = restClient.post()
                .uri(url)
                .contentType(MediaType.APPLICATION_JSON)
                .body(requestBody)
                .retrieve()
                .body(String.class);

        if (!StringUtils.hasText(rawResponse)) {
            throw new CustomApiException("AI_EMPTY_RESPONSE", "Không nhận được phản hồi từ AI service.",
                    HttpStatus.BAD_GATEWAY);
        }

        String text = extractTextFromResponse(rawResponse);
        if (StringUtils.hasText(text)) {
            return text;
        }

        log.warn("Gemini unexpected response structure: {}", rawResponse);
        throw new CustomApiException("AI_PARSE_ERROR", "Định dạng phản hồi AI không đúng kỳ vọng.",
                HttpStatus.BAD_GATEWAY);
    }

    private String executeStream(
            String url,
            Map<String, Object> requestBody,
            String systemPrompt,
            String userPrompt,
            Consumer<String> onChunk,
            boolean allowRetryWithoutThinking
    ) {
        try {
            String jsonBody = objectMapper.writeValueAsString(requestBody);
            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .timeout(READ_TIMEOUT)
                    .header("Content-Type", MediaType.APPLICATION_JSON_VALUE)
                    .header("Accept", MediaType.TEXT_EVENT_STREAM_VALUE)
                    .POST(HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8))
                    .build();

            HttpResponse<InputStream> response = httpClient.send(request, HttpResponse.BodyHandlers.ofInputStream());
            int statusCode = response.statusCode();

            if (statusCode < 200 || statusCode >= 300) {
                String errorBody;
                try (InputStream bodyStream = response.body()) {
                    errorBody = new String(bodyStream.readAllBytes(), StandardCharsets.UTF_8);
                }
                if (allowRetryWithoutThinking && shouldRetryWithoutThinkingConfig(statusCode, errorBody, requestBody)) {
                    log.warn("Gemini stream for model {} rejected thinkingConfig, retrying without it.", resolveModel());
                    return executeStream(
                            url,
                            buildRequestBody(systemPrompt, userPrompt, false),
                            systemPrompt,
                            userPrompt,
                            onChunk,
                            false
                    );
                }
                throw mapHttpError(statusCode, errorBody);
            }

            StringBuilder accumulated = new StringBuilder();
            try (BufferedReader reader = new BufferedReader(
                    new InputStreamReader(response.body(), StandardCharsets.UTF_8))) {
                String line;
                while ((line = reader.readLine()) != null) {
                    if (!line.startsWith("data:")) {
                        continue;
                    }
                    String payload = line.substring(5).trim();
                    if (payload.isEmpty() || "[DONE]".equals(payload)) {
                        continue;
                    }
                    String chunkText = extractTextFromResponse(payload);
                    if (chunkText != null && !chunkText.isEmpty()) {
                        accumulated.append(chunkText);
                        if (onChunk != null) {
                            onChunk.accept(chunkText);
                        }
                    }
                }
            }

            if (accumulated.isEmpty()) {
                throw new CustomApiException("AI_EMPTY_RESPONSE", "Không nhận được phản hồi từ AI service.",
                        HttpStatus.BAD_GATEWAY);
            }
            return accumulated.toString();
        } catch (CustomApiException e) {
            throw e;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new CustomApiException("AI_SERVICE_ERROR", "Yêu cầu đến AI service bị gián đoạn.",
                    HttpStatus.BAD_GATEWAY);
        } catch (Exception e) {
            log.error("Error streaming Gemini API: {}", e.getMessage(), e);
            throw new CustomApiException("AI_SERVICE_ERROR", "Không thể kết nối đến AI service: " + e.getMessage(),
                    HttpStatus.BAD_GATEWAY);
        }
    }

    private Map<String, Object> buildRequestBody(String systemPrompt, String userPrompt, boolean includeThinkingConfig) {
        Map<String, Object> requestBody = new HashMap<>();

        if (StringUtils.hasText(systemPrompt)) {
            requestBody.put("system_instruction", Map.of(
                    "parts", List.of(Map.of("text", systemPrompt))));
        }

        requestBody.put("contents", List.of(
                Map.of("parts", List.of(Map.of("text", userPrompt)))));

        int maxOutputTokens = aiProperties.getGemini().getMaxOutputTokens() != null
                && aiProperties.getGemini().getMaxOutputTokens() > 0
                ? aiProperties.getGemini().getMaxOutputTokens()
                : 8192;

        Map<String, Object> generationConfig = new HashMap<>();
        generationConfig.put("temperature", 0.3);
        generationConfig.put("maxOutputTokens", maxOutputTokens);

        Integer thinkingBudget = aiProperties.getGemini().getThinkingBudget();
        if (includeThinkingConfig && thinkingBudget != null && thinkingBudget >= 0) {
            generationConfig.put("thinkingConfig", Map.of("thinkingBudget", thinkingBudget));
        }

        requestBody.put("generationConfig", generationConfig);
        return requestBody;
    }

    private String extractTextFromResponse(String rawJson) throws Exception {
        JsonNode root = objectMapper.readTree(rawJson);
        JsonNode candidates = root.path("candidates");
        if (!candidates.isArray() || candidates.isEmpty()) {
            return "";
        }
        JsonNode parts = candidates.get(0).path("content").path("parts");
        if (!parts.isArray() || parts.isEmpty()) {
            return "";
        }

        StringBuilder sb = new StringBuilder();
        for (JsonNode part : parts) {
            if (part.path("thought").asBoolean(false)) {
                continue;
            }
            String text = part.path("text").asText("");
            if (!text.isEmpty()) {
                sb.append(text);
            }
        }
        return sb.toString();
    }

    @SuppressWarnings("unchecked")
    private boolean shouldRetryWithoutThinkingConfig(int statusCode, String responseBody, Map<String, Object> requestBody) {
        if (statusCode != 400 || responseBody == null) {
            return false;
        }
        Object genConfig = requestBody.get("generationConfig");
        if (!(genConfig instanceof Map<?, ?> map) || !map.containsKey("thinkingConfig")) {
            return false;
        }
        String lower = responseBody.toLowerCase();
        return lower.contains("thinking") || lower.contains("unknown name");
    }

    private boolean isTransientStatus(int statusCode) {
        return statusCode == 502 || statusCode == 503 || statusCode == 504;
    }

    private void sleepBeforeRetry(long delayMs) {
        try {
            Thread.sleep(delayMs);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
            throw new CustomApiException("AI_SERVICE_ERROR", "Yêu cầu đến AI service bị gián đoạn.",
                    HttpStatus.BAD_GATEWAY);
        }
    }

    private CustomApiException mapHttpError(int statusCode, String responseBody) {
        log.error("Gemini API returned error: HTTP {} - {}", statusCode, responseBody);
        if (statusCode == 429) {
            return new CustomApiException("AI_RATE_LIMIT",
                    "Dịch vụ Google Gemini đang hết hạn mức hoặc quá tải. Vui lòng thử lại sau.",
                    HttpStatus.TOO_MANY_REQUESTS);
        }
        if (statusCode == 503) {
            return new CustomApiException("AI_OVERLOADED",
                    "Dịch vụ Google Gemini hiện đang quá tải tạm thời. Vui lòng thử lại sau ít giây.",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
        return new CustomApiException("AI_SERVICE_ERROR", "Google Gemini API phản hồi lỗi: " + statusCode,
                HttpStatus.BAD_GATEWAY);
    }

    private String requireApiKey() {
        String apiKey = aiProperties.getGemini().getApiKey();
        if (!StringUtils.hasText(apiKey)) {
            throw new CustomApiException("AI_NOT_CONFIGURED", "Chưa cấu hình API Key cho Google Gemini.",
                    HttpStatus.SERVICE_UNAVAILABLE);
        }
        return apiKey;
    }

    private String resolveModel() {
        return StringUtils.hasText(aiProperties.getGemini().getModel())
                ? aiProperties.getGemini().getModel()
                : "gemini-2.0-flash";
    }

    private String resolveBaseUrl() {
        return StringUtils.hasText(aiProperties.getGemini().getBaseUrl())
                ? aiProperties.getGemini().getBaseUrl()
                : "https://generativelanguage.googleapis.com/v1beta";
    }
}
