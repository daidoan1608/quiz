import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Button,
  Card,
  Col,
  Input,
  Modal,
  Row,
  Select,
  Space,
  Statistic,
  Table,
  Tag,
  Typography,
} from "antd";
import {
  CheckCircleOutlined,
  CloseCircleOutlined,
  EditOutlined,
  FlagOutlined,
  ReloadOutlined,
  SearchOutlined,
} from "@ant-design/icons";
import { questionReportApi } from "../../api/services/questionReportApi";
import { getApiErrorMessage } from "../../api/axiosConfig";
import { appMessage } from "../../utils/ui/messageService";

const { Text, Paragraph } = Typography;
const { TextArea } = Input;

const REASON_LABELS = {
  WRONG_ANSWER: { label: "Sai đáp án đúng", color: "red" },
  TYPO: { label: "Lỗi chính tả", color: "orange" },
  UNCLEAR_CONTENT: { label: "Nội dung chưa rõ", color: "gold" },
  MISSING_IMAGE: { label: "Thiếu / lỗi ảnh", color: "purple" },
  OTHER: { label: "Lý do khác", color: "default" },
};

const STATUS_LABELS = {
  OPEN: { label: "Chờ xử lý", color: "processing" },
  RESOLVED: { label: "Đã xử lý", color: "success" },
  REJECTED: { label: "Từ chối", color: "default" },
};

const formatDateTime = (value) => {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString("vi-VN");
};

