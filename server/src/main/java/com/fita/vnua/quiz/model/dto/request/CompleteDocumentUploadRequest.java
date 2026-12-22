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
public class CompleteDocumentUploadRequest {
    @NotBlank(message = "Tiêu đề tài liệu là bắt buộc")
    private String title;

    private String description;

    private Boolean active = true;

    @NotBlank(message = "Tên file tài liệu là bắt buộc")
    private String originalFilename;

    @NotBlank(message = "Đường dẫn tài liệu là bắt buộc")
    private String fileUrl;

    @NotNull(message = "Dung lượng file là bắt buộc")
    @Min(value = 1, message = "Dung lượng file không hợp lệ")
    private Long fileSize;
}
