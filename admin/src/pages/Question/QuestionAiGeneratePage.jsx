import React from "react";
import {
  Alert,
  Button,
  Col,
  Divider,
  Form,
  InputNumber,
  Row,
  Select,
  Space,
  Upload,
} from "antd";
import { InboxOutlined, ThunderboltOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { AdminCancelButton } from "../../components/common/buttons/AdminButtons";
import AdminFormSection from "../../components/common/forms/AdminFormSection";
import AdminFormPageLayout from "../../components/common/layout/AdminFormPageLayout";
import { QuestionImportClassificationFields } from "./components/QuestionImportFormParts";
import QuestionAiPreviewList from "./components/QuestionAiPreviewList";
import { useQuestionAiGenerate } from "./hooks/useQuestionAiGenerate";

const { Dragger } = Upload;

const DIFFICULTY_OPTIONS = [
  { value: "", label: "Hỗn hợp (Dễ / Trung bình / Khó)" },
  { value: "EASY", label: "Dễ (EASY)" },
  { value: "MEDIUM", label: "Trung bình (MEDIUM)" },
  { value: "HARD", label: "Khó (HARD)" },
];

const QuestionAiGeneratePage = () => {
  const navigate = useNavigate();
  const goBack = () => navigate("/questions");

  const {
    form,
    categories,
    subjects,
    chapters,
    isChaptersEmpty,
    selectedFile,
    generating,
    saving,
    errorAlert,
    generationMeta,
    previewQuestions,
    selectedKeys,
    uploadProps,
    handleCategoryChange,
    handleSubjectChange,
    handleChapterChange,
    handleGenerate,
    toggleSelectQuestion,
    selectAllQuestions,
    deselectAllQuestions,
    removePreviewQuestion,
    handleSaveSelected,
  } = useQuestionAiGenerate({ onSuccess: goBack });

  return (
    <AdminFormPageLayout
      onBack={goBack}
      title={
        <>
          <ThunderboltOutlined /> Sinh câu hỏi từ tài liệu bằng AI
        </>
      }
    >
      <AdminFormSection size="default">
        <Alert
          type="info"
          showIcon
          style={{ marginBottom: 20 }}
          message="Quy trình 2 bước: Xem trước & duyệt trước khi lưu"
          description="Hệ thống sẽ kiểm tra chặt chẽ tài liệu tải lên (.pdf, .docx, .txt) có đúng với Môn học / Chương đang chọn hay không. Nếu tài liệu lệch môn, AI sẽ từ chối sinh câu hỏi. Sau khi sinh, bạn kiểm tra và chọn các câu đạt yêu cầu để lưu vào ngân hàng đề."
        />

        <Form
          form={form}
          layout="vertical"
          onFinish={handleGenerate}
          initialValues={{ numberOfQuestions: 5, difficulty: "" }}
          size="large"
        >
          <Divider orientation="left">1. Chọn môn học & chương đích</Divider>
          <QuestionImportClassificationFields
            categories={categories}
            chapters={chapters}
            handleCategoryChange={handleCategoryChange}
            handleSubjectChange={handleSubjectChange}
            isChaptersEmpty={isChaptersEmpty}
            subjects={subjects}
          />

          <Divider orientation="left">2. Cấu hình & tải tài liệu</Divider>
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                name="numberOfQuestions"
                label="Số lượng câu hỏi muốn sinh (1 - 20)"
                rules={[
                  { required: true, message: "Vui lòng nhập số lượng câu hỏi!" },
                  {
                    type: "number",
                    min: 1,
                    max: 20,
                    message: "Số lượng câu hỏi phải từ 1 đến 20.",
                  },
                ]}
              >
                <InputNumber min={1} max={20} style={{ width: "100%" }} />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item name="difficulty" label="Độ khó ưu tiên">
                <Select options={DIFFICULTY_OPTIONS} />
              </Form.Item>
            </Col>
          </Row>

          <Form.Item label="File tài liệu (.pdf, .docx, .txt — tối đa 10MB)" required>
            <Dragger {...uploadProps} disabled={generating || saving}>
              <p className="ant-upload-drag-icon">
                <InboxOutlined />
              </p>
              <p className="ant-upload-text">
                Nhấp hoặc kéo thả file tài liệu bài giảng / đề cương vào đây
              </p>
              <p className="ant-upload-hint">
                Hỗ trợ PDF, Word (.docx) và TXT. AI trích xuất tối đa 12.000 ký tự đầu tiên để phân tích.
              </p>
            </Dragger>
          </Form.Item>

          {errorAlert ? (
            <Alert
              type="error"
              showIcon
              closable
              style={{ marginBottom: 16 }}
              message={errorAlert.title}
              description={errorAlert.description}
            />
          ) : null}

          {generating ? (
            <Alert
              type="warning"
              showIcon
              style={{ marginBottom: 16 }}
              message="AI đang đọc tài liệu, kiểm tra độ khớp môn học và tạo câu hỏi..."
              description="Quá trình này thường mất khoảng 10–40 giây tùy dung lượng tài liệu. Vui lòng không đóng trang."
            />
          ) : null}

          <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 16 }}>
            <Space>
              <AdminCancelButton onClick={goBack} disabled={generating || saving} />
              <Button
                type="primary"
                htmlType="submit"
                icon={<ThunderboltOutlined />}
                loading={generating}
                disabled={!selectedFile || isChaptersEmpty || saving}
              >
                Sinh câu hỏi xem trước
              </Button>
            </Space>
          </div>
        </Form>

        <QuestionAiPreviewList
          generationMeta={generationMeta}
          previewQuestions={previewQuestions}
          selectedKeys={selectedKeys}
          saving={saving}
          onToggleSelect={toggleSelectQuestion}
          onSelectAll={selectAllQuestions}
          onDeselectAll={deselectAllQuestions}
          onRemove={removePreviewQuestion}
          onSaveSelected={handleSaveSelected}
        />
      </AdminFormSection>
    </AdminFormPageLayout>
  );
};

export default QuestionAiGeneratePage;
