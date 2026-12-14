package com.fita.vnua.quiz.model.dto.request;

import com.fita.vnua.quiz.model.enums.QuestionReportReason;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class CreateQuestionReportRequest {

    @NotNull(message = "Mã câu hỏi không được để trống")
    private Long questionId;

    @NotNull(message = "Lý do báo lỗi không được để trống")
    private QuestionReportReason reason;

    @Size(max = 1000, message = "Mô tả không được vượt quá 1000 ký tự")
    private String description;
}