export default function QuestionReportsPage() {
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [total, setTotal] = useState(0);
  const [summary, setSummary] = useState({ open: 0, resolved: 0, rejected: 0, total: 0 });
  const [loading, setLoading] = useState(false);

  const [statusFilter, setStatusFilter] = useState("OPEN");
  const [reasonFilter, setReasonFilter] = useState(undefined);
  const [keyword, setKeyword] = useState("");
  const [debouncedKeyword, setDebouncedKeyword] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(15);
  const reportsRequestIdRef = useRef(0);

  const [reviewModal, setReviewModal] = useState({
    open: false,
    report: null,
    nextStatus: "RESOLVED",
    adminNote: "",
    submitting: false,
  });

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedKeyword(keyword);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [keyword]);

  const loadSummary = useCallback(async () => {
    try {
      const summaryData = await questionReportApi.getSummary();
      setSummary(summaryData || { open: 0, resolved: 0, rejected: 0, total: 0 });
    } catch (error) {
      // Keep previous summary on transient errors; report list handles main error toast.
    }
  }, []);

  const loadReports = useCallback(async (keywordOverride) => {
    const requestId = ++reportsRequestIdRef.current;
    const effectiveKeyword = keywordOverride !== undefined ? keywordOverride : debouncedKeyword;
    setLoading(true);
    try {
      const pageData = await questionReportApi.getReports({
        status: statusFilter === "ALL" ? undefined : statusFilter,
        reason: reasonFilter,
        keyword: effectiveKeyword,
        page: page - 1,
        size: pageSize,
      });
      if (requestId !== reportsRequestIdRef.current) return;
      setReports(Array.isArray(pageData?.content) ? pageData.content : []);
      setTotal(Number(pageData?.totalElements || 0));
    } catch (error) {
      if (requestId !== reportsRequestIdRef.current) return;
      appMessage.error(getApiErrorMessage(error, "Không thể tải danh sách báo lỗi câu hỏi."));
    } finally {
      if (requestId === reportsRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, [debouncedKeyword, page, pageSize, reasonFilter, statusFilter]);

  const loadData = useCallback(() => {
    loadReports(keyword);
    loadSummary();
  }, [keyword, loadReports, loadSummary]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  useEffect(() => {
    loadSummary();
  }, [loadSummary]);

  const openReviewModal = useCallback((report, nextStatus) => {
    setReviewModal({
      open: true,
      report,
      nextStatus,
      adminNote: report.adminNote || "",
      submitting: false,
    });
  }, []);

  const handleConfirmReview = async () => {
    if (!reviewModal.report || reviewModal.submitting) return;
    setReviewModal((prev) => ({ ...prev, submitting: true }));
    try {
      await questionReportApi.updateStatus(reviewModal.report.id, {
        status: reviewModal.nextStatus,
        adminNote: reviewModal.adminNote,
      });
      appMessage.success("Đã cập nhật trạng thái báo lỗi.");
      setReviewModal({
        open: false,
        report: null,
        nextStatus: "RESOLVED",
        adminNote: "",
        submitting: false,
      });
      loadData();
    } catch (error) {
      appMessage.error(getApiErrorMessage(error, "Không thể cập nhật trạng thái."));
      setReviewModal((prev) => ({ ...prev, submitting: false }));
    }
  };

  const columns = useMemo(() => [
    {
      title: "Câu hỏi",
      dataIndex: "questionContent",
      key: "question",
      width: 340,
      render: (content, record) => (
        <div>
          <Space size={6} wrap style={{ marginBottom: 4 }}>
            <Tag color="blue">#{record.questionId}</Tag>
            {record.subjectName && <Text type="secondary">{record.subjectName}</Text>}
            {record.chapterName && <Text type="secondary">• {record.chapterName}</Text>}
          </Space>
          <Paragraph ellipsis={{ rows: 2, expandable: true, symbol: "xem thêm" }} style={{ marginBottom: 0 }}>
            {content || "—"}
          </Paragraph>
        </div>
      ),
    },
    {
      title: "Lý do & Chi tiết",
      dataIndex: "reason",
      key: "reason",
      width: 260,
      render: (reason, record) => {
        const meta = REASON_LABELS[reason] || { label: reason, color: "default" };
        return (
          <div>
            <Tag color={meta.color}>{meta.label}</Tag>
            {record.description && (
              <Paragraph
                type="secondary"
                ellipsis={{ rows: 2, expandable: true, symbol: "xem thêm" }}
                style={{ marginTop: 6, marginBottom: 0, fontSize: 13 }}
              >
                {record.description}
              </Paragraph>
            )}
          </div>
        );
      },
    },
    {
      title: "Người báo",
      dataIndex: "reporterUsername",
      key: "reporter",
      width: 150,
      render: (username, record) => (
        <div>
          <Text strong>{username || "—"}</Text>
          <div>
            <Text type="secondary" style={{ fontSize: 12 }}>
              {formatDateTime(record.createdAt)}
            </Text>
          </div>
        </div>
      ),
    },
    {
      title: "Trạng thái",
      dataIndex: "status",
      key: "status",
      width: 150,
      render: (status, record) => {
        const meta = STATUS_LABELS[status] || { label: status, color: "default" };
        return (
          <div>
            <Tag color={meta.color}>{meta.label}</Tag>
            {record.resolvedByUsername && (
              <div>
                <Text type="secondary" style={{ fontSize: 12 }}>
                  Bởi {record.resolvedByUsername}
                </Text>
              </div>
            )}
            {record.adminNote && (
              <Paragraph type="secondary" ellipsis={{ rows: 2 }} style={{ marginTop: 4, marginBottom: 0, fontSize: 12 }}>
                Ghi chú: {record.adminNote}
              </Paragraph>
            )}
          </div>
        );
      },
    },
    {
      title: "Thao tác",
      key: "actions",
      width: 220,
      render: (_, record) => (
        <Space wrap size="small">
          <Button
            size="small"
            icon={<EditOutlined />}
            onClick={() => navigate(`/questions/${record.questionId}/edit`)}
          >
            Sửa câu
          </Button>
          {record.status !== "RESOLVED" && (
            <Button
              size="small"
              type="primary"
              icon={<CheckCircleOutlined />}
              onClick={() => openReviewModal(record, "RESOLVED")}
            >
              Đã sửa
            </Button>
          )}
          {record.status !== "REJECTED" && (
            <Button
              size="small"
              danger
              icon={<CloseCircleOutlined />}
              onClick={() => openReviewModal(record, "REJECTED")}
            >
              Từ chối
            </Button>
          )}
        </Space>
      ),
    },
  ], [navigate, openReviewModal]);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20, flexWrap: "wrap", gap: 12 }}>
        <Space align="center">
          <FlagOutlined style={{ fontSize: 22, color: "#faad14" }} />
          <div>
            <h2 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>Báo lỗi câu hỏi</h2>
            <Text type="secondary">Tiếp nhận và xử lý góp ý sai sót câu hỏi từ sinh viên</Text>
          </div>
        </Space>
        <Button icon={<ReloadOutlined />} onClick={loadData} loading={loading}>
          Làm mới
        </Button>
      </div>

      <Row gutter={[16, 16]} style={{ marginBottom: 20 }}>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="Chờ xử lý" value={summary.open} valueStyle={{ color: "#1677ff" }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="Đã xử lý" value={summary.resolved} valueStyle={{ color: "#3f8600" }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="Từ chối" value={summary.rejected} valueStyle={{ color: "#8c8c8c" }} />
          </Card>
        </Col>
        <Col xs={12} sm={6}>
          <Card size="small">
            <Statistic title="Tổng cộng" value={summary.total} />
          </Card>
        </Col>
      </Row>

      <Card>
        <Space wrap style={{ marginBottom: 16 }}>
          <Select
            value={statusFilter}
            onChange={(value) => {
              setStatusFilter(value);
              setPage(1);
            }}
            style={{ width: 160 }}
            options={[
              { value: "OPEN", label: "Chờ xử lý" },
              { value: "RESOLVED", label: "Đã xử lý" },
              { value: "REJECTED", label: "Từ chối" },
              { value: "ALL", label: "Tất cả trạng thái" },
            ]}
          />
          <Select
            allowClear
            placeholder="Lọc theo lý do"
            value={reasonFilter}
            onChange={(value) => {
              setReasonFilter(value);
              setPage(1);
            }}
            style={{ width: 180 }}
            options={Object.entries(REASON_LABELS).map(([value, meta]) => ({
              value,
              label: meta.label,
            }))}
          />
          <Input.Search
            allowClear
            placeholder="Tìm nội dung câu hỏi, môn học, người báo..."
            prefix={<SearchOutlined />}
            style={{ width: 300 }}
            value={keyword}
            onChange={(event) => {
              setKeyword(event.target.value);
              setPage(1);
            }}
            onSearch={(value) => {
              setDebouncedKeyword(value);
              loadReports(value);
            }}
          />
        </Space>

        <Table
          rowKey="id"
          columns={columns}
          dataSource={reports}
          loading={loading}
          scroll={{ x: 960 }}
          pagination={{
            current: page,
            pageSize,
            total,
            showSizeChanger: true,
            onChange: (nextPage, nextSize) => {
              setPage(nextPage);
              setPageSize(nextSize);
            },
          }}
        />
      </Card>

      <Modal
        open={reviewModal.open}
        title={
          reviewModal.nextStatus === "RESOLVED"
            ? `Đánh dấu đã xử lý báo lỗi #${reviewModal.report?.id}`
            : `Từ chối báo lỗi #${reviewModal.report?.id}`
        }
        onCancel={() =>
          !reviewModal.submitting &&
          setReviewModal((prev) => ({ ...prev, open: false }))
        }
        onOk={handleConfirmReview}
        confirmLoading={reviewModal.submitting}
        okText="Xác nhận"
        cancelText="Hủy"
      >
        <div style={{ marginBottom: 12 }}>
          <Text type="secondary">Ghi chú xử lý (tùy chọn):</Text>
        </div>
        <TextArea
          rows={3}
          maxLength={1000}
          value={reviewModal.adminNote}
          onChange={(event) =>
            setReviewModal((prev) => ({ ...prev, adminNote: event.target.value }))
          }
          placeholder="Ví dụ: Đã cập nhật lại đáp án đúng và nội dung câu hỏi."
        />
      </Modal>
    </div>
  );
}
