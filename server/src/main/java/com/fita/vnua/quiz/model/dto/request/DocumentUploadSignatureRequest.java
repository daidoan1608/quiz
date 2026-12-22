package com.fita.vnua.quiz.model.dto.request;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class DocumentUploadSignatureRequest {
    @NotBlank(message = "Tên file tài liệu là bắt buộc")
    private String originalFilename;

    @NotNull(message = "Dung lượng file là bắt buộc")
    @Min(value = 1, message = "File tài liệu không hợp lệ")
    private Long fileSize;
}
