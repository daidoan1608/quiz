package com.fita.vnua.quiz.model.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DocumentUploadSignatureResponse {
    private boolean enabled;
    private String uploadUrl;
    private String apiKey;
    private Long timestamp;
    private String signature;
    private String folder;
    private String publicId;
    private String resourceType;
}
