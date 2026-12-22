package com.fita.vnua.quiz.service.impl;

import com.fita.vnua.quiz.exception.CustomApiException;
import com.fita.vnua.quiz.model.dto.request.CompleteDocumentUploadRequest;
import com.fita.vnua.quiz.model.dto.request.DocumentUploadSignatureRequest;
import com.fita.vnua.quiz.model.dto.response.DocumentUploadSignatureResponse;
import com.fita.vnua.quiz.model.dto.response.SharedDocumentResponse;
import com.fita.vnua.quiz.model.entity.SharedDocument;
import com.fita.vnua.quiz.repository.SharedDocumentRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.http.HttpStatus;
import org.springframework.test.util.ReflectionTestUtils;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class SharedDocumentServiceImplTest {

    @Mock
    private SharedDocumentRepository repository;

    private SharedDocumentServiceImpl service;

    @BeforeEach
    void setUp() {
        service = new SharedDocumentServiceImpl(repository);
        ReflectionTestUtils.setField(service, "documentUploadDir", "target/test-uploads/documents");
        ReflectionTestUtils.setField(service, "documentMaxFileSizeBytes", 26214400L);
        ReflectionTestUtils.setField(service, "cloudinaryEnabled", true);
        ReflectionTestUtils.setField(service, "cloudinaryCloudName", "demo-cloud");
        ReflectionTestUtils.setField(service, "cloudinaryApiKey", "test-api-key");
        ReflectionTestUtils.setField(service, "cloudinaryApiSecret", "test-api-secret");
        ReflectionTestUtils.setField(service, "cloudinaryFolder", "quiz");
    }

    @Test
    void createUploadSignature_WhenCloudinaryEnabled_ReturnsSignedRawUploadPayload() {
        DocumentUploadSignatureResponse res = service.createUploadSignature(
                new DocumentUploadSignatureRequest("bai-giang.pdf", 5_550_000L)
        );

        assertThat(res.isEnabled()).isTrue();
        assertThat(res.getUploadUrl()).isEqualTo("https://api.cloudinary.com/v1_1/demo-cloud/raw/upload");
        assertThat(res.getApiKey()).isEqualTo("test-api-key");
        assertThat(res.getFolder()).isEqualTo("quiz/documents");
        assertThat(res.getPublicId()).endsWith(".pdf");
        assertThat(res.getResourceType()).isEqualTo("raw");
        assertThat(res.getSignature()).isNotBlank();
        assertThat(res.getTimestamp()).isPositive();
    }

    @Test
    void createUploadSignature_WhenCloudinaryDisabled_ReturnsDisabledFlag() {
        ReflectionTestUtils.setField(service, "cloudinaryEnabled", false);

        DocumentUploadSignatureResponse res = service.createUploadSignature(
                new DocumentUploadSignatureRequest("bai-giang.pdf", 1024L)
        );

        assertThat(res.isEnabled()).isFalse();
        assertThat(res.getUploadUrl()).isNull();
    }

    @Test
    void completeDirectUpload_WhenValidCloudinaryUrl_SavesMetadata() {
        when(repository.save(any(SharedDocument.class))).thenAnswer(inv -> {
            SharedDocument doc = inv.getArgument(0);
            doc.setId(42L);
            return doc;
        });

        CompleteDocumentUploadRequest req = new CompleteDocumentUploadRequest(
                "Đề cương CSDL",
                "Tài liệu ôn thi",
                true,
                "de-cuong.pdf",
                "https://res.cloudinary.com/demo-cloud/raw/upload/v1797951000/quiz/documents/abc.pdf",
                5_550_000L
        );

        SharedDocumentResponse res = service.completeDirectUpload(req);

        assertThat(res.getId()).isEqualTo(42L);
        assertThat(res.getTitle()).isEqualTo("Đề cương CSDL");
        assertThat(res.getContentType()).isEqualTo("application/pdf");
        assertThat(res.getDownloadUrl()).isEqualTo("/api/v1/public/documents/42/download");
    }

    @Test
    void completeDirectUpload_WhenUntrustedUrl_ThrowsBadRequest() {
        CompleteDocumentUploadRequest req = new CompleteDocumentUploadRequest(
                "Đề cương",
                null,
                true,
                "de-cuong.pdf",
                "https://evil.example.com/payload.pdf",
                1000L
        );

        assertThatThrownBy(() -> service.completeDirectUpload(req))
                .isInstanceOf(CustomApiException.class)
                .extracting("status")
                .isEqualTo(HttpStatus.BAD_REQUEST);
    }
}
