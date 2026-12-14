package com.fita.vnua.quiz.service.ai;

import java.util.function.Consumer;

public interface AiClient {
    String generateExplanation(String systemPrompt, String userPrompt);

    default String streamExplanation(String systemPrompt, String userPrompt, Consumer<String> onChunk) {
        String fullText = generateExplanation(systemPrompt, userPrompt);
        if (fullText != null && !fullText.isEmpty() && onChunk != null) {
            onChunk.accept(fullText);
        }
        return fullText;
    }

    String getProviderName();
    boolean isConfigured();
}
