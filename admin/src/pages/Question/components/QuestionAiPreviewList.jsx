import React from "react";
import {
  Button,
  Card,
  Checkbox,
  Divider,
  Popconfirm,
  Space,
  Tag,
  Typography,
} from "antd";
import {
  CheckCircleFilled,
  DeleteOutlined,
  SaveOutlined,
} from "@ant-design/icons";
import MarkdownLatex from "../../../components/common/MarkdownLatex";
import { QUESTION_ANSWER_LABELS } from "../constants";

const { Text } = Typography;

const DIFFICULTY_COLOR = {
  EASY: "green",
  MEDIUM: "gold",
  HARD: "red",
};

const QuestionAiPreviewList = ({
  generationMeta,
  previewQuestions,
  selectedKeys,
  saving,
  onToggleSelect,
  onSelectAll,
  onDeselectAll,
  onRemove,
  onSaveSelected,
}) => {
  if (!previewQuestions || previewQuestions.length === 0) {
    return null;
  }

  const allSelected = selectedKeys.length === previewQuestions.length;
  const targetLabel = [generationMeta?.subjectName, generationMeta?.chapterName]
    .filter(Boolean)
    .join(" — ");

  return (
    <div style={{ marginTop: 24 }}>
      <Divider orientation="left">
        Xem trước & duyệt câu hỏi AI ({selectedKeys.length}/{previewQuestions.length} đã chọn)
      </Divider>

      <Card
        size="small"
        style={{ marginBottom: 16 }}
        bodyStyle={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 12,
        }}
      >
        <Space wrap>
          <Tag color="blue">Tài liệu: {generationMeta?.fileName}</Tag>
          {generationMeta?.provider ? (
            <Tag color="purple">AI: {generationMeta.provider}</Tag>
          ) : null}
          {targetLabel ? <Tag color="geekblue">Đích: {targetLabel}</Tag> : null}
        </Space>

        <Space wrap>
          <Button
            size="small"
            onClick={allSelected ? onDeselectAll : onSelectAll}
            disabled={saving}
          >
            {allSelected ? "Bỏ chọn tất cả" : "Chọn tất cả"}
          </Button>

          <Popconfirm
            title="Xác nhận lưu vào ngân hàng câu hỏi"
            description={`Lưu ${selectedKeys.length} câu hỏi đã chọn vào ${targetLabel || "chương đang chọn"}?`}
            okText="Xác nhận lưu"
            cancelText="Hủy"
            onConfirm={onSaveSelected}
            disabled={selectedKeys.length === 0 || saving}
          >
            <Button
              type="primary"
              icon={<SaveOutlined />}
              loading={saving}
              disabled={selectedKeys.length === 0}
            >
              Lưu {selectedKeys.length} câu đã chọn
            </Button>
          </Popconfirm>
        </Space>
      </Card>

      <Space direction="vertical" size={14} style={{ width: "100%" }}>
        {previewQuestions.map((question, index) => {
          const isChecked = selectedKeys.includes(question._key);
          return (
            <Card
              key={question._key}
              size="small"
              style={{
                borderColor: isChecked ? "#1677ff" : undefined,
                opacity: isChecked ? 1 : 0.65,
              }}
              title={
                <Space wrap>
                  <Checkbox
                    checked={isChecked}
                    onChange={() => onToggleSelect(question._key)}
                    disabled={saving}
                  >
                    <Text strong>Câu {index + 1}</Text>
                  </Checkbox>
                  <Tag color={DIFFICULTY_COLOR[question.difficulty] || "default"}>
                    {question.difficulty || "MEDIUM"}
                  </Tag>
                </Space>
              }
              extra={
                <Button
                  type="text"
                  danger
                  size="small"
                  icon={<DeleteOutlined />}
                  onClick={() => onRemove(question._key)}
                  disabled={saving}
                >
                  Xóa
                </Button>
              }
            >
              <div style={{ marginBottom: 12, fontWeight: 500 }}>
                <MarkdownLatex content={question.content} />
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(240px, 1fr))",
                  gap: 8,
                  marginBottom: question.explanation ? 12 : 0,
                }}
              >
                {(question.answers || []).map((answer, ansIndex) => (
                  <div
                    key={ansIndex}
                    style={{
                      display: "flex",
                      alignItems: "flex-start",
                      gap: 8,
                      padding: "8px 12px",
                      borderRadius: 8,
                      border: answer.isCorrect
                        ? "1px solid #52c41a"
                        : "1px solid rgba(148, 163, 184, 0.35)",
                      background: answer.isCorrect
                        ? "rgba(82, 196, 26, 0.08)"
                        : "transparent",
                    }}
                  >
                    <Text strong style={{ minWidth: 20 }}>
                      {QUESTION_ANSWER_LABELS[ansIndex] || ansIndex + 1}.
                    </Text>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <MarkdownLatex content={answer.content} />
                    </div>
                    {answer.isCorrect ? (
                      <CheckCircleFilled style={{ color: "#52c41a", marginTop: 3 }} />
                    ) : null}
                  </div>
                ))}
              </div>

              {question.explanation ? (
                <div
                  style={{
                    padding: "8px 12px",
                    borderRadius: 8,
                    background: "rgba(22, 119, 255, 0.06)",
                    fontSize: 13,
                  }}
                >
                  <Text strong>Giải thích AI: </Text>
                  <MarkdownLatex content={question.explanation} />
                </div>
              ) : null}
            </Card>
          );
        })}
      </Space>
    </div>
  );
};

export default QuestionAiPreviewList;
