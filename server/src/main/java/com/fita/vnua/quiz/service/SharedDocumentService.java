package com.fita.vnua.quiz.service;

import com.fita.vnua.quiz.model.dto.request.CompleteDocumentUploadRequest;
import com.fita.vnua.quiz.model.dto.request.DocumentUploadSignatureRequest;
import com.fita.vnua.quiz.model.dto.response.DocumentUploadSignatureResponse;
import com.fita.vnua.quiz.model.dto.response.SharedDocumentResponse;
import com.fita.vnua.quiz.model.entity.SharedDocument;
import org.springframework.core.io.Resource;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

public interface SharedDocumentService {
    List<SharedDocumentResponse> getPublicDocuments();

    List<SharedDocumentResponse> getAdminDocuments();

    DocumentUploadSignatureResponse createUploadSignature(DocumentUploadSignatureRequest request);

    SharedDocumentResponse completeDirectUpload(CompleteDocumentUploadRequest request);

    SharedDocumentResponse create(String title, String description, boolean active, MultipartFile file) throws IOException;

    SharedDocumentResponse update(Long id, String title, String description, Boolean active);

    void delete(Long id) throws IOException;

    SharedDocument getDownloadableDocument(Long id);

    boolean isExternalDocument(SharedDocument document);

    Resource loadFile(SharedDocument document) throws IOException;
}
