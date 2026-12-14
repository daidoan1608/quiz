package com.fita.vnua.quiz.model.dto.request;

import com.fita.vnua.quiz.model.enums.QuestionReportStatus;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UpdateQuestionReportStatusRequest {

    @NotNull(message = "Trạng thái không được để trống")
    private QuestionReportStatus status;

    @Size(max = 1000, message = "Ghi chú không được vượt quá 1000 ký tự")
    private String adminNote;
}
